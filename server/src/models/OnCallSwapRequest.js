const mongoose = require("mongoose");

const onCallSwapRequestSchema = new mongoose.Schema(
    {
        requestedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Requested by reference is required"]
        },
        targetUser: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Target user reference is required"]
        },
        rotation: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "OnCallRotation",
            required: [true, "Rotation reference is required"]
        },
        reason: {
            type: String,
            trim: true
        },
        status: {
            type: String,
            enum: ["Pending", "Approved", "Rejected"],
            default: "Pending"
        }
    },
    {
        timestamps: true
    }
);

// Indexes to fetch pending requests quickly
onCallSwapRequestSchema.index({ status: 1 });

module.exports = mongoose.model("OnCallSwapRequest", onCallSwapRequestSchema);
