const express = require("express");
const {
    createPolicy,
    getPolicies,
    getPolicy,
    updatePolicy,
    deletePolicy,
    getTrackings,
    getTrackingByIncident,
    getSLAStats,
    getSLADashboard
} = require("../controllers/slaController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const {
    createPolicyRules,
    updatePolicyRules,
    policyIdParamRules,
    incidentIdParamRules
} = require("../validators/slaValidator");

const router = express.Router();

// Apply JWT authentication protection globally to SLA routes
router.use(protect);

// 1. SLA Statistics & Dashboard (accessible to Admin/Manager only)
router.get("/stats", authorize("Admin", "Manager"), getSLAStats);
router.get("/dashboard", authorize("Admin", "Manager"), getSLADashboard);

// 2. SLA Tracking Routes
router.get("/tracking", getTrackings);
router.get("/tracking/:incidentId", incidentIdParamRules, getTrackingByIncident);

// 3. SLA Policy CRUD Routes
router.post("/", authorize("Admin", "Manager"), createPolicyRules, createPolicy);
router.get("/", getPolicies);
router.get("/:id", policyIdParamRules, getPolicy);
router.put("/:id", authorize("Admin", "Manager"), updatePolicyRules, updatePolicy);
router.delete("/:id", authorize("Admin", "Manager"), policyIdParamRules, deletePolicy);

module.exports = router;
