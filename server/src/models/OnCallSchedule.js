const mongoose = require("mongoose");

const onCallScheduleSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Schedule name is required"],
            trim: true
        },
        team: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Team",
            required: [true, "Team reference is required"]
        },
        description: {
            type: String,
            trim: true
        },
        rotationType: {
            type: String,
            enum: ["Daily", "Weekly", "Monthly"],
            required: [true, "Rotation type is required"]
        },
        timezone: {
            type: String,
            default: "UTC",
            trim: true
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

// Optimize searches by team and activity status
onCallScheduleSchema.index({ team: 1, isActive: 1 });

module.exports = mongoose.model("OnCallSchedule", onCallScheduleSchema);
