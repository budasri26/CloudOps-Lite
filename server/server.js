
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

// Database connection
const connectDB = require("./config/db");

// Import routes
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const projectRoutes = require("./routes/projectRoutes");
const deploymentRoutes = require("./routes/deploymentRoutes");
const incidentRoutes = require("./routes/incidentRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

// Initialize Express
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Authentication routes
app.use("/api/auth", authRoutes);

// User routes
app.use("/api/users", userRoutes);

// Project routes
app.use("/api/projects", projectRoutes);

// Deployment routes
app.use("/api/deployments", deploymentRoutes);

// Incident routes
app.use("/api/incidents", incidentRoutes);

// Dashboard routes
app.use("/api/dashboard", dashboardRoutes);

// Notification routes
app.use("/api/notifications", notificationRoutes);

// Health check
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "CloudOps Lite API is running"
    });
});

// Server port
const PORT = process.env.PORT || 5000;

// Start server after database connection
const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
