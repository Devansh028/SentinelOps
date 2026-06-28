const notificationQueue = require("../queues/notificationQueue");
const emailQueue = require("../queues/emailQueue");
const escalationQueue = require("../queues/escalationQueue");
const incidentQueue = require("../queues/incidentQueue");

const queuesMap = {
    notificationQueue,
    emailQueue,
    escalationQueue,
    incidentQueue
};

/**
 * Format a BullMQ Job instance into clean JSON
 */
const formatJob = (job, queueName) => {
    if (!job) return null;
    return {
        id: job.id,
        name: job.name,
        queue: queueName,
        data: job.data,
        opts: job.opts,
        failedReason: job.failedReason,
        stacktrace: job.stacktrace,
        timestamp: job.timestamp,
        processedOn: job.processedOn,
        finishedOn: job.finishedOn
    };
};

/**
 * Aggregate counts of waiting, active, completed, and failed jobs across all queues
 * @returns {Promise<Object>} Statistics counts
 */
const getQueueStats = async () => {
    const stats = {
        waiting: 0,
        active: 0,
        completed: 0,
        failed: 0,
        queues: {}
    };

    for (const [name, queue] of Object.entries(queuesMap)) {
        const counts = await queue.getJobCounts("waiting", "active", "completed", "failed");
        
        stats.waiting += counts.waiting || 0;
        stats.active += counts.active || 0;
        stats.completed += counts.completed || 0;
        stats.failed += counts.failed || 0;

        stats.queues[name] = counts;
    }

    return stats;
};

/**
 * Retrieve failed jobs across queues
 * @param {string} [queueName] - Optional queue name filter
 * @param {string} [jobName] - Optional job name filter
 * @returns {Promise<Array>} List of failed jobs
 */
const getFailedJobs = async (queueName, jobName) => {
    let failedJobs = [];

    const targetQueues = queueName ? [queueName] : Object.keys(queuesMap);

    for (const name of targetQueues) {
        const queue = queuesMap[name];
        if (!queue) continue;

        // Fetch failed jobs from this queue
        const jobs = await queue.getFailed();
        const formatted = jobs.map(j => formatJob(j, name));
        failedJobs = failedJobs.concat(formatted);
    }

    // Filter by job name if provided
    if (jobName) {
        failedJobs = failedJobs.filter(j => j.name === jobName);
    }

    // Sort by failure timestamp descending (newest first)
    failedJobs.sort((a, b) => (b.finishedOn || 0) - (a.finishedOn || 0));

    return failedJobs;
};

/**
 * Retry a failed job by ID
 * @param {string} jobId - The job ID to retry
 * @param {string} [queueName] - Optional queue name
 * @returns {Promise<Object>} Formatted job
 */
const retryFailedJob = async (jobId, queueName) => {
    const targetQueues = queueName ? [queueName] : Object.keys(queuesMap);
    let targetJob = null;
    let targetQueueName = "";

    // Search target queues to locate the job
    for (const name of targetQueues) {
        const queue = queuesMap[name];
        if (!queue) continue;

        const job = await queue.getJob(jobId);
        if (job) {
            targetJob = job;
            targetQueueName = name;
            break;
        }
    }

    if (!targetJob) {
        const error = new Error(`Job ${jobId} not found in target queues`);
        error.statusCode = 404;
        throw error;
    }

    // Trigger retry in BullMQ
    await targetJob.retry();

    return formatJob(targetJob, targetQueueName);
};

/**
 * Remove a job from target queues
 * @param {string} jobId - The job ID to remove
 * @param {string} [queueName] - Optional queue name
 * @returns {Promise<Object>} Formatted deleted job info
 */
const removeJob = async (jobId, queueName) => {
    const targetQueues = queueName ? [queueName] : Object.keys(queuesMap);
    let targetJob = null;
    let targetQueueName = "";

    // Search target queues to locate the job
    for (const name of targetQueues) {
        const queue = queuesMap[name];
        if (!queue) continue;

        const job = await queue.getJob(jobId);
        if (job) {
            targetJob = job;
            targetQueueName = name;
            break;
        }
    }

    if (!targetJob) {
        const error = new Error(`Job ${jobId} not found in target queues`);
        error.statusCode = 404;
        throw error;
    }

    // Remove the job
    await targetJob.remove();

    return formatJob(targetJob, targetQueueName);
};

module.exports = {
    getQueueStats,
    getFailedJobs,
    retryFailedJob,
    removeJob
};
