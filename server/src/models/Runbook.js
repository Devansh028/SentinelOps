const mongoose = require("mongoose");

const runbookSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Runbook title is required"],
            trim: true
        },
        content: {
            type: String,
            required: [true, "Runbook content is required"]
        },
        category: {
            type: String,
            required: [true, "Runbook category is required"],
            trim: true
        },
        version: {
            type: Number,
            default: 1
        },
        team: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Team"
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Author reference is required"]
        }
    },
    {
        timestamps: true
    }
);

// Indexes to speed up searching runbooks
runbookSchema.index({ category: 1 });
runbookSchema.index({ title: "text" });

module.exports = mongoose.model("Runbook", runbookSchema);
