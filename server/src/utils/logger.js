/**
 * Queue events and background worker execution logger
 */
const logJobStart = (queueName, jobName, jobId) => {
    console.log(`[Queue: ${queueName}] [Job: ${jobName}] [ID: ${jobId}] - Job Started`);
};

const logJobSuccess = (queueName, jobName, jobId, durationMs) => {
    console.log(`[Queue: ${queueName}] [Job: ${jobName}] [ID: ${jobId}] - Job Completed successfully in ${durationMs}ms`);
};

const logJobFailure = (queueName, jobName, jobId, errorMessage) => {
    console.error(`[Queue: ${queueName}] [Job: ${jobName}] [ID: ${jobId}] - Job Failed: ${errorMessage}`);
};

const logJobRetry = (queueName, jobName, jobId, attempt) => {
    console.warn(`[Queue: ${queueName}] [Job: ${jobName}] [ID: ${jobId}] - Retry Attempt #${attempt}`);
};

/**
 * Bind logging hooks to worker events
 * @param {Object} worker - BullMQ Worker instance
 */
const bindWorkerEvents = (worker) => {
    worker.on("active", (job) => {
        job.startedAt = Date.now();
        logJobStart(worker.name, job.name, job.id);
    });

    worker.on("completed", (job) => {
        const duration = Date.now() - (job.startedAt || job.processedOn || Date.now());
        logJobSuccess(worker.name, job.name, job.id, duration);
    });

    worker.on("failed", (job, err) => {
        logJobFailure(
            worker.name,
            job ? job.name : "unknown",
            job ? job.id : "unknown",
            err.message
        );
        
        if (job && job.attemptsMade < job.opts.attempts) {
            logJobRetry(worker.name, job.name, job.id, job.attemptsMade + 1);
        }
    });
};

module.exports = {
    logJobStart,
    logJobSuccess,
    logJobFailure,
    logJobRetry,
    bindWorkerEvents
};
