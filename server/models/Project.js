
const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Project name is required"],
            trim: true
        },

        description: {
            type: String,
            required: true,
            trim: true
        },

        repositoryUrl: {
            type: String,
            trim: true
        },

        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        status: {
            type: String,
            enum: ["active", "inactive", "archived"],
            default: "active"
        },

        environment: {
            type: String,
            enum: ["development", "testing", "production"],
            default: "development"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Project", projectSchema);
