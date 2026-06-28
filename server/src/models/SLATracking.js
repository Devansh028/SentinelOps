const mongoose = require("mongoose");

const slaTrackingSchema = new mongoose.Schema(
    {
        incident: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Incident",
            required: [true, "Incident reference is required"],
            unique: true
        },
        slaPolicy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "SLAPolicy",
            required: [true, "SLA policy reference is required"]
        },
        responseDueAt: {
            type: Date,
            required: [true, "Response due date is required"]
        },
        resolutionDueAt: {
            type: Date,
            required: [true, "Resolution due date is required"]
        },
        responseBreached: {
            type: Boolean,
            default: false
        },
        resolutionBreached: {
            type: Boolean,
            default: false
        },
        responseBreachedAt: {
            type: Date
        },
        resolutionBreachedAt: {
            type: Date
        }
    },
    {
        timestamps: true
    }
);

// Indexes to speed up background cron check operations
slaTrackingSchema.index({ responseBreached: 1 });
slaTrackingSchema.index({ resolutionBreached: 1 });

module.exports = mongoose.model("SLATracking", slaTrackingSchema);
