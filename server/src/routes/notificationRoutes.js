const express = require("express");
const {
    getNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification
} = require("../controllers/notificationController");
const { protect } = require("../middleware/authMiddleware");
const { validateId, validateQuery } = require("../validators/notificationValidator");

const router = express.Router();

// Apply JWT authentication protection globally to all notification routes
router.use(protect);

// Notifications queries
router.get("/", validateQuery, getNotifications);
router.get("/unread-count", getUnreadCount);

// Notifications mutations
router.put("/read-all", markAllAsRead);
router.put("/:id/read", validateId, markAsRead);
router.delete("/:id", validateId, deleteNotification);

module.exports = router;
