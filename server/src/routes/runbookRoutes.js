const express = require("express");
const {
    getRunbooks,
    getRunbook,
    createRunbook,
    updateRunbook,
    deleteRunbook
} = require("../controllers/runbookController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(protect);

router.get("/", getRunbooks);
router.get("/:id", getRunbook);
router.post("/", authorize("Admin", "Manager", "OnCallEngineer"), createRunbook);
router.put("/:id", authorize("Admin", "Manager", "OnCallEngineer"), updateRunbook);
router.delete("/:id", authorize("Admin", "Manager"), deleteRunbook);

module.exports = router;
