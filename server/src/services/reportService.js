const PDFDocument = require("pdfkit");
const Incident = require("../models/Incident");
const EscalationHistory = require("../models/EscalationHistory");
const Team = require("../models/Team");
const User = require("../models/User");
const analyticsService = require("./analyticsService");

/**
 * Escapes values for safe insertion into a CSV string
 */
const escapeCSV = (val) => {
    if (val === null || val === undefined) return "";
    const str = String(val);
    if (str.includes(",") || str.includes('"') || str.includes("\n") || str.includes("\r")) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
};

/**
 * Generates CSV data based on the requested report type
 */
const generateCSV = async (type = "incidents", query = {}) => {
    // Parse filters
    const dateFilter = analyticsService.getDashboardData ? {} : null; // checks for import validation
    
    if (type === "incidents") {
        const filters = { isActive: true };
        const parsedDates = {};
        if (query.startDate) parsedDates.$gte = new Date(query.startDate);
        if (query.endDate) {
            const end = new Date(query.endDate);
            end.setHours(23, 59, 59, 999);
            parsedDates.$lte = end;
        }
        if (Object.keys(parsedDates).length > 0) {
            filters.createdAt = parsedDates;
        }

        const incidents = await Incident.find(filters)
            .populate("team", "name")
            .populate("assignedTo", "name email")
            .populate("createdBy", "name email")
            .sort({ createdAt: -1 });

        const headers = [
            "Incident ID", "Title", "Description", "Severity", "Status",
            "Team", "Assigned To", "Created By", "Created At",
            "Acknowledged At", "Resolved At", "Closed At"
        ];
        
        let csv = headers.join(",") + "\n";
        incidents.forEach(inc => {
            const row = [
                inc._id,
                inc.title,
                inc.description,
                inc.severity,
                inc.status,
                inc.team ? inc.team.name : "",
                inc.assignedTo ? inc.assignedTo.name : "",
                inc.createdBy ? inc.createdBy.name : "",
                inc.createdAt ? inc.createdAt.toISOString() : "",
                inc.acknowledgedAt ? inc.acknowledgedAt.toISOString() : "",
                inc.resolvedAt ? inc.resolvedAt.toISOString() : "",
                inc.closedAt ? inc.closedAt.toISOString() : ""
            ];
            csv += row.map(escapeCSV).join(",") + "\n";
        });
        return csv;

    } else if (type === "escalations") {
        const filters = {};
        const parsedDates = {};
        if (query.startDate) parsedDates.$gte = new Date(query.startDate);
        if (query.endDate) {
            const end = new Date(query.endDate);
            end.setHours(23, 59, 59, 999);
            parsedDates.$lte = end;
        }
        if (Object.keys(parsedDates).length > 0) {
            filters.timestamp = parsedDates;
        }

        const histories = await EscalationHistory.find(filters)
            .populate({
                path: "incident",
                select: "title"
            })
            .populate("escalatedFrom", "name")
            .populate("escalatedTo", "name")
            .sort({ timestamp: -1 });

        const headers = [
            "History ID", "Incident ID", "Incident Title", "Escalation Level",
            "Escalated From", "Escalated To", "Reason", "Timestamp"
        ];

        let csv = headers.join(",") + "\n";
        histories.forEach(hist => {
            const row = [
                hist._id,
                hist.incident ? hist.incident._id : "",
                hist.incident ? hist.incident.title : "",
                hist.level,
                hist.escalatedFrom ? hist.escalatedFrom.name : "",
                hist.escalatedTo ? hist.escalatedTo.name : "",
                hist.reason,
                hist.timestamp ? hist.timestamp.toISOString() : ""
            ];
            csv += row.map(escapeCSV).join(",") + "\n";
        });
        return csv;

    } else if (type === "users") {
        const usersData = await analyticsService.getUserPerformance(query);
        const headers = [
            "User ID", "User Name", "Email", "Assigned Incidents", "Resolved Incidents", "Avg Resolution Time (seconds)"
        ];

        let csv = headers.join(",") + "\n";
        usersData.forEach(item => {
            const row = [
                item.user._id,
                item.user.name,
                item.user.email,
                item.assignedIncidents,
                item.resolvedIncidents,
                item.avgResolutionTime
            ];
            csv += row.map(escapeCSV).join(",") + "\n";
        });
        return csv;

    } else if (type === "teams") {
        const teamsData = await analyticsService.getTeamAnalytics(query);
        const headers = [
            "Team ID", "Team Name", "Incidents Handled", "Avg Resolution Time (seconds)", "Avg Acknowledgement Time (seconds)", "Escalations Received"
        ];

        let csv = headers.join(",") + "\n";
        teamsData.forEach(item => {
            const row = [
                item.team._id,
                item.team.name,
                item.incidentsHandled,
                item.avgResolutionTime,
                item.avgAcknowledgementTime,
                item.escalationsReceived
            ];
            csv += row.map(escapeCSV).join(",") + "\n";
        });
        return csv;
    }

    throw new Error(`Invalid report export type: ${type}`);
};

/**
 * Generates programmatic PDF operational analysis report using pdfkit
 */
const generatePDF = async (query = {}) => {
    // Fetch stats in parallel
    const [dashboardStats, teamStats, escalationStats] = await Promise.all([
        analyticsService.getDashboardData(query),
        analyticsService.getTeamAnalytics(query),
        analyticsService.getEscalationAnalytics(query)
    ]);

    const doc = new PDFDocument({ margin: 50 });

    // Formatting Helpers
    const formatDuration = (sec) => {
        if (!sec) return "0s";
        if (sec < 60) return `${sec}s`;
        const mins = Math.floor(sec / 60);
        const secs = sec % 60;
        if (mins < 60) return `${mins}m ${secs}s`;
        const hours = Math.floor(mins / 60);
        const rmins = mins % 60;
        return `${hours}h ${rmins}m`;
    };

    // --- Header ---
    doc.fillColor("#1e293b")
       .font("Helvetica-Bold")
       .fontSize(22)
       .text("SentinelOps Executive Incident Report", { align: "center" });
    
    doc.fillColor("#64748b")
       .font("Helvetica")
       .fontSize(10)
       .text(`Generated: ${new Date().toLocaleString()}`, { align: "center" });
    
    if (query.startDate || query.endDate) {
        const rangeText = `Date Filter Range: ${query.startDate || "Start"} to ${query.endDate || "End"}`;
        doc.text(rangeText, { align: "center" });
    }

    doc.moveDown(1);
    doc.strokeColor("#cbd5e1").lineWidth(1).moveTo(50, doc.y).lineTo(560, doc.y).stroke();
    doc.moveDown(1.5);

    // --- Section 1: Executive Summary ---
    doc.fillColor("#0f172a").font("Helvetica-Bold").fontSize(14).text("1. Executive Summary");
    doc.moveDown(0.5);

    const startY = doc.y;
    // Draw columns for quick stats
    doc.font("Helvetica-Bold").fontSize(10).fillColor("#475569");
    doc.text("Incident Volume", 50, startY);
    doc.font("Helvetica").fontSize(9).fillColor("#0f172a");
    doc.text(`Total Incidents: ${dashboardStats.totalIncidents}`, 50, startY + 15);
    doc.text(`Open Incidents: ${dashboardStats.openIncidents}`, 50, startY + 28);
    doc.text(`Resolved Incidents: ${dashboardStats.resolvedIncidents}`, 50, startY + 41);
    doc.text(`Critical (P1) Incidents: ${dashboardStats.criticalIncidents}`, 50, startY + 54);

    doc.font("Helvetica-Bold").fontSize(10).fillColor("#475569");
    doc.text("Response Times", 230, startY);
    doc.font("Helvetica").fontSize(9).fillColor("#0f172a");
    doc.text(`MTTA (Mean Time To Ack): ${formatDuration(dashboardStats.mtta)}`, 230, startY + 15);
    doc.text(`MTTR (Mean Time To Resolve): ${formatDuration(dashboardStats.mttr)}`, 230, startY + 28);

    doc.font("Helvetica-Bold").fontSize(10).fillColor("#475569");
    doc.text("Escalation Engine Stats", 410, startY);
    doc.font("Helvetica").fontSize(9).fillColor("#0f172a");
    doc.text(`Total Escalations: ${escalationStats.totalEscalations}`, 410, startY + 15);
    doc.text(`Active Escalations: ${dashboardStats.activeEscalations}`, 410, startY + 28);
    doc.text(`Avg Escalation Level: ${escalationStats.averageEscalationLevel}`, 410, startY + 41);

    doc.y = startY + 75;
    doc.moveDown(1.5);

    // --- Section 2: Severity Distribution ---
    doc.fillColor("#0f172a").font("Helvetica-Bold").fontSize(14).text("2. Severity & Status Distributions");
    doc.moveDown(0.5);
    
    const startY2 = doc.y;
    doc.font("Helvetica-Bold").fontSize(10).fillColor("#475569");
    doc.text("By Severity", 50, startY2);
    doc.font("Helvetica").fontSize(9).fillColor("#0f172a");
    doc.text(`Critical (P1): ${dashboardStats.incidentsBySeverity.P1}`, 50, startY2 + 15);
    doc.text(`High (P2): ${dashboardStats.incidentsBySeverity.P2}`, 50, startY2 + 28);
    doc.text(`Medium (P3): ${dashboardStats.incidentsBySeverity.P3}`, 50, startY2 + 41);
    doc.text(`Low (P4): ${dashboardStats.incidentsBySeverity.P4}`, 50, startY2 + 54);

    doc.font("Helvetica-Bold").fontSize(10).fillColor("#475569");
    doc.text("By Operational Status", 230, startY2);
    doc.font("Helvetica").fontSize(9).fillColor("#0f172a");
    doc.text(`Triggered: ${dashboardStats.incidentsByStatus.Triggered}`, 230, startY2 + 15);
    doc.text(`Acknowledged: ${dashboardStats.incidentsByStatus.Acknowledged}`, 230, startY2 + 28);
    doc.text(`Investigating: ${dashboardStats.incidentsByStatus.Investigating}`, 230, startY2 + 41);
    doc.text(`Resolved: ${dashboardStats.incidentsByStatus.Resolved}`, 230, startY2 + 54);
    doc.text(`Closed: ${dashboardStats.incidentsByStatus.Closed}`, 230, startY2 + 67);

    doc.y = startY2 + 85;
    doc.moveDown(1.5);

    // --- Section 3: Escalation Metrics Breakdown ---
    doc.fillColor("#0f172a").font("Helvetica-Bold").fontSize(14).text("3. Escalations Breakdown");
    doc.moveDown(0.5);

    let levelBreakdown = "";
    Object.keys(escalationStats.escalationsByLevel).sort().forEach(lvl => {
        levelBreakdown += `Level ${lvl}: ${escalationStats.escalationsByLevel[lvl]} times | `;
    });
    if (levelBreakdown) {
        levelBreakdown = levelBreakdown.slice(0, -3);
    } else {
        levelBreakdown = "No escalations recorded in this period.";
    }

    doc.font("Helvetica").fontSize(9).fillColor("#0f172a");
    doc.text(`Total Escalation Logs Generated: ${escalationStats.totalEscalations}`);
    doc.text(`Average Escalation Hierarchy Depth: ${escalationStats.averageEscalationLevel}`);
    doc.text(`Frequency by Level: ${levelBreakdown}`);

    doc.moveDown(2);

    // --- Section 4: Team Performance Details ---
    doc.fillColor("#0f172a").font("Helvetica-Bold").fontSize(14).text("4. Team Performance Summary");
    doc.moveDown(0.5);

    // Draw table headers
    const tableHeaderY = doc.y;
    doc.font("Helvetica-Bold").fontSize(9).fillColor("#475569");
    doc.text("Team Name", 50, tableHeaderY);
    doc.text("Handled", 220, tableHeaderY);
    doc.text("Avg MTTA", 280, tableHeaderY);
    doc.text("Avg MTTR", 360, tableHeaderY);
    doc.text("Escalations", 440, tableHeaderY);

    doc.strokeColor("#cbd5e1").lineWidth(0.5).moveTo(50, tableHeaderY + 12).lineTo(560, tableHeaderY + 12).stroke();

    let currentY = tableHeaderY + 18;
    doc.font("Helvetica").fontSize(8).fillColor("#0f172a");

    if (teamStats.length === 0) {
        doc.text("No team records found matching selection filters.", 50, currentY);
    } else {
        teamStats.forEach(t => {
            // Check if page overflow
            if (currentY > 730) {
                doc.addPage();
                currentY = 50;
            }
            doc.text(t.team.name, 50, currentY);
            doc.text(t.incidentsHandled.toString(), 220, currentY);
            doc.text(formatDuration(t.avgAcknowledgementTime), 280, currentY);
            doc.text(formatDuration(t.avgResolutionTime), 360, currentY);
            doc.text(t.escalationsReceived.toString(), 440, currentY);
            currentY += 16;
        });
    }

    // End Document
    doc.end();
    return doc;
};

module.exports = {
    generateCSV,
    generatePDF
};
