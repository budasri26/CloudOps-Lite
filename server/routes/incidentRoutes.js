
const express = require("express");

const {
    createIncident,
    getIncidents,
    getIncidentById,
    updateIncident
} = require("../controllers/incidentController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Create incident
router.post("/", protect, createIncident);

// Get all incidents
router.get("/", protect, getIncidents);

// Get single incident
router.get("/:id", protect, getIncidentById);

// Update incident
router.put("/:id", protect, updateIncident);

module.exports = router;
