const express = require("express");
const { register, login, getMe } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const { registerRules, loginRules } = require("../validators/authValidator");

const router = express.Router();

// Public routes
router.post("/register", registerRules, register);
router.post("/login", loginRules, login);

// Protected routes
router.get("/me", protect, getMe);

module.exports = router;
