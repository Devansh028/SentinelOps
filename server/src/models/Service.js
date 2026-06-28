const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Service name is required"],
            unique: true,
            trim: true
        },
        description: {
            type: String,
            trim: true
        },
        status: {
            type: String,
            enum: ["Operational", "Degraded", "Maintenance", "MajorOutage", "Down"],
            default: "Operational"
        },
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Team",
            required: [true, "Service owner team is required"]
        },
        dependencies: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Service"
            }
        ]
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Service", serviceSchema);
