const incidentService = require("../services/incidentService");

/**
 * Create a new incident
 * POST /api/v1/incidents
 */
const createIncident = async (req, res, next) => {
    try {
        const incident = await incidentService.createIncident(req.body, req.user._id);
        return res.status(201).json({
            success: true,
            message: "Incident created successfully",
            data: { incident }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get all incidents
 * GET /api/v1/incidents
 */
const getIncidents = async (req, res, next) => {
    try {
        const result = await incidentService.getIncidents(req.query);
        return res.status(200).json({
            success: true,
            message: "Incidents retrieved successfully",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get incident statistics
 * GET /api/v1/incidents/stats
 */
const getStats = async (req, res, next) => {
    try {
        const stats = await incidentService.getStats();
        return res.status(200).json({
            success: true,
            message: "Incident statistics retrieved successfully",
            data: stats
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get single incident detail by ID (with timeline events)
 * GET /api/v1/incidents/:id
 */
const getIncident = async (req, res, next) => {
    try {
        const incident = await incidentService.getIncidentById(req.params.id);
        return res.status(200).json({
            success: true,
            message: "Incident details retrieved successfully",
            data: { incident }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * General update of incident attributes
 * PUT /api/v1/incidents/:id
 */
const updateIncident = async (req, res, next) => {
    try {
        const incident = await incidentService.updateIncident(req.params.id, req.body, req.user);
        return res.status(200).json({
            success: true,
            message: "Incident updated successfully",
            data: { incident }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Soft delete an incident
 * DELETE /api/v1/incidents/:id
 */
const deleteIncident = async (req, res, next) => {
    try {
        const incident = await incidentService.deleteIncident(req.params.id);
        return res.status(200).json({
            success: true,
            message: "Incident deactivated successfully",
            data: { incident }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Assign a user to the incident
 * PUT /api/v1/incidents/:id/assign
 */
const assignIncident = async (req, res, next) => {
    try {
        const incident = await incidentService.assignIncident(
            req.params.id,
            req.body.assignedTo,
            req.user
        );
        return res.status(200).json({
            success: true,
            message: "Incident assigned successfully",
            data: { incident }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Acknowledge incident: sets status = Acknowledged
 * PUT /api/v1/incidents/:id/acknowledge
 */
const acknowledgeIncident = async (req, res, next) => {
    try {
        const incident = await incidentService.acknowledgeIncident(req.params.id, req.user);
        return res.status(200).json({
            success: true,
            message: "Incident acknowledged successfully",
            data: { incident }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Start incident investigation: sets status = Investigating
 * PUT /api/v1/incidents/:id/investigate
 */
const investigateIncident = async (req, res, next) => {
    try {
        const incident = await incidentService.investigateIncident(req.params.id, req.user);
        return res.status(200).json({
            success: true,
            message: "Incident investigation started successfully",
            data: { incident }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Resolve incident: sets status = Resolved
 * PUT /api/v1/incidents/:id/resolve
 */
const resolveIncident = async (req, res, next) => {
    try {
        const incident = await incidentService.resolveIncident(req.params.id, req.body, req.user);
        return res.status(200).json({
            success: true,
            message: "Incident resolved successfully",
            data: { incident }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Close incident: sets status = Closed
 * PUT /api/v1/incidents/:id/close
 */
const closeIncident = async (req, res, next) => {
    try {
        const incident = await incidentService.closeIncident(req.params.id, req.user);
        return res.status(200).json({
            success: true,
            message: "Incident closed successfully",
            data: { incident }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createIncident,
    getIncidents,
    getStats,
    getIncident,
    updateIncident,
    deleteIncident,
    assignIncident,
    acknowledgeIncident,
    investigateIncident,
    resolveIncident,
    closeIncident
};
