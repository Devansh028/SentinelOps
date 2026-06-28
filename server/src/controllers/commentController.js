const commentService = require("../services/commentService");

/**
 * Add a comment to an incident
 * POST /api/v1/incidents/:id/comments
 */
const addComment = async (req, res, next) => {
    try {
        const comment = await commentService.addComment(
            req.params.id,
            req.user._id,
            req.body.comment
        );

        return res.status(201).json({
            success: true,
            message: "Comment added successfully",
            data: { comment }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get comments for an incident
 * GET /api/v1/incidents/:id/comments
 */
const getComments = async (req, res, next) => {
    try {
        const comments = await commentService.getComments(req.params.id);

        return res.status(200).json({
            success: true,
            message: "Comments retrieved successfully",
            data: { comments }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update a comment
 * PUT /api/v1/incidents/:id/comments/:commentId
 */
const updateComment = async (req, res, next) => {
    try {
        const comment = await commentService.updateComment(
            req.params.id,
            req.params.commentId,
            req.user._id,
            req.body.comment,
            req.user.role
        );

        return res.status(200).json({
            success: true,
            message: "Comment updated successfully",
            data: { comment }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Delete a comment
 * DELETE /api/v1/incidents/:id/comments/:commentId
 */
const deleteComment = async (req, res, next) => {
    try {
        await commentService.deleteComment(
            req.params.id,
            req.params.commentId,
            req.user._id,
            req.user.role
        );

        return res.status(200).json({
            success: true,
            message: "Comment deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    addComment,
    getComments,
    updateComment,
    deleteComment
};
