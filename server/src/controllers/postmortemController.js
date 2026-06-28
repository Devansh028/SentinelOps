const postmortemService = require("../services/postmortemService");

/**
 * Create a new postmortem report
 * POST /api/v1/postmortems
 */
const createPostmortem = async (req, res, next) => {
    try {
        const postmortem = await postmortemService.createPostmortem(req.body, req.user._id);
        return res.status(201).json({
            success: true,
            message: "Postmortem report created successfully",
            data: { postmortem }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * List postmortem reports with filters and pagination
 * GET /api/v1/postmortems
 */
const getPostmortems = async (req, res, next) => {
    try {
        const result = await postmortemService.getPostmortems(req.query);
        return res.status(200).json({
            success: true,
            message: "Postmortem reports retrieved successfully",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get detailed postmortem report by ID
 * GET /api/v1/postmortems/:id
 */
const getPostmortem = async (req, res, next) => {
    try {
        const postmortem = await postmortemService.getPostmortemById(req.params.id);
        return res.status(200).json({
            success: true,
            message: "Postmortem details retrieved successfully",
            data: { postmortem }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update a draft/review postmortem
 * PUT /api/v1/postmortems/:id
 */
const updatePostmortem = async (req, res, next) => {
    try {
        const postmortem = await postmortemService.updatePostmortem(req.params.id, req.body, req.user);
        return res.status(200).json({
            success: true,
            message: "Postmortem draft updated successfully",
            data: { postmortem }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Soft delete a postmortem report
 * DELETE /api/v1/postmortems/:id
 */
const deletePostmortem = async (req, res, next) => {
    try {
        const postmortem = await postmortemService.deletePostmortem(req.params.id, req.user);
        return res.status(200).json({
            success: true,
            message: "Postmortem report deleted successfully",
            data: { postmortem }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Submit postmortem for review
 * PUT /api/v1/postmortems/:id/submit
 */
const submitPostmortem = async (req, res, next) => {
    try {
        const postmortem = await postmortemService.submitPostmortem(req.params.id, req.user);
        return res.status(200).json({
            success: true,
            message: "Postmortem report submitted for review successfully",
            data: { postmortem }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Approve postmortem report review
 * PUT /api/v1/postmortems/:id/approve
 */
const approvePostmortem = async (req, res, next) => {
    try {
        const postmortem = await postmortemService.approvePostmortem(req.params.id, req.user);
        return res.status(200).json({
            success: true,
            message: "Postmortem report approved successfully",
            data: { postmortem }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Publish postmortem report
 * PUT /api/v1/postmortems/:id/publish
 */
const publishPostmortem = async (req, res, next) => {
    try {
        const postmortem = await postmortemService.publishPostmortem(req.params.id, req.user);
        return res.status(200).json({
            success: true,
            message: "Postmortem report published successfully",
            data: { postmortem }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Archive postmortem report
 * PUT /api/v1/postmortems/:id/archive
 */
const archivePostmortem = async (req, res, next) => {
    try {
        const postmortem = await postmortemService.archivePostmortem(req.params.id, req.user);
        return res.status(200).json({
            success: true,
            message: "Postmortem report archived successfully",
            data: { postmortem }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Add contributor to postmortem
 * POST /api/v1/postmortems/:id/contributors
 */
const addContributor = async (req, res, next) => {
    try {
        const postmortem = await postmortemService.addContributor(req.params.id, req.body.userId, req.user);
        return res.status(200).json({
            success: true,
            message: "Contributor added successfully",
            data: { postmortem }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Remove contributor from postmortem
 * DELETE /api/v1/postmortems/:id/contributors/:userId
 */
const removeContributor = async (req, res, next) => {
    try {
        const postmortem = await postmortemService.removeContributor(req.params.id, req.params.userId, req.user);
        return res.status(200).json({
            success: true,
            message: "Contributor removed successfully",
            data: { postmortem }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Add action item to postmortem
 * POST /api/v1/postmortems/:id/action-items
 */
const addActionItem = async (req, res, next) => {
    try {
        const postmortem = await postmortemService.addActionItem(req.params.id, req.body, req.user);
        return res.status(201).json({
            success: true,
            message: "Action item added successfully",
            data: { postmortem }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update an action item on postmortem
 * PUT /api/v1/postmortems/:id/action-items/:actionItemId
 */
const updateActionItem = async (req, res, next) => {
    try {
        const postmortem = await postmortemService.updateActionItem(
            req.params.id,
            req.params.actionItemId,
            req.body,
            req.user
        );
        return res.status(200).json({
            success: true,
            message: "Action item updated successfully",
            data: { postmortem }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Remove action item from postmortem
 * DELETE /api/v1/postmortems/:id/action-items/:actionItemId
 */
const deleteActionItem = async (req, res, next) => {
    try {
        const postmortem = await postmortemService.deleteActionItem(
            req.params.id,
            req.params.actionItemId,
            req.user
        );
        return res.status(200).json({
            success: true,
            message: "Action item deleted successfully",
            data: { postmortem }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Retrieve postmortem stats
 * GET /api/v1/postmortems/stats
 */
const getStats = async (req, res, next) => {
    try {
        const stats = await postmortemService.getPostmortemStats();
        return res.status(200).json({
            success: true,
            message: "Postmortem statistics retrieved successfully",
            data: stats
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createPostmortem,
    getPostmortems,
    getPostmortem,
    updatePostmortem,
    deletePostmortem,
    submitPostmortem,
    approvePostmortem,
    publishPostmortem,
    archivePostmortem,
    addContributor,
    removeContributor,
    addActionItem,
    updateActionItem,
    deleteActionItem,
    getStats
};
