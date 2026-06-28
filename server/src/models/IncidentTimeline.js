const mongoose = require("mongoose");

const incidentTimelineSchema = new mongoose.Schema({
    incident: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Incident",
        required: [true, "Incident reference is required"]
    },
    action: {
        type: String,
        required: [true, "Action description is required"]
    },
    performedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "User performing action is required"]
    },
    oldValue: {
        type: mongoose.Schema.Types.Mixed
    },
    newValue: {
        type: mongoose.Schema.Types.Mixed
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("IncidentTimeline", incidentTimelineSchema);
