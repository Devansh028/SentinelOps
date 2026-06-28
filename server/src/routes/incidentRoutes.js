const express = require("express");
const {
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
} = require("../controllers/incidentController");
const commentRoutes = require("./commentRoutes");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const {
    validateId,
    validateCreate,
    validateUpdate,
    validateAssign,
    validateResolve
} = require("../validators/incidentValidator");

const router = express.Router();

// Apply JWT authentication protection globally to all incident routes
router.use(protect);

// Mount nested comments router
router.use("/:id/comments", commentRoutes);

// 1. Stats route (Must be registered BEFORE /:id to prevent routing collision)
router.get("/stats", getStats);

// 2. Incident query routes (All authenticated users can list/view)
router.get("/", getIncidents);
router.get("/:id", validateId, getIncident);

// 3. Create incident (Admin, Manager, OnCallEngineer)
router.post("/", authorize("Admin", "Manager", "OnCallEngineer"), validateCreate, createIncident);

// 4. Update incident attributes (Admin, Manager only)
router.put("/:id", authorize("Admin", "Manager"), validateId, validateUpdate, updateIncident);

// 5. Soft delete (Admin only)
router.delete("/:id", authorize("Admin"), validateId, deleteIncident);

// 6. Assignment action (Admin, Manager only)
router.put("/:id/assign", authorize("Admin", "Manager"), validateId, validateAssign, assignIncident);

// 7. Transition states (Handled inside service with dynamic assignee/admin checks)
router.put("/:id/acknowledge", validateId, acknowledgeIncident);
router.put("/:id/investigate", validateId, investigateIncident);
router.put("/:id/resolve", validateId, validateResolve, resolveIncident);

// 8. Close incident (Admin, Manager only)
router.put("/:id/close", authorize("Admin", "Manager"), validateId, closeIncident);

module.exports = router;
