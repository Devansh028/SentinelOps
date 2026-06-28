const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const {
    createPostmortem,
    getPostmortems,
    getPostmortem,
    updatePostmortem,
    deletePostmortem,
    submitPostmortem,
    approvePostmortem,
    publishPostmortem,
    archivePostmortem,
    addContributor,
    removeContributor,
    addActionItem,
    updateActionItem,
    deleteActionItem,
    getStats
} = require("../controllers/postmortemController");
const {
    validateId,
    validateCreate,
    validateUpdate,
    validateContributor,
    validateActionItemCreate,
    validateActionItemUpdate
} = require("../validators/postmortemValidator");

const router = express.Router();

// Apply JWT auth protection globally to all postmortem endpoints
router.use(protect);

// 1. Operational Statistics (Admin & Manager only)
router.get("/stats", authorize("Admin", "Manager"), getStats);

// 2. Base CRUD Routes
// List reports: All authenticated users
router.get("/", getPostmortems);

// Create report: Admin, Manager, OnCallEngineer only
router.post("/", authorize("Admin", "Manager", "OnCallEngineer"), validateCreate, createPostmortem);

// Details: All authenticated users
router.get("/:id", validateId, getPostmortem);

// Update draft: Access validation inside service (Author/Contributor/Manager/Admin)
router.put("/:id", validateUpdate, updatePostmortem);

// Soft delete: Admin only
router.delete("/:id", authorize("Admin"), validateId, deletePostmortem);

// 3. Workflow transitions
// Submit draft for review: (Author/Contributor/Manager/Admin)
router.put("/:id/submit", validateId, submitPostmortem);

// Approve review: Admin & Manager only
router.put("/:id/approve", authorize("Admin", "Manager"), validateId, approvePostmortem);

// Publish: (Author/Contributor/Manager/Admin)
router.put("/:id/publish", validateId, publishPostmortem);

// Archive: (Author/Contributor/Manager/Admin)
router.put("/:id/archive", validateId, archivePostmortem);

// 4. Contributors management
// Add contributor
router.post("/:id/contributors", validateContributor, addContributor);

// Remove contributor
router.delete("/:id/contributors/:userId", validateId, removeContributor);

// 5. Action Items management
// Add action item
router.post("/:id/action-items", validateActionItemCreate, addActionItem);

// Update action item
router.put("/:id/action-items/:actionItemId", validateActionItemUpdate, updateActionItem);

// Delete action item
router.delete("/:id/action-items/:actionItemId", validateId, deleteActionItem);

module.exports = router;
