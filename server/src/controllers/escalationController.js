const escalationService = require("../services/escalationService");

/**
 * Create a new escalation policy
 * POST /api/v1/escalation-policies
 */
const createPolicy = async (req, res, next) => {
    try {
        const policy = await escalationService.createPolicy(req.body, req.user);
        return res.status(201).json({
            success: true,
            message: "Escalation policy created successfully",
            data: { policy }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get all escalation policies
 * GET /api/v1/escalation-policies
 */
const getPolicies = async (req, res, next) => {
    try {
        const result = await escalationService.getPolicies(req.query);
        return res.status(200).json({
            success: true,
            message: "Escalation policies retrieved successfully",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get single escalation policy details
 * GET /api/v1/escalation-policies/:id
 */
const getPolicy = async (req, res, next) => {
    try {
        const policy = await escalationService.getPolicyById(req.params.id);
        return res.status(200).json({
            success: true,
            message: "Escalation policy details retrieved successfully",
            data: { policy }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update an escalation policy
 * PUT /api/v1/escalation-policies/:id
 */
const updatePolicy = async (req, res, next) => {
    try {
        const policy = await escalationService.updatePolicy(req.params.id, req.body, req.user);
        return res.status(200).json({
            success: true,
            message: "Escalation policy updated successfully",
            data: { policy }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Soft delete an escalation policy
 * DELETE /api/v1/escalation-policies/:id
 */
const deletePolicy = async (req, res, next) => {
    try {
        const policy = await escalationService.deletePolicy(req.params.id, req.user);
        return res.status(200).json({
            success: true,
            message: "Escalation policy soft-deleted successfully",
            data: { policy }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Fetch escalation audit trail history
 * GET /api/v1/escalations/history
 */
const getHistory = async (req, res, next) => {
    try {
        const result = await escalationService.getEscalationHistory(req.query);
        return res.status(200).json({
            success: true,
            message: "Escalation history retrieved successfully",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Retrieve escalation engine statistics
 * GET /api/v1/escalations/stats
 */
const getStats = async (req, res, next) => {
    try {
        const stats = await escalationService.getEscalationStats();
        return res.status(200).json({
            success: true,
            message: "Escalation statistics retrieved successfully",
            data: stats
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createPolicy,
    getPolicies,
    getPolicy,
    updatePolicy,
    deletePolicy,
    getHistory,
    getStats
};
