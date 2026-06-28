const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const {
    createPolicy,
    getPolicies,
    getPolicy,
    updatePolicy,
    deletePolicy,
    getHistory,
    getStats
} = require("../controllers/escalationController");
const {
    validateId,
    validateCreate,
    validateUpdate
} = require("../validators/escalationValidator");

const router = express.Router();

// Apply JWT authentication protection to escalation endpoints
router.use("/escalation-policies", protect);
router.use("/escalations", protect);

// --- 1. Escalation Policies Routes ---
// Create Policy: Admin and Manager only
router.post("/escalation-policies", authorize("Admin", "Manager"), validateCreate, createPolicy);

// Get Policies (paginated, optionally filtered by team): All Authenticated Users
router.get("/escalation-policies", getPolicies);

// Get Policy Details: All Authenticated Users
router.get("/escalation-policies/:id", validateId, getPolicy);

// Update Policy: Admin and Manager only
router.put("/escalation-policies/:id", authorize("Admin", "Manager"), validateId, validateUpdate, updatePolicy);

// Soft Delete: Admin only
router.delete("/escalation-policies/:id", authorize("Admin"), validateId, deletePolicy);


// --- 2. Escalation History & Stats Routes ---
// History Audit Log: All Authenticated Users
router.get("/escalations/history", getHistory);

// Escalation Stats/Metrics: Admin and Manager only
router.get("/escalations/stats", authorize("Admin", "Manager"), getStats);

module.exports = router;
