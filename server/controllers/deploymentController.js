
const Deployment = require("../models/Deployment");
const Project = require("../models/Project");
const createNotification = require("../utils/createNotification");

// Helper: Add a structured deployment log
const addDeploymentLog = (deployment, level, message) => {
    deployment.logEntries.push({
        level,
        message,
        timestamp: new Date()
    });
};

// Create Deployment
const createDeployment = async (req, res) => {
    try {
        const { project, version, environment, commitId, logs } = req.body;

        if (!project || !version || !environment) {
            return res.status(400).json({
                success: false,
                message: "Project, version and environment are required"
            });
        }

        const existingProject = await Project.findOne({
            _id: project,
            owner: req.user._id
        });

        if (!existingProject) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        const deployment = new Deployment({
            project,
            version,
            environment,
            commitId,
            logs: logs || "",
            deployedBy: req.user._id,
            status: "pending"
        });

        // Record deployment creation
        addDeploymentLog(
            deployment,
            "info",
            `Deployment v${version} created for ${environment} environment.`
        );

        // Record any initial log message
        if (logs && logs.trim()) {
            addDeploymentLog(deployment, "info", logs);
        }

        await deployment.save();

        res.status(201).json({
            success: true,
            message: "Deployment created successfully",
            deployment
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get All Deployments
const getDeployments = async (req, res) => {
    try {
        const projects = await Project.find({
            owner: req.user._id
        }).select("_id");

        const projectIds = projects.map(item => item._id);

        const deployments = await Deployment.find({
            project: { $in: projectIds }
        })
            .populate("project", "name")
            .populate("deployedBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: deployments.length,
            deployments
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Update Deployment Status
const updateDeploymentStatus = async (req, res) => {
    try {
        const { status, logs } = req.body;

        const allowedStatuses = ["pending", "success", "failed"];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid deployment status"
            });
        }

        const projects = await Project.find({
            owner: req.user._id
        }).select("_id");

        const projectIds = projects.map(item => item._id);

        const deployment = await Deployment.findOne({
            _id: req.params.id,
            project: { $in: projectIds }
        });

        if (!deployment) {
            return res.status(404).json({
                success: false,
                message: "Deployment not found"
            });
        }

        const previousStatus = deployment.status;

        // Update existing string-based logs
        if (logs !== undefined) {
            deployment.logs = logs;

            if (logs.trim()) {
                addDeploymentLog(deployment, "info", logs);
            }
        }

        // Record status changes only when the status actually changes
        if (previousStatus !== status) {
            deployment.status = status;

            const logMessages = {
                pending: "Deployment is pending.",
                success: "Deployment completed successfully.",
                failed: "Deployment failed."
            };

            const logLevels = {
                pending: "info",
                success: "success",
                failed: "error"
            };

            addDeploymentLog(
                deployment,
                logLevels[status],
                logMessages[status]
            );
        }

        await deployment.save();

        // Create notification only when status changes
        if (
            previousStatus !== status &&
            (status === "success" || status === "failed")
        ) {
            const project = await Project.findById(deployment.project);

            if (project) {
                await createNotification({
                    recipient: req.user._id,
                    title: status === "success"
                        ? "Deployment Successful"
                        : "Deployment Failed",
                    message: `Deployment ${deployment.version} for ${project.name} is now ${status}.`,
                    type: status === "success"
                        ? "deployment_success"
                        : "deployment_failed",
                    relatedId: deployment._id
                });
            }
        }

        res.status(200).json({
            success: true,
            message: "Deployment status updated successfully",
            deployment
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createDeployment,
    getDeployments,
    updateDeploymentStatus
};

// Get Deployment Logs
const getDeploymentLogs = async (req, res) => {
    try {
        // Find projects belonging to the logged-in user
        const projects = await Project.find({
            owner: req.user._id
        }).select("_id");

        const projectIds = projects.map(item => item._id);

        // Find deployment and verify project ownership
        const deployment = await Deployment.findOne({
            _id: req.params.id,
            project: { $in: projectIds }
        }).populate("project", "name");

        if (!deployment) {
            return res.status(404).json({
                success: false,
                message: "Deployment not found"
            });
        }

        // Return logs in chronological order
        const logEntries = [...deployment.logEntries].sort(
            (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
        );

        res.status(200).json({
            success: true,
            deploymentId: deployment._id,
            project: deployment.project.name,
            version: deployment.version,
            environment: deployment.environment,
            status: deployment.status,
            count: logEntries.length,
            logs: logEntries
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createDeployment,
    getDeployments,
    updateDeploymentStatus,
    getDeploymentLogs
};
