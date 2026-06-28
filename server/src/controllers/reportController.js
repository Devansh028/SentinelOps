const reportService = require("../services/reportService");

/**
 * Export analytics and performance data as CSV format
 * GET /api/v1/reports/export/csv
 */
const exportCSV = async (req, res, next) => {
    try {
        const { type = "incidents" } = req.query;
        const csvContent = await reportService.generateCSV(type, req.query);
        
        const filename = `sentinelops_report_${type}_${Date.now()}.csv`;
        
        res.setHeader("Content-Type", "text/csv");
        res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
        
        return res.status(200).send(csvContent);
    } catch (error) {
        next(error);
    }
};

/**
 * Generate and stream executive incident report as PDF format
 * GET /api/v1/reports/export/pdf
 */
const exportPDF = async (req, res, next) => {
    try {
        const doc = await reportService.generatePDF(req.query);
        
        const filename = `sentinelops_executive_report_${Date.now()}.pdf`;
        
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
        
        doc.pipe(res);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    exportCSV,
    exportPDF
};
