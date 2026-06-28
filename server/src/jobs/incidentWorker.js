const { Worker } = require("bullmq");
const { connection } = require("../config/redis");
const { bindWorkerEvents } = require("../utils/logger");

const incidentWorker = new Worker(
    "incidentQueue",
    async (job) => {
        if (job.name === "action-item-reminders") {
            console.log("[IncidentWorker] Executing scheduled action item reminders check...");
            const postmortemService = require("../services/postmortemService");
            await postmortemService.checkAndSendActionItemReminders();
            return;
        }

        if (job.name === "sla-breach-check" || job.name === "sla-check") {
            console.log("[IncidentWorker] Executing SLA breach check...");
            const slaService = require("../services/slaService");
            await slaService.checkSLABreaches();
            return;
        }

        if (job.name === "oncall-rotation-check") {
            console.log("[IncidentWorker] Executing on-call rotation check...");
            const onCallService = require("../services/onCallService");
            await onCallService.checkAndRotateSchedules();
            return;
        }

        const { incidentId, action, fail } = job.data || {};
        
        // Simulating job failure for retry testing
        if (fail) {
            throw new Error("Simulated queue job failure");
        }

        console.log(`[IncidentWorker] Processing task "${action}" for incident: ${incidentId}`);

        // Simulate reports/analytics generation latency
        await new Promise((resolve) => setTimeout(resolve, 300));

        console.log(`[IncidentWorker] Background task "${action}" completed for incident: ${incidentId}`);
    },
    { connection }
);

bindWorkerEvents(incidentWorker);

module.exports = incidentWorker;
