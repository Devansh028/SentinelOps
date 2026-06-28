const mongoose = require("mongoose");

const escalationHistorySchema = new mongoose.Schema(
    {
        incident: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Incident",
            required: [true, "Incident reference is required"]
        },
        policy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "EscalationPolicy",
            required: [true, "Escalation policy reference is required"]
        },
        level: {
            type: Number,
            required: [true, "Escalation level is required"]
        },
        escalatedFrom: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },
        escalatedTo: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Escalated-to user reference is required"]
        },
        reason: {
            type: String,
            required: [true, "Escalation reason is required"],
            trim: true
        },
        timestamp: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

// Indexes for analytics and queries optimization
escalationHistorySchema.index({ incident: 1 });
escalationHistorySchema.index({ timestamp: -1 });

module.exports = mongoose.model("EscalationHistory", escalationHistorySchema);
