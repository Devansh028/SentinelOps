const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const {
    exportCSV,
    exportPDF
} = require("../controllers/reportController");
const {
    validateAnalyticsQuery,
    validateExportQuery
} = require("../validators/analyticsValidator");

const router = express.Router();

// Apply JWT authentication and RBAC limits globally (Admin/Manager only)
router.use(protect);
router.use(authorize("Admin", "Manager"));

// Export operations data as CSV file download
router.get("/export/csv", validateExportQuery, exportCSV);

// Generate and stream operations report as PDF file download
router.get("/export/pdf", validateAnalyticsQuery, exportPDF);

module.exports = router;
