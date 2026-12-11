
const Incident = require("../models/Incident");
const Project = require("../models/Project");
const createNotification = require("../utils/createNotification");

// Helper: Verify project ownership
const getUserProjectIds = async (userId) => {
    const projects = await Project.find({
        owner: userId
    }).select("_id");

    return projects.map(project => project._id);
};

// Create Incident
const createIncident = async (req, res) => {
    try {
        const {
            project,
            title,
            description,
            priority
        } = req.body;

        if (!project || !title || !description || !priority) {
            return res.status(400).json({
                success: false,
                message: "Project, title, description and priority are required"
            });
        }

        const allowedPriorities = [
            "low",
            "medium",
            "high",
            "critical"
        ];

        if (!allowedPriorities.includes(priority)) {
            return res.status(400).json({
                success: false,
                message: "Invalid incident priority"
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

        const incident = await Incident.create({
            project,
            title: title.trim(),
            description: description.trim(),
            priority,
            status: "open",
            reportedBy: req.user._id
        });

        // Notify incident creator
        await createNotification({
            recipient: req.user._id,
            title: "Incident Reported",
            message: `Incident "${incident.title}" was reported with ${priority} priority.`,
            type: "incident_created",
            relatedId: incident._id
        });

        res.status(201).json({
            success: true,
            message: "Incident created successfully",
            incident
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get All Incidents
const getIncidents = async (req, res) => {
    try {
        const projectIds = await getUserProjectIds(req.user._id);

        const incidents = await Incident.find({
            project: { $in: projectIds }
        })
            .populate("project", "name")
            .populate("reportedBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: incidents.length,
            incidents
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get Single Incident Details
const getIncidentById = async (req, res) => {
    try {
        const projectIds = await getUserProjectIds(req.user._id);

        const incident = await Incident.findOne({
            _id: req.params.id,
            project: { $in: projectIds }
        })
            .populate("project", "name")
            .populate("reportedBy", "name email");

        if (!incident) {
            return res.status(404).json({
                success: false,
                message: "Incident not found"
            });
        }

        res.status(200).json({
            success: true,
            incident
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Update Incident
const updateIncident = async (req, res) => {
    try {
        const {
            status,
            priority,
            resolutionNotes
        } = req.body;

        const allowedStatuses = [
            "open",
            "investigating",
            "resolved"
        ];

        const allowedPriorities = [
            "low",
            "medium",
            "high",
            "critical"
        ];

        if (
            status !== undefined &&
            !allowedStatuses.includes(status)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid incident status"
            });
        }

        if (
            priority !== undefined &&
            !allowedPriorities.includes(priority)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid incident priority"
            });
        }

        const projectIds = await getUserProjectIds(req.user._id);

        const incident = await Incident.findOne({
            _id: req.params.id,
            project: { $in: projectIds }
        });

        if (!incident) {
            return res.status(404).json({
                success: false,
                message: "Incident not found"
            });
        }

        const previousStatus = incident.status;
        const previousPriority = incident.priority;

        // Update priority
        if (priority !== undefined) {
            incident.priority = priority;
        }

        // Update status
        if (status !== undefined) {
            incident.status = status;
        }

        // Save resolution notes
        if (resolutionNotes !== undefined) {
            incident.resolutionNotes = resolutionNotes;
        }

        // Record resolution timestamp
        if (
            status === "resolved" &&
            previousStatus !== "resolved"
        ) {
            incident.resolvedAt = new Date();
        }

        // Clear resolution timestamp if reopened
        if (
            status !== undefined &&
            status !== "resolved" &&
            previousStatus === "resolved"
        ) {
            incident.resolvedAt = null;
        }

        await incident.save();

        // Notification for status changes
        if (
            status !== undefined &&
            previousStatus !== status
        ) {
            await createNotification({
                recipient: req.user._id,
                title: status === "resolved"
                    ? "Incident Resolved"
                    : "Incident Status Updated",
                message: `Incident "${incident.title}" status changed from ${previousStatus} to ${status}.`,
                type: "incident_updated",
                relatedId: incident._id
            });
        }

        // Notification for priority changes
        if (
            priority !== undefined &&
            previousPriority !== priority
        ) {
            await createNotification({
                recipient: req.user._id,
                title: "Incident Priority Updated",
                message: `Incident "${incident.title}" priority changed to ${priority}.`,
                type: "incident_updated",
                relatedId: incident._id
            });
        }

        res.status(200).json({
            success: true,
            message: "Incident updated successfully",
            incident
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Delete Incident
const deleteIncident = async (req, res) => {
    try {
        const projectIds = await getUserProjectIds(req.user._id);

        const incident = await Incident.findOneAndDelete({
            _id: req.params.id,
            project: { $in: projectIds }
        });

        if (!incident) {
            return res.status(404).json({
                success: false,
                message: "Incident not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Incident deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createIncident,
    getIncidents,
    getIncidentById,
    updateIncident,
    deleteIncident
};
