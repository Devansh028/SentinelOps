const { Worker } = require("bullmq");
const { connection } = require("../config/redis");
const { bindWorkerEvents } = require("../utils/logger");

const emailWorker = new Worker(
    "emailQueue",
    async (job) => {
        const { userId, email, subject, body } = job.data;
        
        console.log(`[EmailWorker] Sending email to: ${email} (User ID: ${userId})`);
        console.log(`[EmailWorker] Subject: ${subject}`);
        console.log(`[EmailWorker] Body: ${body}`);

        // Simulate SMTP latency
        await new Promise((resolve) => setTimeout(resolve, 500));
        
        console.log(`[EmailWorker] Email successfully transmitted to: ${email}`);
    },
    { connection }
);

bindWorkerEvents(emailWorker);

module.exports = emailWorker;
