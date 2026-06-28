const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const {
    getDashboard,
    getTeams,
    getTrends,
    getEscalations,
    getUsers
} = require("../controllers/analyticsController");
const {
    validateAnalyticsQuery,
    validateTrendsQuery
} = require("../validators/analyticsValidator");

const router = express.Router();

// Apply JWT authentication and RBAC limits globally (Admin/Manager only)
router.use(protect);
router.use(authorize("Admin", "Manager"));

// Analytics dashboard metrics
router.get("/dashboard", validateAnalyticsQuery, getDashboard);

// Team metrics
router.get("/teams", validateAnalyticsQuery, getTeams);

// Volumetric incident trends
router.get("/trends", validateTrendsQuery, getTrends);

// Escalation engine statistics
router.get("/escalations", validateAnalyticsQuery, getEscalations);

// User performance metrics
router.get("/users", validateAnalyticsQuery, getUsers);

module.exports = router;
