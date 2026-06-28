const express = require("express");
const { searchAll } = require("../controllers/searchController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Apply JWT authentication protection
router.use(protect);

router.get("/", searchAll);

module.exports = router;
