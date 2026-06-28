const notificationService = require("../services/notificationService");

/**
 * Get current user's notifications (paginated, sorted, optionally filtered)
 * GET /api/v1/notifications
 */
const getNotifications = async (req, res, next) => {
    try {
        const result = await notificationService.getUserNotifications(req.user._id, req.query);
        return res.status(200).json({
            success: true,
            message: "Notifications retrieved successfully",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get current user's unread notifications count
 * GET /api/v1/notifications/unread-count
 */
const getUnreadCount = async (req, res, next) => {
    try {
        const result = await notificationService.getUnreadCount(req.user._id);
        return res.status(200).json({
            success: true,
            message: "Unread notifications count retrieved successfully",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Mark a single notification as read
 * PUT /api/v1/notifications/:id/read
 */
const markAsRead = async (req, res, next) => {
    try {
        const notification = await notificationService.markAsRead(req.params.id, req.user._id);
        return res.status(200).json({
            success: true,
            message: "Notification marked as read successfully",
            data: { notification }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Mark all notifications as read for current user
 * PUT /api/v1/notifications/read-all
 */
const markAllAsRead = async (req, res, next) => {
    try {
        await notificationService.markAllAsRead(req.user._id);
        return res.status(200).json({
            success: true,
            message: "All notifications marked as read successfully",
            data: {}
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Delete a notification
 * DELETE /api/v1/notifications/:id
 */
const deleteNotification = async (req, res, next) => {
    try {
        const notification = await notificationService.deleteNotification(req.params.id, req.user._id);
        return res.status(200).json({
            success: true,
            message: "Notification deleted successfully",
            data: { notification }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification
};
