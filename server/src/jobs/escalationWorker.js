const { Worker } = require("bullmq");
const { connection } = require("../config/redis");
const { bindWorkerEvents } = require("../utils/logger");
const Incident = require("../models/Incident");
const Team = require("../models/Team");
const timelineService = require("../services/timelineService");
const notificationService = require("../services/notificationService");
const escalationService = require("../services/escalationService");

const escalateSeverity = (sev) => {
    if (sev === "P4") return "P3";
    if (sev === "P3") return "P2";
    if (sev === "P2") return "P1";
    return "P1";
};

const escalationWorker = new Worker(
    "escalationQueue",
    async (job) => {
        if (job.name === "process-escalation") {
            await escalationService.processEscalation(job.data);
            return;
        }

        const { incidentId } = job.data;
        const incident = await Incident.findById(incidentId);

        if (!incident || !incident.isActive) {
            console.log(`[EscalationWorker] Incident ${incidentId} not found or deactivated. Skipping.`);
            return;
        }

        // If the incident has already been acknowledged/resolved, skip escalation
        if (incident.status !== "Triggered") {
            console.log(`[EscalationWorker] Incident "${incident.title}" (${incidentId}) status is ${incident.status}. Escalation skipped.`);
            return;
        }

        const oldSeverity = incident.severity;
        const newSeverity = escalateSeverity(oldSeverity);

        console.log(`[EscalationWorker] Escalating incident "${incident.title}". Severity: ${oldSeverity} -> ${newSeverity}`);

        incident.severity = newSeverity;
        await incident.save();

        // 1. Log timeline event for system escalation
        await timelineService.createEvent({
            incidentId,
            action: "Incident Escalated",
            performedBy: incident.createdBy, // Action logged under creator as proxy for automation
            oldValue: oldSeverity,
            newValue: newSeverity
        });

        // 2. Notify Team Lead and Creator
        const recipients = new Set();
        recipients.add(incident.createdBy.toString());

        if (incident.team) {
            const team = await Team.findById(incident.team);
            if (team && team.teamLead) {
                recipients.add(team.teamLead.toString());
            }
        }

        for (const recipientId of recipients) {
            await notificationService.sendNotification({
                recipient: recipientId,
                title: `ESCALATION: Incident Unacknowledged`,
                message: `Incident "${incident.title}" has escalated to ${newSeverity} due to no response in 5 minutes.`,
                type: "SYSTEM",
                referenceId: incidentId,
                referenceType: "Incident"
            });
        }
    },
    { connection }
);

bindWorkerEvents(escalationWorker);

module.exports = escalationWorker;
