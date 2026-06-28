const mongoose = require("mongoose");

const slaPolicySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "SLA policy name is required"],
            trim: true
        },
        severity: {
            type: String,
            enum: ["P1", "P2", "P3", "P4"],
            required: [true, "SLA policy severity level is required"]
        },
        responseTimeMinutes: {
            type: Number,
            required: [true, "Response time in minutes is required"]
        },
        resolutionTimeMinutes: {
            type: Number,
            required: [true, "Resolution time in minutes is required"]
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

// Indexes for looking up policies by severity and status
slaPolicySchema.index({ severity: 1, isActive: 1 });

module.exports = mongoose.model("SLAPolicy", slaPolicySchema);
