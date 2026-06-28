const Incident = require("../models/Incident");
const IncidentTimeline = require("../models/IncidentTimeline");
const User = require("../models/User");
const timelineService = require("./timelineService");
const notificationService = require("./notificationService");
const escalationService = require("./escalationService");

/**
 * Helper to check transition authorization
 * @param {Object} incident - Incident document
 * @param {Object} user - User performing action
 * @param {boolean} requireAdminOrManager - Requires Admin or Manager role
 */
const verifyTransitionAccess = (incident, user, requireAdminOrManager = false) => {
    if (requireAdminOrManager) {
        if (!["Admin", "Manager"].includes(user.role)) {
            const error = new Error("Forbidden: Only Admin or Manager can perform this action");
            error.statusCode = 403;
            throw error;
        }
        return;
    }

    const isAssigned = incident.assignedTo && incident.assignedTo.toString() === user._id.toString();
    const isAdminOrManager = ["Admin", "Manager"].includes(user.role);
    if (!isAssigned && !isAdminOrManager) {
        const error = new Error("Forbidden: You must be the assigned user, a Manager, or an Admin to perform this action");
        error.statusCode = 403;
        throw error;
    }
};

/**
 * Create a new incident and log timeline event
 * @param {Object} data - Incident details
 * @param {string} creatorId - Creator User ObjectId
 * @returns {Promise<Object>} The created incident document
 */
const createIncident = async (data, creatorId) => {
    const { title, description, severity, team, tags, affectedServices, escalationDelay } = data;

    const incident = new Incident({
        title,
        description,
        severity,
        team,
        tags,
        affectedServices,
        escalationDelay,
        status: "Triggered",
        createdBy: creatorId
    });

    const savedIncident = await incident.save();

    // Create SLA Tracking record
    try {
        const slaService = require("./slaService");
        await slaService.createSLATracking(savedIncident._id);
    } catch (err) {
        console.error("Failed to create SLA Tracking for incident:", err.message);
    }

    // Log creation event to timeline
    await timelineService.createEvent({
        incidentId: savedIncident._id,
        action: "Incident Created",
        performedBy: creatorId,
        newValue: {
            title,
            description,
            severity,
            status: "Triggered"
        }
    });

    // Auto Assignment logic
    let isAutoAssigned = false;
    if (!savedIncident.assignedTo && savedIncident.team) {
        try {
            const onCallService = require("./onCallService");
            const { primary } = await onCallService.getCurrentOnCall(savedIncident.team);
            if (primary) {
                savedIncident.assignedTo = primary._id;
                await savedIncident.save();
                isAutoAssigned = true;
            }
        } catch (err) {
            console.error("Auto assignment failed:", err.message);
        }
    }

    const populated = await getIncidentById(savedIncident._id);

    if (data.escalationDelay !== undefined) {
        populated.escalationDelay = data.escalationDelay;
    }

    // Trigger notification alerts and broadcasts
    await notificationService.notifyIncidentCreated(populated);

    if (isAutoAssigned) {
        // Log auto assignment to timeline
        await timelineService.createEvent({
            incidentId: populated._id,
            action: "Incident Assigned (Auto)",
            performedBy: creatorId,
            newValue: {
                assignedTo: populated.assignedTo._id
            }
        });

        // Trigger notification and email job for assignment
        await notificationService.notifyIncidentAssigned(populated);
    }

    // Broadcast live dashboard update
    try {
        const { getIO } = require("../sockets");
        const io = getIO();
        if (io) {
            io.emit("dashboard:update", {
                event: "INCIDENT_CREATED",
                incidentId: populated._id,
                timestamp: new Date()
            });
        }
    } catch (err) {
        console.error("Dashboard socket broadcast failed:", err.message);
    }

    return populated;
};

/**
 * Retrieve all incidents with sorting, pagination, and filters
 * @param {Object} query - Query parameters
 * @returns {Promise<Object>} Paginated incidents list and count metadata
 */
const getIncidents = async (query) => {
    let { search, severity, status, assignedTo, team, startDate, endDate, sort, page = 1, limit = 10 } = query;

    page = parseInt(page, 10);
    limit = parseInt(limit, 10);
    if (isNaN(page) || page <= 0) page = 1;
    if (isNaN(limit) || limit <= 0) limit = 10;

    const filter = { isActive: true };

    // Basic filtering
    if (severity) filter.severity = severity;
    if (status) filter.status = status;
    if (assignedTo) filter.assignedTo = assignedTo;
    if (team) filter.team = team;

    // Search query matches title or description
    if (search) {
        const searchRegex = new RegExp(search, "i");
        filter.$or = [
            { title: searchRegex },
            { description: searchRegex }
        ];
    }

    // Date range filter
    if (startDate || endDate) {
        filter.createdAt = {};
        if (startDate) filter.createdAt.$gte = new Date(startDate);
        if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    // Sort definition (Newest is default)
    const sortOption = sort === "Oldest" ? { createdAt: 1 } : { createdAt: -1 };

    const total = await Incident.countDocuments(filter);
    const pages = Math.ceil(total / limit) || 1;
    const skip = (page - 1) * limit;

    const incidents = await Incident.find(filter)
        .populate("team")
        .populate("assignedTo", "-password")
        .populate("createdBy", "-password")
        .sort(sortOption)
        .skip(skip)
        .limit(limit);

    return {
        incidents,
        pagination: {
            total,
            page,
            limit,
            pages
        }
    };
};

/**
 * Get incident by ID populated with team, assignee, creator, and dynamic timeline
 * @param {string} id - Incident ID
 * @returns {Promise<Object>} Detailed incident document
 */
const getIncidentById = async (id) => {
    const incident = await Incident.findOne({ _id: id, isActive: true })
        .populate("team")
        .populate("assignedTo", "-password")
        .populate("createdBy", "-password");

    if (!incident) {
        const error = new Error("Incident not found");
        error.statusCode = 404;
        throw error;
    }

    // Retrieve and embed timeline logs
    const timeline = await IncidentTimeline.find({ incident: id })
        .populate("performedBy", "-password")
        .sort({ timestamp: 1 });

    const incidentObj = incident.toObject();
    incidentObj.timeline = timeline;

    return incidentObj;
};

/**
 * Update incident details and log corresponding changes
 * @param {string} id - Incident ID
 * @param {Object} updateData - Key-values to update
 * @param {Object} user - User making changes
 * @returns {Promise<Object>} The updated incident document
 */
const updateIncident = async (id, updateData, user) => {
    const incident = await Incident.findOne({ _id: id, isActive: true });
    if (!incident) {
        const error = new Error("Incident not found");
        error.statusCode = 404;
        throw error;
    }

    const oldSeverity = incident.severity;
    const oldTeam = incident.team ? incident.team.toString() : null;
    const oldAssignedTo = incident.assignedTo ? incident.assignedTo.toString() : null;

    const allowedFields = ["title", "description", "severity", "team", "assignedTo"];
    let isChanged = false;

    allowedFields.forEach(field => {
        if (updateData[field] !== undefined) {
            incident[field] = updateData[field];
            isChanged = true;
        }
    });

    if (!isChanged) return getIncidentById(id);

    const savedIncident = await incident.save();

    // Log severity shifts
    if (updateData.severity && updateData.severity !== oldSeverity) {
        await timelineService.createEvent({
            incidentId: id,
            action: "Severity Changed",
            performedBy: user._id,
            oldValue: oldSeverity,
            newValue: updateData.severity
        });
    }

    // Log team shifts
    if (updateData.team !== undefined) {
        const newTeamStr = updateData.team ? updateData.team.toString() : null;
        if (newTeamStr !== oldTeam) {
            await timelineService.createEvent({
                incidentId: id,
                action: "Team Changed",
                performedBy: user._id,
                oldValue: oldTeam,
                newValue: newTeamStr
            });
        }
    }

    // Log assignee shifts
    if (updateData.assignedTo !== undefined) {
        const newAssigneeStr = updateData.assignedTo ? updateData.assignedTo.toString() : null;
        if (newAssigneeStr !== oldAssignedTo) {
            await timelineService.createEvent({
                incidentId: id,
                action: "Assigned",
                performedBy: user._id,
                oldValue: oldAssignedTo,
                newValue: newAssigneeStr
            });
        }
    }

    // Log general update
    await timelineService.createEvent({
        incidentId: id,
        action: "Incident Updated",
        performedBy: user._id,
        newValue: updateData
    });

    const populated = await getIncidentById(savedIncident._id);

    // Reschedule escalation if team, severity, or assignee changes
    if (updateData.assignedTo !== undefined || updateData.team !== undefined || updateData.severity !== undefined) {
        await escalationService.cancelEscalation(id);
        if (["P1", "P2"].includes(populated.severity) && populated.status === "Triggered") {
            await escalationService.scheduleEscalation(id, 1);
        }
    }

    // Trigger update broadcast alerts
    await notificationService.notifyIncidentStatusChange(
        populated,
        populated.status,
        populated.status,
        user
    );

    return populated;
};

/**
 * Soft delete an incident
 * @param {string} id - Incident ID
 * @returns {Promise<Object>} Deactivated incident document
 */
const deleteIncident = async (id) => {
    const incident = await Incident.findById(id);
    if (!incident) {
        const error = new Error("Incident not found");
        error.statusCode = 404;
        throw error;
    }

    incident.isActive = false;
    await incident.save();
    await escalationService.cancelEscalation(id);
    return incident;
};

/**
 * Assign user to incident and log change
 * @param {string} id - Incident ID
 * @param {string} assigneeId - User ID to assign
 * @param {Object} user - User performing assignment
 * @returns {Promise<Object>} Updated incident document
 */
const assignIncident = async (id, assigneeId, user) => {
    const incident = await Incident.findOne({ _id: id, isActive: true });
    if (!incident) {
        const error = new Error("Incident not found");
        error.statusCode = 404;
        throw error;
    }

    // Validate assignee exists and is active
    const assignee = await User.findById(assigneeId);
    if (!assignee || !assignee.isActive) {
        const error = new Error("Invalid or inactive user ID for assignment");
        error.statusCode = 400;
        throw error;
    }

    const oldAssignee = incident.assignedTo ? incident.assignedTo.toString() : null;
    incident.assignedTo = assigneeId;
    const savedIncident = await incident.save();

    // Log event to timeline
    await timelineService.createEvent({
        incidentId: id,
        action: "Assigned",
        performedBy: user._id,
        oldValue: oldAssignee,
        newValue: assigneeId
    });

    // Reschedule escalation policy flow
    await escalationService.cancelEscalation(id);
    if (["P1", "P2"].includes(savedIncident.severity) && savedIncident.status === "Triggered") {
        await escalationService.scheduleEscalation(id, 1);
    }

    const populated = await getIncidentById(savedIncident._id);

    // Notify assignee
    await notificationService.notifyIncidentAssigned(populated);

    return populated;
};

/**
 * Acknowledge incident: sets status = Acknowledged
 * @param {string} id - Incident ID
 * @param {Object} user - User acknowledging incident
 * @returns {Promise<Object>} Updated incident document
 */
const acknowledgeIncident = async (id, user) => {
    const incident = await Incident.findOne({ _id: id, isActive: true });
    if (!incident) {
        const error = new Error("Incident not found");
        error.statusCode = 404;
        throw error;
    }

    // Enforce transition rules
    if (incident.status !== "Triggered") {
        const error = new Error("Only Triggered incidents can be acknowledged");
        error.statusCode = 400;
        throw error;
    }

    // Check permissions
    verifyTransitionAccess(incident, user);

    incident.status = "Acknowledged";
    incident.acknowledgedAt = new Date();
    const savedIncident = await incident.save();

    await timelineService.createEvent({
        incidentId: id,
        action: "Acknowledged",
        performedBy: user._id,
        oldValue: "Triggered",
        newValue: "Acknowledged"
    });

    await escalationService.cancelEscalation(id);

    const populated = await getIncidentById(savedIncident._id);

    // Notify transitions
    await notificationService.notifyIncidentStatusChange(
        populated,
        "Acknowledged",
        "Triggered",
        user
    );

    return populated;
};

/**
 * Start incident investigation: sets status = Investigating
 * @param {string} id - Incident ID
 * @param {Object} user - User acknowledging incident
 * @returns {Promise<Object>} Updated incident document
 */
const investigateIncident = async (id, user) => {
    const incident = await Incident.findOne({ _id: id, isActive: true });
    if (!incident) {
        const error = new Error("Incident not found");
        error.statusCode = 404;
        throw error;
    }

    // Enforce status state machine
    if (incident.status !== "Acknowledged") {
        const error = new Error("Incidents must be in Acknowledged state to start investigation");
        error.statusCode = 400;
        throw error;
    }

    // Check permissions
    verifyTransitionAccess(incident, user);

    incident.status = "Investigating";
    const savedIncident = await incident.save();

    await timelineService.createEvent({
        incidentId: id,
        action: "Investigation Started",
        performedBy: user._id,
        oldValue: "Acknowledged",
        newValue: "Investigating"
    });

    await escalationService.cancelEscalation(id);

    const populated = await getIncidentById(savedIncident._id);

    // Notify transitions
    await notificationService.notifyIncidentStatusChange(
        populated,
        "Investigating",
        "Acknowledged",
        user
    );

    return populated;
};

/**
 * Resolve incident: sets status = Resolved
 * @param {string} id - Incident ID
 * @param {Object} resolveData - rootCause and resolutionNotes
 * @param {Object} user - User acknowledging incident
 * @returns {Promise<Object>} Updated incident document
 */
const resolveIncident = async (id, resolveData, user) => {
    const { rootCause, resolutionNotes } = resolveData;

    const incident = await Incident.findOne({ _id: id, isActive: true });
    if (!incident) {
        const error = new Error("Incident not found");
        error.statusCode = 404;
        throw error;
    }

    // Enforce status state machine
    if (incident.status !== "Investigating") {
        const error = new Error("Incidents must be under investigation to be resolved");
        error.statusCode = 400;
        throw error;
    }

    // Check permissions
    verifyTransitionAccess(incident, user);

    incident.status = "Resolved";
    incident.resolvedAt = new Date();
    incident.rootCause = rootCause;
    incident.resolutionNotes = resolutionNotes;
    
    const savedIncident = await incident.save();

    await timelineService.createEvent({
        incidentId: id,
        action: "Resolved",
        performedBy: user._id,
        oldValue: "Investigating",
        newValue: "Resolved"
    });

    await escalationService.cancelEscalation(id);

    const populated = await getIncidentById(savedIncident._id);

    // Notify transitions
    await notificationService.notifyIncidentStatusChange(
        populated,
        "Resolved",
        "Investigating",
        user
    );

    // Broadcast live dashboard update
    try {
        const { getIO } = require("../sockets");
        const io = getIO();
        if (io) {
            io.emit("dashboard:update", {
                event: "INCIDENT_RESOLVED",
                incidentId: populated._id,
                timestamp: new Date()
            });
        }
    } catch (err) {
        console.error("Dashboard socket broadcast failed:", err.message);
    }

    return populated;
};

/**
 * Close incident: sets status = Closed (Admin or Manager only)
 * @param {string} id - Incident ID
 * @param {Object} user - User acknowledging incident
 * @returns {Promise<Object>} Updated incident document
 */
const closeIncident = async (id, user) => {
    const incident = await Incident.findOne({ _id: id, isActive: true });
    if (!incident) {
        const error = new Error("Incident not found");
        error.statusCode = 404;
        throw error;
    }

    // Enforce status state machine
    if (incident.status !== "Resolved") {
        const error = new Error("Only Resolved incidents can be closed");
        error.statusCode = 400;
        throw error;
    }

    // Check permissions: Admin or Manager only
    verifyTransitionAccess(incident, user, true);

    incident.status = "Closed";
    incident.closedAt = new Date();
    const savedIncident = await incident.save();

    await timelineService.createEvent({
        incidentId: id,
        action: "Closed",
        performedBy: user._id,
        oldValue: "Resolved",
        newValue: "Closed"
    });

    await escalationService.cancelEscalation(id);

    const populated = await getIncidentById(savedIncident._id);

    // Notify transitions
    await notificationService.notifyIncidentStatusChange(
        populated,
        "Closed",
        "Resolved",
        user
    );

    // Broadcast live dashboard update
    try {
        const { getIO } = require("../sockets");
        const io = getIO();
        if (io) {
            io.emit("dashboard:update", {
                event: "INCIDENT_CLOSED",
                incidentId: populated._id,
                timestamp: new Date()
            });
        }
    } catch (err) {
        console.error("Dashboard socket broadcast failed:", err.message);
    }

    return populated;
};

/**
 * Calculate dashboard stats
 * @returns {Promise<Object>} Stats details
 */
const getStats = async () => {
    const totalIncidents = await Incident.countDocuments({ isActive: true });
    const openIncidents = await Incident.countDocuments({
        isActive: true,
        status: { $in: ["Triggered", "Acknowledged", "Investigating"] }
    });
    const resolvedIncidents = await Incident.countDocuments({
        isActive: true,
        status: "Resolved"
    });
    const criticalIncidents = await Incident.countDocuments({
        isActive: true,
        severity: "P1"
    });

    // Aggregate severity counts
    const severityCounts = await Incident.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: "$severity", count: { $sum: 1 } } }
    ]);
    const incidentsBySeverity = { P1: 0, P2: 0, P3: 0, P4: 0 };
    severityCounts.forEach(item => {
        if (incidentsBySeverity[item._id] !== undefined) {
            incidentsBySeverity[item._id] = item.count;
        }
    });

    // Aggregate status counts
    const statusCounts = await Incident.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: "$status", count: { $sum: 1 } } }
    ]);
    const incidentsByStatus = { Triggered: 0, Acknowledged: 0, Investigating: 0, Resolved: 0, Closed: 0 };
    statusCounts.forEach(item => {
        if (incidentsByStatus[item._id] !== undefined) {
            incidentsByStatus[item._id] = item.count;
        }
    });

    return {
        totalIncidents,
        openIncidents,
        resolvedIncidents,
        criticalIncidents,
        incidentsBySeverity,
        incidentsByStatus
    };
};

module.exports = {
    createIncident,
    getIncidents,
    getIncidentById,
    updateIncident,
    deleteIncident,
    assignIncident,
    acknowledgeIncident,
    investigateIncident,
    resolveIncident,
    closeIncident,
    getStats
};
