const OnCallSchedule = require("../models/OnCallSchedule");
const OnCallRotation = require("../models/OnCallRotation");
const OnCallSwapRequest = require("../models/OnCallSwapRequest");
const Incident = require("../models/Incident");
const User = require("../models/User");
const timelineService = require("./timelineService");
const notificationService = require("./notificationService");
const notificationQueue = require("../queues/notificationQueue");

/**
 * Create a new On-Call Schedule
 */
const createSchedule = async (data, creatorId) => {
    const { name, team, description, rotationType, timezone } = data;

    const schedule = new OnCallSchedule({
        name,
        team,
        description,
        rotationType,
        timezone,
        createdBy: creatorId
    });

    return await schedule.save();
};

/**
 * Get all On-Call Schedules
 */
const getSchedules = async (query) => {
    const filter = {};
    if (query.team) filter.team = query.team;
    if (query.isActive !== undefined) filter.isActive = query.isActive === "true";

    return await OnCallSchedule.find(filter).populate("team").populate("createdBy", "name email");
};

/**
 * Get On-Call Schedule by ID
 */
const getScheduleById = async (id) => {
    const schedule = await OnCallSchedule.findById(id).populate("team").populate("createdBy", "name email");
    if (!schedule) {
        const error = new Error("On-call schedule not found");
        error.statusCode = 404;
        throw error;
    }
    return schedule;
};

/**
 * Update On-Call Schedule
 */
const updateSchedule = async (id, data) => {
    const schedule = await OnCallSchedule.findById(id);
    if (!schedule) {
        const error = new Error("On-call schedule not found");
        error.statusCode = 404;
        throw error;
    }

    const allowedFields = ["name", "description", "rotationType", "timezone", "isActive"];
    allowedFields.forEach(field => {
        if (data[field] !== undefined) {
            schedule[field] = data[field];
        }
    });

    return await schedule.save();
};

/**
 * Delete On-Call Schedule
 */
const deleteSchedule = async (id) => {
    const schedule = await OnCallSchedule.findById(id);
    if (!schedule) {
        const error = new Error("On-call schedule not found");
        error.statusCode = 404;
        throw error;
    }

    // Soft delete / deactivate or hard delete
    schedule.isActive = false;
    await schedule.save();

    // Deactivate associated rotations too
    await OnCallRotation.updateMany({ schedule: id }, { isActive: false });

    return schedule;
};

/**
 * Create a new On-Call Rotation
 */
const createRotation = async (data) => {
    const { schedule, user, position, startDate, endDate, isActive } = data;

    // Verify schedule exists
    const scheduleExists = await OnCallSchedule.findById(schedule);
    if (!scheduleExists) {
        const error = new Error("Associated schedule not found");
        error.statusCode = 404;
        throw error;
    }

    // Verify user exists and is active
    const userExists = await User.findOne({ _id: user, isActive: true });
    if (!userExists) {
        const error = new Error("User not found or deactivated");
        error.statusCode = 404;
        throw error;
    }

    const rotation = new OnCallRotation({
        schedule,
        user,
        position,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        isActive: isActive !== undefined ? isActive : true
    });

    return await rotation.save();
};

/**
 * Get all Rotations
 */
const getRotations = async (query) => {
    const filter = {};
    if (query.schedule) filter.schedule = query.schedule;
    if (query.position) filter.position = query.position;
    if (query.isActive !== undefined) filter.isActive = query.isActive === "true";

    return await OnCallRotation.find(filter)
        .populate("schedule")
        .populate("user", "name email role")
        .sort({ startDate: 1 });
};

/**
 * Update On-Call Rotation
 */
const updateRotation = async (id, data) => {
    const rotation = await OnCallRotation.findById(id);
    if (!rotation) {
        const error = new Error("On-call rotation not found");
        error.statusCode = 404;
        throw error;
    }

    const allowedFields = ["user", "position", "startDate", "endDate", "isActive"];
    allowedFields.forEach(field => {
        if (data[field] !== undefined) {
            rotation[field] = data[field];
        }
    });

    return await rotation.save();
};

/**
 * Delete On-Call Rotation
 */
const deleteRotation = async (id) => {
    const rotation = await OnCallRotation.findById(id);
    if (!rotation) {
        const error = new Error("On-call rotation not found");
        error.statusCode = 404;
        throw error;
    }

    await OnCallRotation.findByIdAndDelete(id);
    return rotation;
};

/**
 * Get Current Active On-Call users for a team
 */
const getCurrentOnCall = async (teamId) => {
    const schedules = await OnCallSchedule.find({ team: teamId, isActive: true });
    if (!schedules || schedules.length === 0) {
        return { primary: null, secondary: null, schedule: null };
    }

    const scheduleIds = schedules.map(s => s._id);
    const now = new Date();

    const primaryRotation = await OnCallRotation.findOne({
        schedule: { $in: scheduleIds },
        position: "Primary",
        isActive: true,
        startDate: { $lte: now },
        endDate: { $gte: now }
    }).populate("user", "name email role");

    const secondaryRotation = await OnCallRotation.findOne({
        schedule: { $in: scheduleIds },
        position: "Secondary",
        isActive: true,
        startDate: { $lte: now },
        endDate: { $gte: now }
    }).populate("user", "name email role");

    const activeSchedule = schedules.find(s =>
        primaryRotation && primaryRotation.schedule.toString() === s._id.toString()
    ) || schedules[0];

    return {
        primary: primaryRotation ? primaryRotation.user : null,
        secondary: secondaryRotation ? secondaryRotation.user : null,
        schedule: activeSchedule || null
    };
};

/**
 * Create On-Call Swap Request
 */
const createSwapRequest = async (data, user) => {
    const { rotation, targetUser, reason } = data;

    const rot = await OnCallRotation.findById(rotation);
    if (!rot) {
        const error = new Error("Rotation not found");
        error.statusCode = 404;
        throw error;
    }

    // Sanity check: verify requester matches rotation assignee
    if (rot.user.toString() !== user._id.toString()) {
        const error = new Error("You can only request swaps for rotations assigned to yourself");
        error.statusCode = 403;
        throw error;
    }

    // Verify target user is active
    const targetUserExists = await User.findOne({ _id: targetUser, isActive: true });
    if (!targetUserExists) {
        const error = new Error("Target user not found or deactivated");
        error.statusCode = 404;
        throw error;
    }

    const swap = new OnCallSwapRequest({
        requestedBy: user._id,
        targetUser,
        rotation,
        reason,
        status: "Pending"
    });

    const saved = await swap.save();

    // Notify target user
    await notificationQueue.add("oncall-swap-requested", {
        recipient: targetUser.toString(),
        title: "On-Call Swap Request",
        message: `${user.name} has requested you to cover their on-call shift. Reason: ${reason || "N/A"}`,
        type: "SYSTEM"
    });

    return saved;
};

/**
 * Approve Swap Request
 */
const approveSwap = async (swapId, user) => {
    const swap = await OnCallSwapRequest.findById(swapId).populate("rotation");
    if (!swap) {
        const error = new Error("Swap request not found");
        error.statusCode = 404;
        throw error;
    }

    if (swap.status !== "Pending") {
        const error = new Error("Swap request is not pending");
        error.statusCode = 400;
        throw error;
    }

    // Only target user or Manager/Admin can approve
    const isTarget = swap.targetUser.toString() === user._id.toString();
    const isAdminOrManager = ["Admin", "Manager"].includes(user.role);
    if (!isTarget && !isAdminOrManager) {
        const error = new Error("Forbidden: Only the target user or a Manager/Admin can approve this swap");
        error.statusCode = 403;
        throw error;
    }

    swap.status = "Approved";
    await swap.save();

    // Perform actual swap on rotation
    const rotation = await OnCallRotation.findById(swap.rotation._id);
    if (rotation) {
        const oldUser = rotation.user;
        rotation.user = swap.targetUser;
        await rotation.save();

        // Notify original requester
        await notificationQueue.add("oncall-swap-approved", {
            recipient: swap.requestedBy.toString(),
            title: "On-Call Swap Approved",
            message: `Your on-call swap request has been approved by ${user.name}.`,
            type: "SYSTEM"
        });

        // Reassign team's open incidents from old user to new user if currently active Primary
        if (rotation.isActive && rotation.position === "Primary") {
            const schedule = await OnCallSchedule.findById(rotation.schedule);
            if (schedule && schedule.team) {
                const activeIncidents = await Incident.find({
                    team: schedule.team,
                    status: { $in: ["Triggered", "Acknowledged", "Investigating"] },
                    assignedTo: oldUser,
                    isActive: true
                });

                for (const incident of activeIncidents) {
                    incident.assignedTo = swap.targetUser;
                    await incident.save();

                    await timelineService.createEvent({
                        incidentId: incident._id,
                        action: "Incident Reassigned due to On-Call Swap",
                        performedBy: user._id,
                        oldValue: { assignedTo: oldUser },
                        newValue: { assignedTo: swap.targetUser }
                    });

                    await notificationService.notifyIncidentAssigned(incident);
                }
            }
        }
    }

    return swap;
};

/**
 * Reject Swap Request
 */
const rejectSwap = async (swapId, user) => {
    const swap = await OnCallSwapRequest.findById(swapId);
    if (!swap) {
        const error = new Error("Swap request not found");
        error.statusCode = 404;
        throw error;
    }

    if (swap.status !== "Pending") {
        const error = new Error("Swap request is not pending");
        error.statusCode = 400;
        throw error;
    }

    // Only target, requester, or Manager/Admin can reject
    const isTarget = swap.targetUser.toString() === user._id.toString();
    const isRequester = swap.requestedBy.toString() === user._id.toString();
    const isAdminOrManager = ["Admin", "Manager"].includes(user.role);

    if (!isTarget && !isRequester && !isAdminOrManager) {
        const error = new Error("Forbidden: You are not authorized to reject this swap");
        error.statusCode = 403;
        throw error;
    }

    swap.status = "Rejected";
    await swap.save();

    // Notify requester
    await notificationQueue.add("oncall-swap-rejected", {
        recipient: swap.requestedBy.toString(),
        title: "On-Call Swap Rejected",
        message: `Your on-call swap request has been rejected.`,
        type: "SYSTEM"
    });

    return swap;
};

/**
 * Check expired rotations and perform shifts transition
 */
const rotateSchedule = async (scheduleId) => {
    const now = new Date();

    // Find active rotations for this schedule that ended
    const expiredRotations = await OnCallRotation.find({
        schedule: scheduleId,
        isActive: true,
        endDate: { $lte: now }
    });

    for (const rotation of expiredRotations) {
        rotation.isActive = false;
        await rotation.save();

        // Find next sequence rotation (starts now/earlier and ends in future)
        const nextRotation = await OnCallRotation.findOne({
            schedule: scheduleId,
            position: rotation.position,
            startDate: { $lte: now },
            endDate: { $gt: now }
        }).populate("user");

        if (nextRotation) {
            nextRotation.isActive = true;
            await nextRotation.save();

            const prevUser = await User.findById(rotation.user);

            // Notify old user
            if (prevUser) {
                await notificationQueue.add("oncall-rotation-ended", {
                    recipient: prevUser._id.toString(),
                    title: "On-Call Shift Ended",
                    message: `Your on-call shift for schedule has ended.`,
                    type: "SYSTEM"
                });
            }

            // Notify new user
            if (nextRotation.user) {
                await notificationQueue.add("oncall-rotation-started", {
                    recipient: nextRotation.user._id.toString(),
                    title: "On-Call Shift Started",
                    message: `Your on-call shift for schedule has started. You are now the ${rotation.position} engineer.`,
                    type: "SYSTEM"
                });
            }

            // If Primary, reassign team's unacknowledged/open incidents
            if (rotation.position === "Primary") {
                const scheduleObj = await OnCallSchedule.findById(scheduleId);
                if (scheduleObj && scheduleObj.team && prevUser && nextRotation.user) {
                    const activeIncidents = await Incident.find({
                        team: scheduleObj.team,
                        status: { $in: ["Triggered", "Acknowledged", "Investigating"] },
                        assignedTo: prevUser._id,
                        isActive: true
                    });

                    for (const incident of activeIncidents) {
                        const oldVal = incident.assignedTo;
                        incident.assignedTo = nextRotation.user._id;
                        await incident.save();

                        await timelineService.createEvent({
                            incidentId: incident._id,
                            action: "Incident Reassigned due to On-Call Rotation",
                            performedBy: nextRotation.user._id,
                            oldValue: { assignedTo: oldVal },
                            newValue: { assignedTo: nextRotation.user._id }
                        });

                        await notificationService.notifyIncidentAssigned(incident);
                    }
                }
            }
        }
    }
};

/**
 * Scan all active schedules for rotation checks (periodic worker task)
 */
const checkAndRotateSchedules = async () => {
    const schedules = await OnCallSchedule.find({ isActive: true });
    for (const schedule of schedules) {
        await rotateSchedule(schedule._id);
    }
};

/**
 * Aggregate On-Call Stats
 */
const getOnCallStats = async () => {
    const activeSchedules = await OnCallSchedule.countDocuments({ isActive: true });
    const activeRotations = await OnCallRotation.countDocuments({ isActive: true });
    const pendingSwaps = await OnCallSwapRequest.countDocuments({ status: "Pending" });

    const now = new Date();
    const upcomingRotations = await OnCallRotation.countDocuments({
        startDate: { $gt: now }
    });

    return {
        activeSchedules,
        activeRotations,
        pendingSwaps,
        upcomingRotations
    };
};

module.exports = {
    createSchedule,
    getSchedules,
    getScheduleById,
    updateSchedule,
    deleteSchedule,
    createRotation,
    getRotations,
    updateRotation,
    deleteRotation,
    getCurrentOnCall,
    createSwapRequest,
    approveSwap,
    rejectSwap,
    checkAndRotateSchedules,
    getOnCallStats
};
