const express = require("express");
const {
    createTeam,
    getTeams,
    getStats,
    getTeam,
    updateTeam,
    deleteTeam,
    addMember,
    removeMember,
    assignLead
} = require("../controllers/teamController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const {
    validateId,
    validateCreate,
    validateUpdate,
    validateAddMember,
    validateAssignLead
} = require("../validators/teamValidator");
const { param, validationResult } = require("express-validator");

const router = express.Router();

// Apply JWT authentication protection globally to all sub-routes
router.use(protect);

// 1. Stats route (Must be registered BEFORE /:id to prevent routing collision)
router.get("/stats", authorize("Admin", "Manager"), getStats);

// 2. Query routes
router.get("/", getTeams); // Accessible to all authenticated users
router.get("/:id", validateId, getTeam); // Accessible to all authenticated users

// 3. Create, Update, Delete team routes
router.post("/", authorize("Admin", "Manager"), validateCreate, createTeam);
router.put("/:id", authorize("Admin", "Manager"), validateId, validateUpdate, updateTeam);
router.delete("/:id", authorize("Admin"), validateId, deleteTeam);

// 4. Member actions
router.post(
    "/:id/members",
    authorize("Admin", "Manager"),
    validateId,
    validateAddMember,
    addMember
);

// Delete member validation rules inline for simplicity and self-containment
const validateMemberRemove = [
    param("id").isMongoId().withMessage("Invalid team ID format"),
    param("userId").isMongoId().withMessage("Invalid user ID format"),
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: errors.array().map(e => e.msg).join(". ")
            });
        }
        next();
    }
];

router.delete(
    "/:id/members/:userId",
    authorize("Admin", "Manager"),
    validateMemberRemove,
    removeMember
);

// 5. Lead actions
router.put(
    "/:id/lead",
    authorize("Admin"),
    validateId,
    validateAssignLead,
    assignLead
);

module.exports = router;
