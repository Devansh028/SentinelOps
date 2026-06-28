const mongoose = require("mongoose");

const escalationPolicySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Policy name is required"],
            trim: true
        },
        team: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Team",
            required: [true, "Team reference is required"]
        },
        isActive: {
            type: Boolean,
            default: true
        },
        isDeleted: {
            type: Boolean,
            default: false
        },
        levels: [
            {
                level: {
                    type: Number,
                    required: [true, "Level number is required"]
                },
                users: [
                    {
                        type: mongoose.Schema.Types.ObjectId,
                        ref: "User",
                        required: [true, "User ID is required"]
                    }
                ],
                timeoutMinutes: {
                    type: Number,
                    required: [true, "Timeout duration in minutes is required"],
                    min: [1, "Timeout must be at least 1 minute"]
                }
            }
        ]
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("EscalationPolicy", escalationPolicySchema);
