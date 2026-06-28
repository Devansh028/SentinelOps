const { Worker } = require("bullmq");
const { connection } = require("../config/redis");
const { bindWorkerEvents } = require("../utils/logger");
const notificationService = require("../services/notificationService");

const notificationWorker = new Worker(
    "notificationQueue",
    async (job) => {
        // Delegate database creation and socket pushing to service
        await notificationService.sendNotification(job.data);
    },
    { connection }
);

// Bind event logging hooks
bindWorkerEvents(notificationWorker);

module.exports = notificationWorker;
