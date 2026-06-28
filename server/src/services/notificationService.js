const Notification = require("../models/Notification");
const Team = require("../models/Team");
const User = require("../models/User");
const { getIO } = require("../sockets");

// Import BullMQ Queues
const notificationQueue = require("../queues/notificationQueue");
const emailQueue = require("../queues/emailQueue");
const escalationQueue = require("../queues/escalationQueue");
const incidentQueue = require("../queues/incidentQueue");

/**
 * Save notification to database
 * @param {Object} data - Notification details
 * @returns {Promise<Object>} Created notification document
 */
const createNotification = async (data) => {
    return await Notification.create(data);
};

/**
 * Send notification: Save to DB and emit real-time event to socket
 * @param {Object} data - Notification details
 * @returns {Promise<Object>} Created notification document
 */
const sendNotification = async (data) => {
    const notification = await createNotification(data);
    const io = getIO();

    if (io) {
        // Push notification:new to user-specific room
        io.to(`user:${data.recipient.toString()}`).emit("notification:new", notification);
    }

    return notification;
};

/**
 * Get current user's notifications (paginated, sorted, optionally filtered)
 * @param {string} userId - Recipient user ID
 * @param {Object} query - Query parameters (?page, ?limit, ?isRead)
 * @returns {Promise<Object>} Notifications list and pagination metadata
 */
const getUserNotifications = async (userId, query) => {
    let { page = 1, limit = 10, isRead } = query;

    page = parseInt(page, 10);
    limit = parseInt(limit, 10);
    if (isNaN(page) || page <= 0) page = 1;
    if (isNaN(limit) || limit <= 0) limit = 10;

    const filter = { recipient: userId };

    if (isRead !== undefined) {
        filter.isRead = isRead === "true";
    }

    const total = await Notification.countDocuments(filter);
    const pages = Math.ceil(total / limit) || 1;
    const skip = (page - 1) * limit;

    const notifications = await Notification.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

    return {
        notifications,
        pagination: {
            total,
            page,
            limit,
            pages
        }
    };
};

/**
 * Fetch unread notifications count for a user
 * @param {string} userId - User ID
 * @returns {Promise<number>} Unread count
 */
const getUnreadCount = async (userId) => {
    const unreadCount = await Notification.countDocuments({
        recipient: userId,
        isRead: false
    });
    return { unreadCount };
};

/**
 * Mark a notification as read
 * @param {string} notificationId - Notification ID
 * @param {string} userId - Recipient user ID
 * @returns {Promise<Object>} Updated notification document
 */
const markAsRead = async (notificationId, userId) => {
    const notification = await Notification.findOne({
        _id: notificationId,
        recipient: userId
    });

    if (!notification) {
        const error = new Error("Notification not found");
        error.statusCode = 404;
        throw error;
    }

    notification.isRead = true;
    return await notification.save();
};

/**
 * Mark all notifications as read for a user
 * @param {string} userId - Recipient user ID
 * @returns {Promise<Object>} Update metrics
 */
const markAllAsRead = async (userId) => {
    return await Notification.updateMany(
        { recipient: userId, isRead: false },
        { isRead: true }
    );
};

/**
 * Delete a notification
 * @param {string} notificationId - Notification ID
 * @param {string} userId - Recipient user ID
 * @returns {Promise<Object>} Deleted notification
 */
const deleteNotification = async (notificationId, userId) => {
    const notification = await Notification.findOneAndDelete({
        _id: notificationId,
        recipient: userId
    });

    if (!notification) {
        const error = new Error("Notification not found");
        error.statusCode = 404;
        throw error;
    }

    return notification;
};

// ==========================================
// Event Broadcasting and Notification System
// ==========================================

/**
 * Safely extract ObjectId string from raw or populated Mongoose fields
 */
const getObjectIdString = (field) => {
    if (!field) return null;
    return field._id ? field._id.toString() : field.toString();
};

/**
 * Notify when a new incident is created
 * - Enqueues background notification jobs for team members (and Admins/Managers if P1)
 * - Enqueues delayed escalation check (5 minutes delay)
 * @param {Object} incident - Populated incident document
 */
const notifyIncidentCreated = async (incident) => {
    const io = getIO();
    const incidentId = getObjectIdString(incident);
    const teamId = getObjectIdString(incident.team);
    const creatorId = getObjectIdString(incident.createdBy);

    // 1. Emit live Socket.IO update (Immediate, lightweight broadcast)
    if (io) {
        if (teamId) {
            io.to(`team:${teamId}`).emit("incident:created", incident);
        }
        if (incident.severity === "P1") {
            io.to("role:Admin").to("role:Manager").emit("incident:created", incident);
        }
    }

    // 2. Schedule escalation via Escalation Engine
    const escalationService = require("./escalationService");
    await escalationService.scheduleEscalation(incidentId, 1);

    // 3. Compile recipient list for background notification jobs
    const recipients = new Set();

    // Notify team members
    if (teamId) {
        const team = await Team.findById(teamId);
        if (team && team.members) {
            team.members.forEach(memberId => {
                const idStr = getObjectIdString(memberId);
                if (idStr !== creatorId) {
                    recipients.add(idStr);
                }
            });
        }
    }

    // If P1 (Critical), also notify all Admin and Manager roles
    if (incident.severity === "P1") {
        const adminAndManagers = await User.find({
            role: { $in: ["Admin", "Manager"] },
            isActive: true
        });
        adminAndManagers.forEach(user => {
            const idStr = getObjectIdString(user);
            if (idStr !== creatorId) {
                recipients.add(idStr);
            }
        });
    }

    // Enqueue notification creation jobs
    for (const recipientId of recipients) {
        await notificationQueue.add("incident-created-notification", {
            recipient: recipientId,
            title: `New Incident: ${incident.title}`,
            message: `Incident ${incident.title} (${incident.severity}) has been triggered.`,
            type: "INCIDENT_CREATED",
            referenceId: incidentId,
            referenceType: "Incident"
        });
    }
};

/**
 * Notify when an incident is assigned
 * - Enqueues background notification and email jobs for the assignee
 * @param {Object} incident - Incident document
 */
const notifyIncidentAssigned = async (incident) => {
    const io = getIO();
    const incidentId = getObjectIdString(incident);
    const teamId = getObjectIdString(incident.team);
    const assigneeId = getObjectIdString(incident.assignedTo);

    if (io && teamId) {
        io.to(`team:${teamId}`).emit("incident:assigned", incident);
    }

    if (assigneeId) {
        // Enqueue targeted notification job
        await notificationQueue.add("incident-assigned-notification", {
            recipient: assigneeId,
            title: "Incident Assigned to You",
            message: `Incident "${incident.title}" (${incident.severity}) has been assigned to you.`,
            type: "INCIDENT_ASSIGNED",
            referenceId: incidentId,
            referenceType: "Incident"
        });

        // Enqueue background email sending job
        await emailQueue.add("incident-assigned-email", {
            userId: assigneeId,
            email: incident.assignedTo.email,
            subject: `Incident Assigned: ${incident.title}`,
            body: `Incident "${incident.title}" has been assigned to you.`
        });
    }
};

/**
 * Notify when an incident status changes
 * - Broadcasts specific state to team
 * - Enqueues background notification jobs for creator/assignee/team
 * - Enqueues analytical calculations on resolution
 * @param {Object} incident - Incident document
 * @param {string} status - New status
 * @param {string} oldStatus - Previous status
 * @param {Object} performingUser - User executing transition
 */
const notifyIncidentStatusChange = async (incident, status, oldStatus, performingUser) => {
    const io = getIO();
    const incidentId = getObjectIdString(incident);
    const teamId = getObjectIdString(incident.team);
    const creatorId = getObjectIdString(incident.createdBy);
    const assigneeId = getObjectIdString(incident.assignedTo);
    const performerId = getObjectIdString(performingUser);

    // Map status values to event names and notification types
    let eventName = "incident:updated";
    let type = "INCIDENT_UPDATED";
    let title = "Incident Updated";
    let message = `Incident "${incident.title}" has been updated.`;

    if (status === "Acknowledged") {
        eventName = "incident:acknowledged";
        type = "INCIDENT_ACKNOWLEDGED";
        title = "Incident Acknowledged";
        message = `Incident "${incident.title}" has been acknowledged by ${performingUser.name}.`;
    } else if (status === "Investigating") {
        eventName = "incident:updated";
        type = "INCIDENT_UPDATED";
        title = "Incident Under Investigation";
        message = `Investigation started for incident "${incident.title}" by ${performingUser.name}.`;
    } else if (status === "Resolved") {
        eventName = "incident:resolved";
        type = "INCIDENT_RESOLVED";
        title = "Incident Resolved";
        message = `Incident "${incident.title}" has been resolved by ${performingUser.name}.`;
    } else if (status === "Closed") {
        eventName = "incident:closed";
        type = "INCIDENT_CLOSED";
        title = "Incident Closed";
        message = `Incident "${incident.title}" has been closed.`;
    }

    // Broadcast socket event to team
    if (io && teamId) {
        io.to(`team:${teamId}`).emit(eventName, incident);
    }

    const recipients = new Set();
    
    // Add assignee and creator if they are not the performer
    if (assigneeId && assigneeId !== performerId) recipients.add(assigneeId);
    if (creatorId && creatorId !== performerId) recipients.add(creatorId);

    // If resolved or closed, notify all team members
    if (["Resolved", "Closed"].includes(status) && teamId) {
        const team = await Team.findById(teamId);
        if (team && team.members) {
            team.members.forEach(memberId => {
                const idStr = getObjectIdString(memberId);
                if (idStr !== performerId) {
                    recipients.add(idStr);
                }
            });
        }
    }

    // Enqueue notification jobs
    for (const recipientId of recipients) {
        await notificationQueue.add("incident-status-notification", {
            recipient: recipientId,
            title,
            message,
            type,
            referenceId: incidentId,
            referenceType: "Incident"
        });
    }

    // Enqueue background analytics job when resolved
    if (status === "Resolved") {
        await incidentQueue.add("calculate-resolution-analytics", {
            incidentId,
            action: "Calculate Resolution Metrics"
        });
    }
};

/**
 * Notify when a new comment is added to an incident
 * - Enqueues background notification job to creator and assignee
 * @param {Object} incident - Incident document
 * @param {Object} comment - The populated comment document
 */
const notifyCommentAdded = async (incident, comment) => {
    const io = getIO();
    const incidentId = getObjectIdString(incident);
    const teamId = getObjectIdString(incident.team);
    const assigneeId = getObjectIdString(incident.assignedTo);
    const creatorId = getObjectIdString(incident.createdBy);
    const commenterId = getObjectIdString(comment.user);

    // Broadcast comment:added to team room
    if (io && teamId) {
        io.to(`team:${teamId}`).emit("comment:added", { incidentId, comment });
    }

    const recipients = new Set();
    if (assigneeId && assigneeId !== commenterId) recipients.add(assigneeId);
    if (creatorId && creatorId !== commenterId) recipients.add(creatorId);

    // Enqueue comment notification jobs
    for (const recipientId of recipients) {
        await notificationQueue.add("comment-added-notification", {
            recipient: recipientId,
            title: `New Comment on: ${incident.title}`,
            message: `${comment.user.name} commented: "${comment.comment.substring(0, 40)}${comment.comment.length > 40 ? "..." : ""}"`,
            type: "COMMENT_ADDED",
            referenceId: incidentId,
            referenceType: "Incident"
        });
    }
};

module.exports = {
    createNotification,
    sendNotification,
    getUserNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    notifyIncidentCreated,
    notifyIncidentAssigned,
    notifyIncidentStatusChange,
    notifyCommentAdded
};
