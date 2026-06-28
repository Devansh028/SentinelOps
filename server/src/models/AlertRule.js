const mongoose = require("mongoose");

const alertRuleSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Alert rule name is required"],
            trim: true
        },
        condition: {
            type: String,
            required: [true, "Alert condition pattern is required"]
        },
        severity: {
            type: String,
            enum: ["P1", "P2", "P3", "P4"],
            required: [true, "Alert rule severity mapping is required"]
        },
        team: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Team",
            required: [true, "Team reference for alert routing is required"]
        },
        autoCreateIncident: {
            type: Boolean,
            default: true
        },
        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

// Indexes for fetching active rules
alertRuleSchema.index({ isActive: 1 });

module.exports = mongoose.model("AlertRule", alertRuleSchema);
