const IncidentComment = require("../models/IncidentComment");
const Incident = require("../models/Incident");
const notificationService = require("./notificationService");
const { getIO } = require("../sockets");

/**
 * Add a comment to an incident
 * @param {string} incidentId - Incident ObjectId
 * @param {string} userId - User ObjectId
 * @param {string} comment - Comment content
 * @returns {Promise<Object>} The created comment document
 */
const addComment = async (incidentId, userId, comment) => {
    const incident = await Incident.findById(incidentId);
    if (!incident) {
        const error = new Error("Incident not found");
        error.statusCode = 404;
        throw error;
    }

    const newComment = await IncidentComment.create({
        incident: incidentId,
        user: userId,
        comment
    });

    const populatedComment = await IncidentComment.findById(newComment._id).populate("user", "-password");

    // Trigger comment notification and broadcast
    await notificationService.notifyCommentAdded(incident, populatedComment);

    return populatedComment;
};

/**
 * Retrieve comments for an incident
 * @param {string} incidentId - Incident ObjectId
 * @returns {Promise<Array>} List of populated comment documents
 */
const getComments = async (incidentId) => {
    const incident = await Incident.findById(incidentId);
    if (!incident) {
        const error = new Error("Incident not found");
        error.statusCode = 404;
        throw error;
    }

    return await IncidentComment.find({ incident: incidentId })
        .populate("user", "-password")
        .sort({ createdAt: 1 });
};

/**
 * Update a comment
 */
const updateComment = async (incidentId, commentId, userId, commentText, role) => {
    const comment = await IncidentComment.findById(commentId);
    if (!comment) {
        const error = new Error("Comment not found");
        error.statusCode = 404;
        throw error;
    }

    if (comment.incident.toString() !== incidentId) {
        const error = new Error("Comment does not belong to this incident");
        error.statusCode = 400;
        throw error;
    }

    if (comment.user.toString() !== userId.toString() && !["Admin", "Manager"].includes(role)) {
        const error = new Error("Forbidden: You cannot edit this comment");
        error.statusCode = 403;
        throw error;
    }

    comment.comment = commentText;
    await comment.save();

    const populated = await IncidentComment.findById(comment._id).populate("user", "-password");

    const incident = await Incident.findById(incidentId);
    if (incident && incident.team) {
        const io = getIO();
        if (io) {
            io.to(`team:${incident.team.toString()}`).emit("comment:updated", { incidentId, comment: populated });
        }
    }

    return populated;
};

/**
 * Delete a comment
 */
const deleteComment = async (incidentId, commentId, userId, role) => {
    const comment = await IncidentComment.findById(commentId);
    if (!comment) {
        const error = new Error("Comment not found");
        error.statusCode = 404;
        throw error;
    }

    if (comment.incident.toString() !== incidentId) {
        const error = new Error("Comment does not belong to this incident");
        error.statusCode = 400;
        throw error;
    }

    if (comment.user.toString() !== userId.toString() && !["Admin", "Manager"].includes(role)) {
        const error = new Error("Forbidden: You cannot delete this comment");
        error.statusCode = 403;
        throw error;
    }

    await IncidentComment.findByIdAndDelete(commentId);

    const incident = await Incident.findById(incidentId);
    if (incident && incident.team) {
        const io = getIO();
        if (io) {
            io.to(`team:${incident.team.toString()}`).emit("comment:deleted", { incidentId, commentId });
        }
    }

    return { commentId };
};

module.exports = {
    addComment,
    getComments,
    updateComment,
    deleteComment
};
