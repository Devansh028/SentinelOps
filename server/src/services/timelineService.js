const IncidentTimeline = require("../models/IncidentTimeline");

/**
 * Log an event to the incident timeline
 * @param {Object} params - Event parameters
 * @returns {Promise<Object>} Created timeline record
 */
const createEvent = async ({ incidentId, action, performedBy, oldValue, newValue }) => {
    try {
        return await IncidentTimeline.create({
            incident: incidentId,
            action,
            performedBy,
            oldValue,
            newValue
        });
    } catch (error) {
        console.error("Failed to log timeline event:", error.message);
        // We log the error but don't crash the main process as timeline logging is auxiliary
        return null;
    }
};

module.exports = {
    createEvent
};
