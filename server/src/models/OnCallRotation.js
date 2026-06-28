const mongoose = require("mongoose");

const onCallRotationSchema = new mongoose.Schema(
    {
        schedule: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "OnCallSchedule",
            required: [true, "Schedule reference is required"]
        },
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "User reference is required"]
        },
        position: {
            type: String,
            enum: ["Primary", "Secondary"],
            required: [true, "Rotation position (Primary/Secondary) is required"]
        },
        startDate: {
            type: Date,
            required: [true, "Start date is required"]
        },
        endDate: {
            type: Date,
            required: [true, "End date is required"]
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

// Indexes to speed up retrieving current active users and sequence calculations
onCallRotationSchema.index({ schedule: 1, position: 1, isActive: 1 });
onCallRotationSchema.index({ startDate: 1, endDate: 1 });

module.exports = mongoose.model("OnCallRotation", onCallRotationSchema);
