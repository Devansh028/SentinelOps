const slaService = require("../services/slaService");

/**
 * Create a new SLA policy
 * POST /api/v1/slas
 */
const createPolicy = async (req, res, next) => {
    try {
        const policy = await slaService.createPolicy(req.body, req.user._id);
        return res.status(201).json({
            success: true,
            message: "SLA Policy created successfully",
            data: { policy }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get all SLA policies
 * GET /api/v1/slas
 */
const getPolicies = async (req, res, next) => {
    try {
        const policies = await slaService.getPolicies(req.query);
        return res.status(200).json({
            success: true,
            message: "SLA Policies retrieved successfully",
            data: { policies }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get SLA Policy by ID
 * GET /api/v1/slas/:id
 */
const getPolicy = async (req, res, next) => {
    try {
        const policy = await slaService.getPolicyById(req.params.id);
        return res.status(200).json({
            success: true,
            message: "SLA Policy retrieved successfully",
            data: { policy }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update an SLA Policy
 * PUT /api/v1/slas/:id
 */
const updatePolicy = async (req, res, next) => {
    try {
        const policy = await slaService.updatePolicy(req.params.id, req.body);
        return res.status(200).json({
            success: true,
            message: "SLA Policy updated successfully",
            data: { policy }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Delete (deactivate) an SLA Policy
 * DELETE /api/v1/slas/:id
 */
const deletePolicy = async (req, res, next) => {
    try {
        const policy = await slaService.deletePolicy(req.params.id);
        return res.status(200).json({
            success: true,
            message: "SLA Policy deactivated successfully",
            data: { policy }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get all SLA Trackings
 * GET /api/v1/slas/tracking
 */
const getTrackings = async (req, res, next) => {
    try {
        const trackings = await slaService.getTrackings(req.query);
        return res.status(200).json({
            success: true,
            message: "SLA Tracking records retrieved successfully",
            data: { trackings }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get SLA Tracking by Incident ID
 * GET /api/v1/slas/tracking/:incidentId
 */
const getTrackingByIncident = async (req, res, next) => {
    try {
        const tracking = await slaService.getTrackingByIncidentId(req.params.incidentId);
        return res.status(200).json({
            success: true,
            message: "SLA Tracking record for incident retrieved successfully",
            data: { tracking }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get SLA compliance stats
 * GET /api/v1/slas/stats
 */
const getSLAStats = async (req, res, next) => {
    try {
        const stats = await slaService.getSLAStats();
        return res.status(200).json({
            success: true,
            message: "SLA compliance statistics retrieved successfully",
            data: stats
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get SLA Dashboard metrics
 * GET /api/v1/slas/dashboard
 */
const getSLADashboard = async (req, res, next) => {
    try {
        const metrics = await slaService.getSLADashboardMetrics();
        return res.status(200).json({
            success: true,
            message: "SLA dashboard metrics retrieved successfully",
            data: metrics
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
    getTrackings,
    getTrackingByIncident,
    getSLAStats,
    getSLADashboard
};
