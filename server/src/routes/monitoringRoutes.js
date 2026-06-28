const express = require("express");
const {
    receiveWebhook,
    createSource,
    getSources,
    getSource,
    updateSource,
    deleteSource,
    getAlerts,
    getAlert,
    getStats
} = require("../controllers/monitoringController");
const alertRuleRoutes = require("./alertRuleRoutes");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const { webhookRateLimiter } = require("../middleware/rateLimiter");
const {
    createSourceRules,
    updateSourceRules,
    createRuleRules,
    updateRuleRules,
    idParamRules,
    providerParamRules
} = require("../validators/monitoringValidator");

const router = express.Router();

// 1. PUBLIC Webhook Endpoint (Rate-limited, bypasses JWT verification)
router.post(
    "/webhooks/:provider",
    webhookRateLimiter(60, 60000), // Max 60 requests per minute
    providerParamRules,
    receiveWebhook
);

// Apply JWT authentication protection globally for all subsequent administration routes
router.use(protect);

// 2. Monitoring Statistics (Admin/Manager only)
router.get("/stats", authorize("Admin", "Manager"), getStats);

// 3. Incoming Alert Logs
router.get("/alerts", getAlerts);
router.get("/alerts/:id", idParamRules, getAlert);

// 4. Monitoring Source CRUD Routes
router.post("/sources", authorize("Admin", "Manager"), createSourceRules, createSource);
router.get("/sources", getSources);
router.get("/sources/:id", idParamRules, getSource);
router.put("/sources/:id", authorize("Admin", "Manager"), updateSourceRules, updateSource);
router.delete("/sources/:id", authorize("Admin", "Manager"), idParamRules, deleteSource);

// 5. Alert Rules CRUD Routes
router.use("/rules", alertRuleRoutes);

module.exports = router;
