const mongoose = require("mongoose");

const incomingAlertSchema = new mongoose.Schema(
    {
        source: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "MonitoringSource",
            required: [true, "Monitoring source reference is required"]
        },
        provider: {
            type: String,
            enum: ["Prometheus", "Grafana", "Datadog", "Custom"],
            required: [true, "Provider name is required"]
        },
        severity: {
            type: String
        },
        title: {
            type: String,
            required: [true, "Alert title is required"],
            trim: true
        },
        message: {
            type: String,
            trim: true
        },
        payload: {
            type: mongoose.Schema.Types.Mixed
        },
        status: {
            type: String,
            enum: ["Received", "Processed", "Ignored"],
            default: "Received"
        }
    },
    {
        timestamps: true
    }
);

// Indexes for duplicate alert detection within date windows
incomingAlertSchema.index({ source: 1, title: 1, createdAt: -1 });

module.exports = mongoose.model("IncomingAlert", incomingAlertSchema);
