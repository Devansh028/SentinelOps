const mongoose = require("mongoose");

const actionItemSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, "Action item title is required"],
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "Action item owner reference is required"]
    },
    dueDate: {
        type: Date,
        required: [true, "Action item due date is required"]
    },
    status: {
        type: String,
        enum: ["Open", "InProgress", "Completed", "Blocked"],
        default: "Open"
    }
});

const postmortemTimelineSchema = new mongoose.Schema({
    timestamp: {
        type: Date,
        default: Date.now,
        required: [true, "Timeline event timestamp is required"]
    },
    event: {
        type: String,
        required: [true, "Timeline event name is required"],
        trim: true
    },
    description: {
        type: String,
        required: [true, "Timeline event description is required"],
        trim: true
    }
});

const postmortemSchema = new mongoose.Schema(
    {
        incident: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Incident",
            required: [true, "Incident reference is required"],
            unique: true // Usually one postmortem per incident
        },
        title: {
            type: String,
            required: [true, "Postmortem title is required"],
            trim: true
        },
        summary: {
            type: String,
            required: [true, "Postmortem summary is required"],
            trim: true
        },
        rootCause: {
            type: String,
            required: [true, "Postmortem root cause is required"],
            trim: true
        },
        impact: {
            type: String,
            required: [true, "Postmortem impact description is required"],
            trim: true
        },
        lessonsLearned: {
            type: String,
            trim: true
        },
        status: {
            type: String,
            enum: ["Draft", "UnderReview", "Approved", "Published", "Archived"],
            default: "Draft"
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Author reference is required"]
        },
        approvedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },
        publishedAt: {
            type: Date
        },
        contributors: [
            {
                user: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "User",
                    required: true
                }
            }
        ],
        timeline: [postmortemTimelineSchema],
        actionItems: [actionItemSchema],
        isDeleted: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

// Indexes to optimize operations
postmortemSchema.index({ status: 1, isDeleted: 1 });
postmortemSchema.index({ incident: 1, isDeleted: 1 });

module.exports = mongoose.model("Postmortem", postmortemSchema);
