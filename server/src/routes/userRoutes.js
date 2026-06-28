const express = require("express");
const {
    getUsers,
    getUser,
    updateUser,
    deleteUser
} = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const { validateId, validateUpdate } = require("../validators/userValidator");

const router = express.Router();

// Apply JWT authentication protection globally to all sub-routes
router.use(protect);

// Users query routes (Accessible by Admin and Manager only)
router.get("/", authorize("Admin", "Manager"), getUsers);
router.get("/:id", authorize("Admin", "Manager"), validateId, getUser);

// User update route (Accessible by Admin and Manager only, with privilege checks inside service)
router.put("/:id", authorize("Admin", "Manager"), validateId, validateUpdate, updateUser);

// User soft-delete route (Accessible by Admin only)
router.delete("/:id", authorize("Admin"), validateId, deleteUser);

module.exports = router;
