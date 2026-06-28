const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const healthRoutes = require("./routes/healthRoutes");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const teamRoutes = require("./routes/teamRoutes");
const incidentRoutes = require("./routes/incidentRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const queueRoutes = require("./routes/queueRoutes");
const escalationRoutes = require("./routes/escalationRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const reportRoutes = require("./routes/reportRoutes");
const postmortemRoutes = require("./routes/postmortemRoutes");
const onCallRoutes = require("./routes/onCallRoutes");
const slaRoutes = require("./routes/slaRoutes");
const monitoringRoutes = require("./routes/monitoringRoutes");
const runbookRoutes = require("./routes/runbookRoutes");
const serviceRoutes = require("./routes/serviceRoutes");
const fileRoutes = require("./routes/fileRoutes");
const statusRoutes = require("./routes/statusRoutes");
const searchRoutes = require("./routes/searchRoutes");
const errorHandler = require("./middleware/errorMiddleware");

const app = express();

// Global Middleware
app.use(cors());
app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("X-XSS-Protection", "1; mode=block");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    next();
});
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

// API Routes
app.use("/api/health", healthRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/teams", teamRoutes);
app.use("/api/v1/incidents", incidentRoutes);
app.use("/api/v1/notifications", notificationRoutes);
app.use("/api/v1/queues", queueRoutes);
app.use("/api/v1", escalationRoutes);
app.use("/api/v1/analytics", analyticsRoutes);
app.use("/api/v1/reports", reportRoutes);
app.use("/api/v1/postmortems", postmortemRoutes);
app.use("/api/v1/oncall", onCallRoutes);
app.use("/api/v1/slas", slaRoutes);
app.use("/api/v1/integrations", monitoringRoutes);
app.use("/api/v1/runbooks", runbookRoutes);
app.use("/api/v1/services", serviceRoutes);
app.use("/api/v1/files", fileRoutes);
app.use("/api/status", statusRoutes);
app.use("/api/search", searchRoutes);

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Welcome to SentinelOps API"
    });
});

// Error handling middleware (MUST be at the end of the stack)
app.use(errorHandler);

module.exports = app;