const mongoose = require("mongoose");

const monitoringSourceSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Monitoring source name is required"],
            trim: true
        },
        provider: {
            type: String,
            enum: ["Prometheus", "Grafana", "Datadog", "Custom"],
            required: [true, "Monitoring provider is required"]
        },
        webhookSecret: {
            type: String,
            required: [true, "Webhook secret token is required"]
        },
        isActive: {
            type: Boolean,
            default: true
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Creator reference is required"]
        }
    },
    {
        timestamps: true
    }
);

// Indexes for looking up webhook secrets
monitoringSourceSchema.index({ provider: 1, webhookSecret: 1, isActive: 1 });

module.exports = mongoose.model("MonitoringSource", monitoringSourceSchema);
