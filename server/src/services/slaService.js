const SLAPolicy = require("../models/SLAPolicy");
const SLATracking = require("../models/SLATracking");
const Incident = require("../models/Incident");
const Team = require("../models/Team");
const User = require("../models/User");
const timelineService = require("./timelineService");
const notificationQueue = require("../queues/notificationQueue");

/**
 * Create a new SLA Policy
 */
const createPolicy = async (data, creatorId) => {
    const { name, severity, responseTimeMinutes, resolutionTimeMinutes, isActive } = data;

    // Deactivate other active policies for the same severity if this one is active
    if (isActive !== false) {
        await SLAPolicy.updateMany({ severity, isActive: true }, { isActive: false });
    }

    const policy = new SLAPolicy({
        name,
        severity,
        responseTimeMinutes,
        resolutionTimeMinutes,
        isActive: isActive !== undefined ? isActive : true,
        createdBy: creatorId
    });

    return await policy.save();
};

/**
 * Get all SLA Policies
 */
const getPolicies = async (query) => {
    const filter = {};
    if (query.severity) filter.severity = query.severity;
    if (query.isActive !== undefined) filter.isActive = query.isActive === "true";

    return await SLAPolicy.find(filter).populate("createdBy", "name email");
};

/**
 * Get SLA Policy by ID
 */
const getPolicyById = async (id) => {
    const policy = await SLAPolicy.findById(id).populate("createdBy", "name email");
    if (!policy) {
        const error = new Error("SLA Policy not found");
        error.statusCode = 404;
        throw error;
    }
    return policy;
};

/**
 * Update SLA Policy
 */
const updatePolicy = async (id, data) => {
    const policy = await SLAPolicy.findById(id);
    if (!policy) {
        const error = new Error("SLA Policy not found");
        error.statusCode = 404;
        throw error;
    }

    // Deactivate other policies for the same severity if setting to active
    if (data.isActive === true || (data.isActive !== false && policy.isActive)) {
        const sev = data.severity || policy.severity;
        await SLAPolicy.updateMany({ _id: { $ne: id }, severity: sev, isActive: true }, { isActive: false });
    }

    const allowedFields = ["name", "severity", "responseTimeMinutes", "resolutionTimeMinutes", "isActive"];
    allowedFields.forEach(field => {
        if (data[field] !== undefined) {
            policy[field] = data[field];
        }
    });

    return await policy.save();
};

/**
 * Delete SLA Policy (soft-delete deactivation)
 */
const deletePolicy = async (id) => {
    const policy = await SLAPolicy.findById(id);
    if (!policy) {
        const error = new Error("SLA Policy not found");
        error.statusCode = 404;
        throw error;
    }

    policy.isActive = false;
    return await policy.save();
};

/**
 * Create SLA Tracking for a new Incident
 */
const createSLATracking = async (incidentId) => {
    const incident = await Incident.findById(incidentId);
    if (!incident) return null;

    // Find active SLA policy for this severity
    const policy = await SLAPolicy.findOne({ severity: incident.severity, isActive: true });
    if (!policy) {
        console.warn(`[SLAService] No active SLA policy found for severity ${incident.severity}. Skipping SLA tracking.`);
        return null;
    }

    const responseDueAt = new Date(incident.createdAt.getTime() + policy.responseTimeMinutes * 60000);
    const resolutionDueAt = new Date(incident.createdAt.getTime() + policy.resolutionTimeMinutes * 60000);

    const tracking = new SLATracking({
        incident: incidentId,
        slaPolicy: policy._id,
        responseDueAt,
        resolutionDueAt
    });

    return await tracking.save();
};

/**
 * Get all SLA Trackings
 */
const getTrackings = async (query) => {
    const filter = {};
    if (query.responseBreached !== undefined) filter.responseBreached = query.responseBreached === "true";
    if (query.resolutionBreached !== undefined) filter.resolutionBreached = query.resolutionBreached === "true";

    return await SLATracking.find(filter)
        .populate("incident")
        .populate("slaPolicy");
};

/**
 * Get SLA Tracking by Incident ID
 */
const getTrackingByIncidentId = async (incidentId) => {
    const tracking = await SLATracking.findOne({ incident: incidentId }).populate("incident").populate("slaPolicy");
    if (!tracking) {
        const error = new Error("SLA tracking record not found for this incident");
        error.statusCode = 404;
        throw error;
    }
    return tracking;
};

/**
 * Background breach check scan logic (called periodically by BullMQ cron job)
 */
const checkSLABreaches = async () => {
    const now = new Date();

    // 1. Fetch unacknowledged tracking records where response time has elapsed
    const responseBreaches = await SLATracking.find({
        responseBreached: false,
        responseDueAt: { $lt: now }
    }).populate("incident");

    let responseBreachCount = 0;
    const escalationService = require("./escalationService");
    const EscalationHistory = require("../models/EscalationHistory");

    for (const tracking of responseBreaches) {
        const incident = tracking.incident;
        // Response SLA is breached if the incident is still in "Triggered" (not acknowledged/investigating/resolved)
        if (incident && incident.isActive && incident.status === "Triggered") {
            tracking.responseBreached = true;
            tracking.responseBreachedAt = now;
            await tracking.save();

            // Log timeline event
            await timelineService.createEvent({
                incidentId: incident._id,
                action: "Response SLA Breached",
                performedBy: incident.createdBy,
                newValue: {
                    responseDueAt: tracking.responseDueAt
                }
            });

            // Notify assignee & team lead
            const recipients = new Set();
            if (incident.assignedTo) {
                recipients.add(incident.assignedTo.toString());
            }
            const team = await Team.findById(incident.team);
            if (team && team.teamLead) {
                recipients.add(team.teamLead.toString());
            }

            for (const recipientId of recipients) {
                await notificationQueue.add("sla-response-breached-notification", {
                    recipient: recipientId,
                    title: `SLA RESPONSE BREACHED: ${incident.title}`,
                    message: `Incident "${incident.title}" has breached its response SLA limit.`,
                    type: "SYSTEM",
                    referenceId: incident._id,
                    referenceType: "Incident"
                });
            }

            // Immediately escalate incident
            try {
                const history = await EscalationHistory.findOne({ incident: incident._id }).sort({ level: -1 });
                const currentLevel = history ? history.level : 1;
                await escalationService.cancelEscalation(incident._id);
                await escalationService.processEscalation({ incidentId: incident._id, level: currentLevel });
            } catch (err) {
                console.error("Escalation trigger failed on SLA response breach:", err.message);
            }

            responseBreachCount++;
        }
    }

    // 2. Fetch unresolved tracking records where resolution time has elapsed
    const resolutionBreaches = await SLATracking.find({
        resolutionBreached: false,
        resolutionDueAt: { $lt: now }
    }).populate("incident");

    let resolutionBreachCount = 0;

    for (const tracking of resolutionBreaches) {
        const incident = tracking.incident;
        // Resolution SLA is breached if the incident is active and not resolved/closed
        if (incident && incident.isActive && !["Resolved", "Closed"].includes(incident.status)) {
            tracking.resolutionBreached = true;
            tracking.resolutionBreachedAt = now;
            await tracking.save();

            // Log timeline event (Audit Log)
            await timelineService.createEvent({
                incidentId: incident._id,
                action: "Resolution SLA Breached",
                performedBy: incident.createdBy,
                newValue: {
                    resolutionDueAt: tracking.resolutionDueAt
                }
            });

            // Notify assignee & team lead
            const recipients = new Set();
            if (incident.assignedTo) {
                recipients.add(incident.assignedTo.toString());
            }
            const team = await Team.findById(incident.team);
            if (team && team.teamLead) {
                recipients.add(team.teamLead.toString());
            }

            for (const recipientId of recipients) {
                await notificationQueue.add("sla-resolution-breached-notification", {
                    recipient: recipientId,
                    title: `SLA RESOLUTION BREACHED: ${incident.title}`,
                    message: `Incident "${incident.title}" has breached its resolution SLA limit.`,
                    type: "SYSTEM",
                    referenceId: incident._id,
                    referenceType: "Incident"
                });
            }

            // Immediately escalate incident
            try {
                const history = await EscalationHistory.findOne({ incident: incident._id }).sort({ level: -1 });
                const currentLevel = history ? history.level : 1;
                await escalationService.cancelEscalation(incident._id);
                await escalationService.processEscalation({ incidentId: incident._id, level: currentLevel });
            } catch (err) {
                console.error("Escalation trigger failed on SLA resolution breach:", err.message);
            }

            resolutionBreachCount++;
        }
    }

    console.log(`[SLABreachEngine] Scan finished. Detected ${responseBreachCount} response breaches and ${resolutionBreachCount} resolution breaches.`);
    return { responseBreaches: responseBreachCount, resolutionBreaches: resolutionBreachCount };
};

/**
 * Fetch SLA Compliance Statistics
 */
const getSLAStats = async () => {
    const totalPolicies = await SLAPolicy.countDocuments();
    const activePolicies = await SLAPolicy.countDocuments({ isActive: true });

    const breachedResponses = await SLATracking.countDocuments({ responseBreached: true });
    const breachedResolutions = await SLATracking.countDocuments({ resolutionBreached: true });
    const totalTrackings = await SLATracking.countDocuments();

    // Breached total represents tracking items where either response or resolution breached
    const breachedTotal = await SLATracking.countDocuments({
        $or: [{ responseBreached: true }, { resolutionBreached: true }]
    });

    const complianceRate = totalTrackings > 0
        ? parseFloat((((totalTrackings - breachedTotal) / totalTrackings) * 100).toFixed(2))
        : 100;

    return {
        totalPolicies,
        activePolicies,
        breachedResponses,
        breachedResolutions,
        complianceRate
    };
};

/**
 * Fetch SLA Dashboard Metrics
 */
const getSLADashboardMetrics = async () => {
    const incidents = await Incident.find({
        isActive: true,
        status: { $in: ["Acknowledged", "Investigating", "Resolved", "Closed"] }
    });

    let totalResponseTimeMs = 0;
    let ackedCount = 0;
    let totalResolutionTimeMs = 0;
    let resolvedCount = 0;

    for (const incident of incidents) {
        if (incident.acknowledgedAt) {
            totalResponseTimeMs += (incident.acknowledgedAt - incident.createdAt);
            ackedCount++;
        }
        if (incident.resolvedAt) {
            totalResolutionTimeMs += (incident.resolvedAt - incident.createdAt);
            resolvedCount++;
        }
    }

    const averageResponseTime = ackedCount > 0
        ? parseFloat((totalResponseTimeMs / ackedCount / 60000).toFixed(2))
        : 0;

    const averageResolutionTime = resolvedCount > 0
        ? parseFloat((totalResolutionTimeMs / resolvedCount / 60000).toFixed(2))
        : 0;

    // Compliance rates
    const totalTrackings = await SLATracking.countDocuments();
    const breachedResponses = await SLATracking.countDocuments({ responseBreached: true });
    const breachedResolutions = await SLATracking.countDocuments({ resolutionBreached: true });

    const responseCompliance = totalTrackings > 0
        ? parseFloat((((totalTrackings - breachedResponses) / totalTrackings) * 100).toFixed(2))
        : 100;

    const resolutionCompliance = totalTrackings > 0
        ? parseFloat((((totalTrackings - breachedResolutions) / totalTrackings) * 100).toFixed(2))
        : 100;

    return {
        averageResponseTime,
        averageResolutionTime,
        responseCompliance,
        resolutionCompliance
    };
};

module.exports = {
    createPolicy,
    getPolicies,
    getPolicyById,
    updatePolicy,
    deletePolicy,
    createSLATracking,
    getTrackings,
    getTrackingByIncidentId,
    checkSLABreaches,
    getSLAStats,
    getSLADashboardMetrics
};
