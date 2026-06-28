const analyticsService = require("../services/analyticsService");

/**
 * Get executive dashboard analytics data
 * GET /api/v1/analytics/dashboard
 */
const getDashboard = async (req, res, next) => {
    try {
        const data = await analyticsService.getDashboardData(req.query);
        return res.status(200).json({
            success: true,
            message: "Dashboard analytics retrieved successfully",
            data
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get team performance analytics
 * GET /api/v1/analytics/teams
 */
const getTeams = async (req, res, next) => {
    try {
        const data = await analyticsService.getTeamAnalytics(req.query);
        return res.status(200).json({
            success: true,
            message: "Team analytics retrieved successfully",
            data
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get incident volume and resolution trends
 * GET /api/v1/analytics/trends
 */
const getTrends = async (req, res, next) => {
    try {
        const { interval = "monthly" } = req.query;
        const data = await analyticsService.getTrends(interval, req.query);
        return res.status(200).json({
            success: true,
            message: `Incident trends (${interval}) retrieved successfully`,
            data
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get escalation-specific metrics
 * GET /api/v1/analytics/escalations
 */
const getEscalations = async (req, res, next) => {
    try {
        const data = await analyticsService.getEscalationAnalytics(req.query);
        return res.status(200).json({
            success: true,
            message: "Escalation analytics retrieved successfully",
            data
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get user performance and response metrics
 * GET /api/v1/analytics/users
 */
const getUsers = async (req, res, next) => {
    try {
        const data = await analyticsService.getUserPerformance(req.query);
        return res.status(200).json({
            success: true,
            message: "User performance metrics retrieved successfully",
            data
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getDashboard,
    getTeams,
    getTrends,
    getEscalations,
    getUsers
};
