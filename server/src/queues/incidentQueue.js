const { Queue } = require("bullmq");
const { connection } = require("../config/redis");
const { defaultJobOptions } = require("../config/bullmq");

const incidentQueue = new Queue("incidentQueue", {
    connection,
    defaultJobOptions
});

module.exports = incidentQueue;
