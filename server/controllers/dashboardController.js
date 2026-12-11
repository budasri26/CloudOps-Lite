
const Project = require("../models/Project");
const Deployment = require("../models/Deployment");
const Incident = require("../models/Incident");

const getDashboardStats = async (req, res) => {
    try {
        const projects = await Project.find({
            owner: req.user._id
        }).select("_id");

        const projectIds = projects.map(project => project._id);

        // Run independent database queries together.
        const [
            totalDeployments,
            successfulDeployments,
            failedDeployments,
            pendingDeployments,

            totalIncidents,
            openIncidents,
            investigatingIncidents,
            resolvedIncidents,

            criticalIncidents,
            highIncidents,
            mediumIncidents,
            lowIncidents,

            recentDeployments,
            recentIncidents
        ] = await Promise.all([
            Deployment.countDocuments({
                project: { $in: projectIds }
            }),

            Deployment.countDocuments({
                project: { $in: projectIds },
                status: "success"
            }),

            Deployment.countDocuments({
                project: { $in: projectIds },
                status: "failed"
            }),

            Deployment.countDocuments({
                project: { $in: projectIds },
                status: "pending"
            }),

            Incident.countDocuments({
                project: { $in: projectIds }
            }),

            Incident.countDocuments({
                project: { $in: projectIds },
                status: "open"
            }),

            Incident.countDocuments({
                project: { $in: projectIds },
                status: "investigating"
            }),

            Incident.countDocuments({
                project: { $in: projectIds },
                status: "resolved"
            }),

            Incident.countDocuments({
                project: { $in: projectIds },
                priority: "critical"
            }),

            Incident.countDocuments({
                project: { $in: projectIds },
                priority: "high"
            }),

            Incident.countDocuments({
                project: { $in: projectIds },
                priority: "medium"
            }),

            Incident.countDocuments({
                project: { $in: projectIds },
                priority: "low"
            }),

            Deployment.find({
                project: { $in: projectIds }
            })
                .populate("project", "name")
                .select("version environment status createdAt project")
                .sort({ createdAt: -1 })
                .limit(5)
                .lean(),

            Incident.find({
                project: { $in: projectIds }
            })
                .populate("project", "name")
                .select("title priority status createdAt project")
                .sort({ createdAt: -1 })
                .limit(5)
                .lean()
        ]);

        res.status(200).json({
            success: true,
            message: "Dashboard statistics retrieved successfully",

            stats: {
                totalProjects: projects.length,

                deployments: {
                    total: totalDeployments,
                    successful: successfulDeployments,
                    failed: failedDeployments,
                    pending: pendingDeployments
                },

                incidents: {
                    total: totalIncidents,
                    open: openIncidents,
                    investigating: investigatingIncidents,
                    resolved: resolvedIncidents,

                    byPriority: {
                        critical: criticalIncidents,
                        high: highIncidents,
                        medium: mediumIncidents,
                        low: lowIncidents
                    }
                },

                recentDeployments,
                recentIncidents
            }
        });

    } catch (error) {
        console.error("Dashboard statistics error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve dashboard statistics",
            error: error.message
        });
    }
};

module.exports = { getDashboardStats };
