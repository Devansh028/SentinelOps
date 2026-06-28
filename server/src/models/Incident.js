const mongoose = require("mongoose");

const incidentSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Title is required"],
            trim: true
        },
        description: {
            type: String,
            required: [true, "Description is required"],
            trim: true
        },
        severity: {
            type: String,
            enum: ["P1", "P2", "P3", "P4"],
            required: [true, "Severity level is required"]
        },
        status: {
            type: String,
            enum: ["Triggered", "Acknowledged", "Investigating", "Resolved", "Closed"],
            default: "Triggered"
        },
        team: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Team"
        },
        assignedTo: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Creator is required"]
        },
        acknowledgedAt: {
            type: Date
        },
        resolvedAt: {
            type: Date
        },
        closedAt: {
            type: Date
        },
        tags: [
            {
                type: String,
                trim: true
            }
        ],
        affectedServices: [
            {
                type: String,
                trim: true
            }
        ],
        rootCause: {
            type: String,
            trim: true
        },
        resolutionNotes: {
            type: String,
            trim: true
        },
        escalationDelay: {
            type: Number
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

// Indexes for analytics and queries optimization
incidentSchema.index({ isActive: 1, createdAt: -1 });
incidentSchema.index({ team: 1, isActive: 1 });
incidentSchema.index({ assignedTo: 1, isActive: 1 });

module.exports = mongoose.model("Incident", incidentSchema);
