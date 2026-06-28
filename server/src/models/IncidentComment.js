const mongoose = require("mongoose");

const incidentCommentSchema = new mongoose.Schema(
    {
        incident: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Incident",
            required: [true, "Incident reference is required"]
        },
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "User reference is required"]
        },
        comment: {
            type: String,
            required: [true, "Comment content is required"],
            trim: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("IncidentComment", incidentCommentSchema);
