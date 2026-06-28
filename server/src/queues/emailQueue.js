const { Queue } = require("bullmq");
const { connection } = require("../config/redis");
const { defaultJobOptions } = require("../config/bullmq");

const emailQueue = new Queue("emailQueue", {
    connection,
    defaultJobOptions
});

module.exports = emailQueue;
