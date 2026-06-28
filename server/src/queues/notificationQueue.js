const { Queue } = require("bullmq");
const { connection } = require("../config/redis");
const { defaultJobOptions } = require("../config/bullmq");

const notificationQueue = new Queue("notificationQueue", {
    connection,
    defaultJobOptions
});

module.exports = notificationQueue;
