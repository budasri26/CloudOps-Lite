
const mongoose = require("mongoose");

const deploymentLogSchema = new mongoose.Schema(
    {
        level: {
            type: String,
            enum: ["info", "success", "warning", "error"],
            default: "info"
        },

        message: {
            type: String,
            required: true,
            trim: true
        },

        timestamp: {
            type: Date,
            default: Date.now
        }
    },
    {
        _id: true
    }
);

const deploymentSchema = new mongoose.Schema(
    {
        project: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Project",
            required: true
        },

        version: {
            type: String,
            required: [true, "Version is required"],
            trim: true
        },

        environment: {
            type: String,
            enum: ["development", "testing", "production"],
            required: true
        },

        status: {
            type: String,
            enum: ["pending", "success", "failed"],
            default: "pending"
        },

        commitId: {
            type: String,
            trim: true
        },

        deployedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        deploymentDate: {
            type: Date,
            default: Date.now
        },

        // Existing logs field preserved for compatibility
        logs: {
            type: String,
            default: ""
        },

        // New structured deployment event logs
        logEntries: {
            type: [deploymentLogSchema],
            default: []
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Deployment", deploymentSchema);

