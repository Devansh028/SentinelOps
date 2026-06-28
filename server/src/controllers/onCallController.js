const onCallService = require("../services/onCallService");

/**
 * Create a new schedule
 */
const createSchedule = async (req, res, next) => {
    try {
        const schedule = await onCallService.createSchedule(req.body, req.user._id);
        return res.status(201).json({
            success: true,
            message: "On-call schedule created successfully",
            data: { schedule }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get all schedules
 */
const getSchedules = async (req, res, next) => {
    try {
        const schedules = await onCallService.getSchedules(req.query);
        return res.status(200).json({
            success: true,
            message: "On-call schedules retrieved successfully",
            data: { schedules }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get schedule by ID
 */
const getSchedule = async (req, res, next) => {
    try {
        const schedule = await onCallService.getScheduleById(req.params.id);
        return res.status(200).json({
            success: true,
            message: "On-call schedule retrieved successfully",
            data: { schedule }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update schedule
 */
const updateSchedule = async (req, res, next) => {
    try {
        const schedule = await onCallService.updateSchedule(req.params.id, req.body);
        return res.status(200).json({
            success: true,
            message: "On-call schedule updated successfully",
            data: { schedule }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Delete schedule (soft-delete deactivation)
 */
const deleteSchedule = async (req, res, next) => {
    try {
        const schedule = await onCallService.deleteSchedule(req.params.id);
        return res.status(200).json({
            success: true,
            message: "On-call schedule deleted successfully",
            data: { schedule }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Create a new rotation
 */
const createRotation = async (req, res, next) => {
    try {
        const rotation = await onCallService.createRotation(req.body);
        return res.status(201).json({
            success: true,
            message: "On-call rotation created successfully",
            data: { rotation }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get all rotations
 */
const getRotations = async (req, res, next) => {
    try {
        const rotations = await onCallService.getRotations(req.query);
        return res.status(200).json({
            success: true,
            message: "On-call rotations retrieved successfully",
            data: { rotations }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update rotation
 */
const updateRotation = async (req, res, next) => {
    try {
        const rotation = await onCallService.updateRotation(req.params.id, req.body);
        return res.status(200).json({
            success: true,
            message: "On-call rotation updated successfully",
            data: { rotation }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Delete rotation
 */
const deleteRotation = async (req, res, next) => {
    try {
        const rotation = await onCallService.deleteRotation(req.params.id);
        return res.status(200).json({
            success: true,
            message: "On-call rotation deleted successfully",
            data: { rotation }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get current active on-call engineer for team
 */
const getCurrentOnCall = async (req, res, next) => {
    try {
        const result = await onCallService.getCurrentOnCall(req.params.teamId);
        return res.status(200).json({
            success: true,
            message: "Current active on-call retrieved successfully",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Create swap request
 */
const createSwap = async (req, res, next) => {
    try {
        const swap = await onCallService.createSwapRequest(req.body, req.user);
        return res.status(201).json({
            success: true,
            message: "On-call swap request created successfully",
            data: { swap }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Approve swap request
 */
const approveSwap = async (req, res, next) => {
    try {
        const swap = await onCallService.approveSwap(req.params.id, req.user);
        return res.status(200).json({
            success: true,
            message: "On-call swap request approved successfully",
            data: { swap }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Reject swap request
 */
const rejectSwap = async (req, res, next) => {
    try {
        const swap = await onCallService.rejectSwap(req.params.id, req.user);
        return res.status(200).json({
            success: true,
            message: "On-call swap request rejected successfully",
            data: { swap }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get On-call dashboard stats
 */
const getStats = async (req, res, next) => {
    try {
        const stats = await onCallService.getOnCallStats();
        return res.status(200).json({
            success: true,
            message: "On-call statistics retrieved successfully",
            data: stats
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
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
};
