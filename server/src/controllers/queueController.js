const queueService = require("../services/queueService");

/**
 * Get aggregated statistics for all background queues
 * GET /api/v1/queues/stats
 */
const getStats = async (req, res, next) => {
    try {
        const stats = await queueService.getQueueStats();
        return res.status(200).json({
            success: true,
            message: "Queue stats retrieved successfully",
            data: stats
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Retrieve a list of failed background jobs
 * GET /api/v1/queues/failed
 */
const getFailed = async (req, res, next) => {
    try {
        const { queueName, jobName } = req.query;
        const failedJobs = await queueService.getFailedJobs(queueName, jobName);
        
        return res.status(200).json({
            success: true,
            message: "Failed jobs retrieved successfully",
            data: { failedJobs }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Retry a failed background job
 * POST /api/v1/queues/retry/:jobId
 */
const retryJob = async (req, res, next) => {
    try {
        const { jobId } = req.params;
        const { queueName } = req.body;
        
        const job = await queueService.retryFailedJob(jobId, queueName);
        
        return res.status(200).json({
            success: true,
            message: "Job retry scheduled successfully",
            data: { job }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Remove a failed job from the queue
 * DELETE /api/v1/queues/:jobId
 */
const removeJob = async (req, res, next) => {
    try {
        const { jobId } = req.params;
        const { queueName } = req.query;
        
        const job = await queueService.removeJob(jobId, queueName);

        return res.status(200).json({
            success: true,
            message: "Job removed successfully",
            data: { job }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getStats,
    getFailed,
    retryJob,
    removeJob
};
