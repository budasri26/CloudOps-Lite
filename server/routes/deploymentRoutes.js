
const express = require("express");
const router = express.Router();

const {
    createDeployment,
    getDeployments,
    updateDeploymentStatus,
    getDeploymentLogs
} = require("../controllers/deploymentController");

const { protect } = require("../middleware/authMiddleware");

// Create deployment
router.post("/", protect, createDeployment);

// Get all deployments
router.get("/", protect, getDeployments);

// Get logs for a specific deployment
router.get("/:id/logs", protect, getDeploymentLogs);

// Update deployment status
router.put("/:id/status", protect, updateDeploymentStatus);

module.exports = router;
