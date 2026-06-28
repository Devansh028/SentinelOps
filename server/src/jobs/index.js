const notificationWorker = require("./notificationWorker");
const emailWorker = require("./emailWorker");
const escalationWorker = require("./escalationWorker");
const incidentWorker = require("./incidentWorker");
const incidentQueue = require("../queues/incidentQueue");

const startWorkers = () => {
    console.log("BullMQ background workers initialized and listening.");

    // Add Repeatable check-reminders job (Daily at 9 AM)
    incidentQueue.add(
        "action-item-reminders",
        {},
        {
            repeat: {
                pattern: "0 9 * * *"
            },
            removeOnComplete: true,
            removeOnFail: true
        }
    ).catch(err => {
        console.error("Failed to add repeatable action-item-reminders job:", err.message);
    });

    // Add Repeatable on-call rotation check job (Every 1 minute)
    incidentQueue.add(
        "oncall-rotation-check",
        {},
        {
            repeat: {
                pattern: "* * * * *"
            },
            removeOnComplete: true,
            removeOnFail: true
        }
    ).catch(err => {
        console.error("Failed to add repeatable oncall-rotation-check job:", err.message);
    });

    // Add Repeatable SLA breach check job (Every 1 minute)
    incidentQueue.add(
        "sla-breach-check",
        {},
        {
            repeat: {
                pattern: "* * * * *"
            },
            removeOnComplete: true,
            removeOnFail: true
        }
    ).catch(err => {
        console.error("Failed to add repeatable sla-breach-check job:", err.message);
    });
};

module.exports = {
    startWorkers,
    notificationWorker,
    emailWorker,
    escalationWorker,
    incidentWorker
};
