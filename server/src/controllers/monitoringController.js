const monitoringService = require("../services/monitoringService");

/**
 * Handle incoming webhook alerts from Prometheus, Grafana, and Custom sources
 * POST /api/v1/integrations/webhooks/:provider
 */
const receiveWebhook = async (req, res, next) => {
    try {
        const { provider } = req.params;
        // Retrieve secret token from headers or query params
        const secret = req.headers["x-webhook-secret"] || req.query.secret || (req.headers["authorization"] ? req.headers["authorization"].replace("Bearer ", "") : null);

        if (!secret) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized: Webhook secret is required"
            });
        }

        const results = await monitoringService.receiveWebhook(provider, req.body, secret);

        return res.status(200).json({
            success: true,
            message: "Webhook processed successfully",
            data: results
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Create a new monitoring source
 * POST /api/v1/integrations/sources
 */
const createSource = async (req, res, next) => {
    try {
        const source = await monitoringService.createSource(req.body, req.user._id);
        return res.status(201).json({
            success: true,
            message: "Monitoring source created successfully",
            data: { source }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Retrieve all monitoring sources
 * GET /api/v1/integrations/sources
 */
const getSources = async (req, res, next) => {
    try {
        const sources = await monitoringService.getSources(req.query);
        return res.status(200).json({
            success: true,
            message: "Monitoring sources retrieved successfully",
            data: { sources }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get monitoring source by ID
 * GET /api/v1/integrations/sources/:id
 */
const getSource = async (req, res, next) => {
    try {
        const source = await monitoringService.getSourceById(req.params.id);
        return res.status(200).json({
            success: true,
            message: "Monitoring source details retrieved successfully",
            data: { source }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update monitoring source details
 * PUT /api/v1/integrations/sources/:id
 */
const updateSource = async (req, res, next) => {
    try {
        const source = await monitoringService.updateSource(req.params.id, req.body);
        return res.status(200).json({
            success: true,
            message: "Monitoring source updated successfully",
            data: { source }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Soft delete monitoring source (setting isActive: false)
 * DELETE /api/v1/integrations/sources/:id
 */
const deleteSource = async (req, res, next) => {
    try {
        const source = await monitoringService.deleteSource(req.params.id);
        return res.status(200).json({
            success: true,
            message: "Monitoring source deactivated successfully",
            data: { source }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get incoming alert logs
 * GET /api/v1/integrations/alerts
 */
const getAlerts = async (req, res, next) => {
    try {
        const alerts = await monitoringService.getAlerts(req.query);
        return res.status(200).json({
            success: true,
            message: "Alert logs retrieved successfully",
            data: { alerts }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get alert details by ID
 * GET /api/v1/integrations/alerts/:id
 */
const getAlert = async (req, res, next) => {
    try {
        const alert = await monitoringService.getAlertById(req.params.id);
        return res.status(200).json({
            success: true,
            message: "Alert details retrieved successfully",
            data: { alert }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get integration and webhook statistics
 * GET /api/v1/integrations/stats
 */
const getStats = async (req, res, next) => {
    try {
        const stats = await monitoringService.getMonitoringStats();
        return res.status(200).json({
            success: true,
            message: "Monitoring statistics retrieved successfully",
            data: stats
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    receiveWebhook,
    createSource,
    getSources,
    getSource,
    updateSource,
    deleteSource,
    getAlerts,
    getAlert,
    getStats
};
