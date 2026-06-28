const express = require("express");
const {
    getStats,
    getFailed,
    retryJob,
    removeJob
} = require("../controllers/queueController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const { param, validationResult } = require("express-validator");

const router = express.Router();

// Globally protect all routes and restrict access strictly to Admin role
router.use(protect);
router.use(authorize("Admin"));

// Retrieve queue metadata and stats
router.get("/stats", getStats);
router.get("/failed", getFailed);

// Inline validation for jobId parameter (BullMQ IDs can be numbers or strings)
const validateJobId = [
    param("jobId").trim().notEmpty().withMessage("Job ID must be a non-empty string"),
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

// Mutate background jobs
router.post("/retry/:jobId", validateJobId, retryJob);
router.delete("/:jobId", validateJobId, removeJob);

module.exports = router;
