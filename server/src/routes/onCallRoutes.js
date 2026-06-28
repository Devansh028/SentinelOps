const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const {
    createSchedule,
    getSchedules,
    getSchedule,
    updateSchedule,
    deleteSchedule,
    createRotation,
    getRotations,
    updateRotation,
    deleteRotation,
    getCurrentOnCall,
    createSwap,
    approveSwap,
    rejectSwap,
    getStats
} = require("../controllers/onCallController");
const {
    validateId,
    validateTeamId,
    validateScheduleCreate,
    validateScheduleUpdate,
    validateRotationCreate,
    validateRotationUpdate,
    validateSwapCreate
} = require("../validators/onCallValidator");

const router = express.Router();

// Apply JWT authentication protection globally
router.use(protect);

// 1. Dashboard Stats (Admin & Manager only)
router.get("/stats", authorize("Admin", "Manager"), getStats);

// 2. Schedule APIs
router.post("/schedules", authorize("Admin", "Manager"), validateScheduleCreate, createSchedule);
router.get("/schedules", getSchedules);
router.get("/schedules/:id", validateId, getSchedule);
router.put("/schedules/:id", authorize("Admin", "Manager"), validateScheduleUpdate, updateSchedule);
router.delete("/schedules/:id", authorize("Admin", "Manager"), validateId, deleteSchedule);

// 3. Rotation APIs
router.post("/rotations", authorize("Admin", "Manager"), validateRotationCreate, createRotation);
router.get("/rotations", getRotations);
router.put("/rotations/:id", authorize("Admin", "Manager"), validateRotationUpdate, updateRotation);
router.delete("/rotations/:id", authorize("Admin", "Manager"), validateId, deleteRotation);

// 4. Current On-Call query
router.get("/current/:teamId", validateTeamId, getCurrentOnCall);

// 5. Swap APIs
router.post("/swaps", validateSwapCreate, createSwap);
router.put("/swaps/:id/approve", validateId, approveSwap);
router.put("/swaps/:id/reject", validateId, rejectSwap);

module.exports = router;
