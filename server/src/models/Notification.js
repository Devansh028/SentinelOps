const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
    {
        recipient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Recipient is required"]
        },
        title: {
            type: String,
            required: [true, "Title is required"],
            trim: true
        },
        message: {
            type: String,
            required: [true, "Message is required"],
            trim: true
        },
        type: {
            type: String,
            enum: [
                "INCIDENT_CREATED",
                "INCIDENT_ASSIGNED",
                "INCIDENT_UPDATED",
                "INCIDENT_ACKNOWLEDGED",
                "INCIDENT_RESOLVED",
                "INCIDENT_CLOSED",
                "COMMENT_ADDED",
                "ALERT_TRIGGERED",
                "ESCALATION_TRIGGERED",
                "ON_CALL_ASSIGNMENT",
                "SYSTEM_ANNOUNCEMENT",
                "SECURITY_ALERT",
                "MENTION",
                "SYSTEM"
            ],
            required: [true, "Notification type is required"]
        },
        referenceId: {
            type: mongoose.Schema.Types.ObjectId
        },
        referenceType: {
            type: String
        },
        isRead: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Notification", notificationSchema);
