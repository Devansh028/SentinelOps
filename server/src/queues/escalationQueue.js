const { Queue } = require("bullmq");
const { connection } = require("../config/redis");
const { defaultJobOptions } = require("../config/bullmq");

const escalationQueue = new Queue("escalationQueue", {
    connection,
    defaultJobOptions
});

module.exports = escalationQueue;
