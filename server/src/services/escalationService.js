const EscalationPolicy = require("../models/EscalationPolicy");
const EscalationHistory = require("../models/EscalationHistory");
const Team = require("../models/Team");
const User = require("../models/User");
const Incident = require("../models/Incident");
const timelineService = require("./timelineService");
const escalationQueue = require("../queues/escalationQueue");
const emailQueue = require("../queues/emailQueue");
const notificationQueue = require("../queues/notificationQueue");

/**
 * Validates that the executing user has authorization to modify policies for the target team.
 * Admins can manage any team. Managers can only manage teams they lead.
 */
const validateTeamOwnership = async (teamId, user) => {
    if (user.role === "Admin") return;

    if (user.role !== "Manager") {
        const error = new Error("Forbidden: Only Admin or Manager can manage escalation policies");
        error.statusCode = 403;
        throw error;
    }

    const team = await Team.findById(teamId);
    if (!team) {
        const error = new Error("Team not found");
        error.statusCode = 404;
        throw error;
    }

    if (team.teamLead.toString() !== user._id.toString()) {
        const error = new Error("Forbidden: You can only manage escalation policies for teams you lead");
        error.statusCode = 403;
        throw error;
    }
};

/**
 * Helper to safely extract ObjectId string
 */
const getObjectIdString = (field) => {
    if (!field) return null;
    return field._id ? field._id.toString() : field.toString();
};

/**
 * Create a new escalation policy
 */
const createPolicy = async (data, user) => {
    const { name, team, levels } = data;

    // Validate permission/ownership
    await validateTeamOwnership(team, user);

    // Verify there isn't already an active policy for this team
    const existingActive = await EscalationPolicy.findOne({
        team,
        isActive: true,
        isDeleted: false
    });

    if (existingActive) {
        const error = new Error("This team already has an active escalation policy. Please deactivate or delete it first.");
        error.statusCode = 400;
        throw error;
    }

    const policy = new EscalationPolicy({
        name,
        team,
        levels,
        isActive: true
    });

    return await policy.save();
};

/**
 * Update an existing escalation policy
 */
const updatePolicy = async (id, data, user) => {
    const policy = await EscalationPolicy.findOne({ _id: id, isDeleted: false });
    if (!policy) {
        const error = new Error("Escalation policy not found");
        error.statusCode = 404;
        throw error;
    }

    // Validate permission/ownership on current policy team
    await validateTeamOwnership(policy.team, user);

    // If changing team, validate ownership on new team too
    if (data.team && data.team.toString() !== policy.team.toString()) {
        await validateTeamOwnership(data.team, user);
    }

    // If setting to active, check if another active policy exists for the team
    const targetTeam = data.team || policy.team;
    const targetIsActive = data.isActive !== undefined ? data.isActive : policy.isActive;

    if (targetIsActive) {
        const existingActive = await EscalationPolicy.findOne({
            _id: { $ne: id },
            team: targetTeam,
            isActive: true,
            isDeleted: false
        });
        if (existingActive) {
            const error = new Error("Another active escalation policy already exists for this team");
            error.statusCode = 400;
            throw error;
        }
    }

    const allowedFields = ["name", "team", "isActive", "levels"];
    allowedFields.forEach(field => {
        if (data[field] !== undefined) {
            policy[field] = data[field];
        }
    });

    return await policy.save();
};

/**
 * Soft delete an escalation policy
 */
const deletePolicy = async (id, user) => {
    // Only Admin can delete policies
    if (user.role !== "Admin") {
        const error = new Error("Forbidden: Only Admin can delete escalation policies");
        error.statusCode = 403;
        throw error;
    }

    const policy = await EscalationPolicy.findOne({ _id: id, isDeleted: false });
    if (!policy) {
        const error = new Error("Escalation policy not found");
        error.statusCode = 404;
        throw error;
    }

    policy.isActive = false;
    policy.isDeleted = true;
    return await policy.save();
};

/**
 * Get all escalation policies (paginated, optionally filtered by team)
 */
const getPolicies = async (query) => {
    let { team, page = 1, limit = 10 } = query;
    page = parseInt(page, 10) || 1;
    limit = parseInt(limit, 10) || 10;

    const filter = { isDeleted: false };
    if (team) filter.team = team;

    const total = await EscalationPolicy.countDocuments(filter);
    const pages = Math.ceil(total / limit) || 1;
    const skip = (page - 1) * limit;

    const policies = await EscalationPolicy.find(filter)
        .populate("team")
        .populate("levels.users", "-password")
        .skip(skip)
        .limit(limit);

    return {
        policies,
        pagination: {
            total,
            page,
            limit,
            pages
        }
    };
};

/**
 * Get single escalation policy details
 */
const getPolicyById = async (id) => {
    const policy = await EscalationPolicy.findOne({ _id: id, isDeleted: false })
        .populate("team")
        .populate("levels.users", "-password");

    if (!policy) {
        const error = new Error("Escalation policy not found");
        error.statusCode = 404;
        throw error;
    }

    return policy;
};

/**
 * Schedule a delayed BullMQ job to run the escalation workflow for a specific level.
 */
const scheduleEscalation = async (incidentId, level = 1) => {
    const incident = await Incident.findById(incidentId);
    if (!incident || !incident.isActive) {
        console.warn(`[EscalationService] Incident ${incidentId} not found or deactivated. Aborting schedule.`);
        return;
    }

    // Only schedule for Triggered status
    if (incident.status !== "Triggered") {
        return;
    }

    // Only escalate P1 or P2 severity incidents
    if (!["P1", "P2"].includes(incident.severity)) {
        return;
    }

    // Fetch active policy for team
    const policy = await EscalationPolicy.findOne({
        team: incident.team,
        isActive: true,
        isDeleted: false
    });

    if (!policy) {
        console.warn(`[EscalationService] No active escalation policy found for team ${incident.team}. Falling back to default severity bump.`);
        // Fallback to old "check-escalation" simple job
        const delay = incident.escalationDelay !== undefined ? incident.escalationDelay : 300000;
        await escalationQueue.add(
            "check-escalation",
            { incidentId },
            { jobId: `escalation-${incidentId}`, delay }
        );
        return;
    }

    // Retrieve level configuration
    const lvlConfig = policy.levels.find(l => l.level === level);
    if (!lvlConfig) {
        console.warn(`[EscalationService] Level ${level} not defined in policy ${policy._id}. Stopping.`);
        return;
    }

    // Calculate delay: timeoutMinutes in milliseconds (or incident.escalationDelay for testing)
    const delay = incident.escalationDelay !== undefined ? incident.escalationDelay : lvlConfig.timeoutMinutes * 60000;

    // Remove any existing active job for this level first
    const existingJob = await escalationQueue.getJob(`escalation-${incidentId}-level-${level}`);
    if (existingJob) {
        await existingJob.remove();
    }

    // Enqueue delayed job
    await escalationQueue.add(
        "process-escalation",
        { incidentId, level },
        {
            jobId: `escalation-${incidentId}-level-${level}`,
            delay,
            removeOnComplete: true,
            removeOnFail: true
        }
    );

    // Log timeline event
    await timelineService.createEvent({
        incidentId,
        action: "Escalation Scheduled",
        performedBy: incident.createdBy,
        newValue: {
            policyId: policy._id,
            policyName: policy.name,
            level,
            timeoutMinutes: lvlConfig.timeoutMinutes
        }
    });

    // Emit live Socket.IO update (optional broadcast)
    console.log(`[EscalationService] Scheduled Level ${level} escalation for incident ${incidentId} in ${delay}ms`);
};

/**
 * Cancel any scheduled escalation job for an incident
 */
const cancelEscalation = async (incidentId) => {
    let cancelled = false;

    // Check and remove any policy level jobs
    for (let level = 1; level <= 5; level++) {
        const job = await escalationQueue.getJob(`escalation-${incidentId}-level-${level}`);
        if (job) {
            await job.remove();
            cancelled = true;
        }
    }

    // Check and remove any fallback jobs
    const fallbackJob = await escalationQueue.getJob(`escalation-${incidentId}`);
    if (fallbackJob) {
        await fallbackJob.remove();
        cancelled = true;
    }

    if (cancelled) {
        console.log(`[EscalationService] Cancelled scheduled escalation for incident ${incidentId}`);

        // Try logging cancellation event to timeline if incident is active
        const incident = await Incident.findById(incidentId);
        if (incident && incident.isActive) {
            await timelineService.createEvent({
                incidentId,
                action: "Escalation Cancelled",
                performedBy: incident.createdBy
            });
        }
    }
};

/**
 * Execute the reassignment and notification step of the escalation level timeout
 */
const processEscalation = async (data) => {
    const { incidentId, level } = data;

    const incident = await Incident.findById(incidentId);
    if (!incident || !incident.isActive) {
        console.log(`[EscalationService] Incident ${incidentId} not found or deactivated. Skipping.`);
        return;
    }

    // If acknowledged/resolved/etc., stop escalation
    if (incident.status !== "Triggered") {
        console.log(`[EscalationService] Incident "${incident.title}" status is ${incident.status}. Escalation skipped.`);
        return;
    }

    const policy = await EscalationPolicy.findOne({
        team: incident.team,
        isActive: true,
        isDeleted: false
    });

    if (!policy) {
        console.warn(`[EscalationService] Active escalation policy for team ${incident.team} disappeared. Stopping.`);
        return;
    }

    const nextLevelNum = level + 1;
    const nextLvlConfig = policy.levels.find(l => l.level === nextLevelNum);

    // If no next level is configured, policy is completed (exhausted levels)
    if (!nextLvlConfig) {
        console.log(`[EscalationService] Reached end of escalation policy levels for "${incident.title}"`);
        
        await timelineService.createEvent({
            incidentId,
            action: "Escalation Completed",
            performedBy: incident.createdBy,
            newValue: {
                policyName: policy.name,
                finalLevel: level
            }
        });

        // Notify Team Lead and Creator that escalation failed to resolve
        const team = await Team.findById(incident.team);
        const recipients = new Set();
        recipients.add(incident.createdBy.toString());
        if (team && team.teamLead) {
            recipients.add(team.teamLead.toString());
        }

        const notificationService = require("./notificationService");
        for (const recipientId of recipients) {
            await notificationService.sendNotification({
                recipient: recipientId,
                title: "ESCALATION FAILED: Max Level Reached",
                message: `Incident "${incident.title}" failed to get acknowledged after completing all escalation policy levels.`,
                type: "SYSTEM",
                referenceId: incidentId,
                referenceType: "Incident"
            });
        }
        return;
    }

    // Execute reassignment to the next level users
    const oldAssigneeId = incident.assignedTo ? incident.assignedTo.toString() : null;
    const nextUsers = nextLvlConfig.users;
    
    // Assign to the first user of the next level
    const newAssigneeId = nextUsers[0].toString();
    const oldAssignee = oldAssigneeId ? await User.findById(oldAssigneeId) : null;
    const newAssignee = await User.findById(newAssigneeId);

    incident.assignedTo = newAssigneeId;
    await incident.save();

    console.log(`[EscalationService] Escalated incident "${incident.title}" (L${level} -> L${nextLevelNum}). Reassigned to ${newAssignee.name}`);

    // Log to Incident Timeline
    await timelineService.createEvent({
        incidentId,
        action: "Escalation Triggered",
        performedBy: incident.createdBy,
        oldValue: oldAssignee ? oldAssignee.name : "Unassigned",
        newValue: `Escalated to Level ${nextLevelNum}: Assigned to ${newAssignee.name}`
    });

    // Create audit trail in EscalationHistory
    await EscalationHistory.create({
        incident: incidentId,
        policy: policy._id,
        level: nextLevelNum,
        escalatedFrom: oldAssigneeId || null,
        escalatedTo: newAssigneeId,
        reason: `Escalated to Level ${nextLevelNum} due to timeout at Level ${level} (${policy.levels.find(l => l.level === level).timeoutMinutes} minutes)`
    });

    // Broadcast live dashboard update
    try {
        const { getIO } = require("../sockets");
        const io = getIO();
        if (io) {
            io.emit("dashboard:update", {
                event: "ESCALATION_TRIGGERED",
                incidentId,
                level: nextLevelNum,
                timestamp: new Date()
            });
        }
    } catch (err) {
        console.error("Dashboard socket broadcast failed:", err.message);
    }

    // Notify ALL users in the next level via DB notification, Socket event, and Email queue
    for (const userId of nextUsers) {
        const uIdStr = userId.toString();
        const userObj = await User.findById(uIdStr);
        if (!userObj) continue;

        // DB & Socket push
        await notificationQueue.add("incident-escalated-notification", {
            recipient: uIdStr,
            title: `ESCALATION: Incident Assigned to level ${nextLevelNum}`,
            message: `Escalated incident "${incident.title}" (${incident.severity}) is assigned to your level.`,
            type: "SYSTEM",
            referenceId: incidentId,
            referenceType: "Incident"
        });

        // Email Queue
        await emailQueue.add("incident-escalated-email", {
            userId: uIdStr,
            email: userObj.email,
            subject: `ESCALATION Alert: ${incident.title}`,
            body: `Incident "${incident.title}" has escalated to level ${nextLevelNum} and is assigned to you.`
        });
    }

    // Schedule next level timeout
    await scheduleEscalation(incidentId, nextLevelNum);
};

/**
 * Fetch escalation history audit trails with filters and pagination
 */
const getEscalationHistory = async (query) => {
    let { incidentId, policyId, teamId, startDate, endDate, page = 1, limit = 10 } = query;
    page = parseInt(page, 10) || 1;
    limit = parseInt(limit, 10) || 10;

    const filter = {};
    if (incidentId) filter.incident = incidentId;
    if (policyId) filter.policy = policyId;

    if (teamId) {
        // Find policies matching teamId
        const policies = await EscalationPolicy.find({ team: teamId, isDeleted: false }).select("_id");
        const policyIds = policies.map(p => p._id);
        filter.policy = { $in: policyIds };
    }

    if (startDate || endDate) {
        filter.timestamp = {};
        if (startDate) filter.timestamp.$gte = new Date(startDate);
        if (endDate) filter.timestamp.$lte = new Date(endDate);
    }

    const total = await EscalationHistory.countDocuments(filter);
    const pages = Math.ceil(total / limit) || 1;
    const skip = (page - 1) * limit;

    const history = await EscalationHistory.find(filter)
        .populate("incident")
        .populate("policy")
        .populate("escalatedFrom", "-password")
        .populate("escalatedTo", "-password")
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(limit);

    return {
        history,
        pagination: {
            total,
            page,
            limit,
            pages
        }
    };
};

/**
 * Compute key escalation performance metrics
 */
const getEscalationStats = async () => {
    const totalEscalations = await EscalationHistory.countDocuments();
    const activePolicies = await EscalationPolicy.countDocuments({ isActive: true, isDeleted: false });

    // Distinct incidents that underwent escalation
    const distinctIncidents = await EscalationHistory.distinct("incident");
    const incidentsEscalated = distinctIncidents.length;

    // Average escalation level
    const avgLevelResult = await EscalationHistory.aggregate([
        { $group: { _id: null, avgLvl: { $avg: "$level" } } }
    ]);
    const averageEscalationLevel = avgLevelResult.length > 0 ? parseFloat(avgLevelResult[0].avgLvl.toFixed(2)) : 0;

    // Escalations by team
    const escalationsByTeam = await EscalationHistory.aggregate([
        {
            $lookup: {
                from: "escalationpolicies",
                localField: "policy",
                foreignField: "_id",
                as: "policyInfo"
            }
        },
        { $unwind: "$policyInfo" },
        {
            $lookup: {
                from: "teams",
                localField: "policyInfo.team",
                foreignField: "_id",
                as: "teamInfo"
            }
        },
        { $unwind: "$teamInfo" },
        {
            $group: {
                _id: "$policyInfo.team",
                teamName: { $first: "$teamInfo.name" },
                count: { $sum: 1 }
            }
        }
    ]);

    return {
        totalEscalations,
        activePolicies,
        incidentsEscalated,
        averageEscalationLevel,
        escalationsByTeam
    };
};

module.exports = {
    createPolicy,
    updatePolicy,
    deletePolicy,
    getPolicies,
    getPolicyById,
    scheduleEscalation,
    cancelEscalation,
    processEscalation,
    getEscalationHistory,
    getEscalationStats
};
