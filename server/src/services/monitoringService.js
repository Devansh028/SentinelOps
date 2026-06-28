const MonitoringSource = require("../models/MonitoringSource");
const IncomingAlert = require("../models/IncomingAlert");
const AlertRule = require("../models/AlertRule");

/**
 * Create a new monitoring source
 * @param {Object} data - Source details
 * @param {string} creatorId - Creator user ID
 * @returns {Promise<Object>} The created source document
 */
const createSource = async (data, creatorId) => {
    const { name, provider, webhookSecret, isActive } = data;

    const source = new MonitoringSource({
        name,
        provider,
        webhookSecret,
        isActive: isActive !== undefined ? isActive : true,
        createdBy: creatorId
    });

    return await source.save();
};

/**
 * Get all monitoring sources with optional filters
 * @param {Object} query - Query parameters
 * @returns {Promise<Array>} List of sources
 */
const getSources = async (query = {}) => {
    const filter = {};
    if (query.provider) filter.provider = query.provider;
    if (query.isActive !== undefined) filter.isActive = query.isActive === "true";

    return await MonitoringSource.find(filter).populate("createdBy", "name email");
};

/**
 * Get monitoring source by ID
 * @param {string} id - Source ID
 * @returns {Promise<Object>} The source document
 */
const getSourceById = async (id) => {
    const source = await MonitoringSource.findById(id).populate("createdBy", "name email");
    if (!source) {
        const error = new Error("Monitoring source not found");
        error.statusCode = 404;
        throw error;
    }
    return source;
};

/**
 * Update monitoring source details
 * @param {string} id - Source ID
 * @param {Object} data - Update data
 * @returns {Promise<Object>} The updated source document
 */
const updateSource = async (id, data) => {
    const source = await MonitoringSource.findById(id);
    if (!source) {
        const error = new Error("Monitoring source not found");
        error.statusCode = 404;
        throw error;
    }

    const allowedFields = ["name", "provider", "webhookSecret", "isActive"];
    allowedFields.forEach(field => {
        if (data[field] !== undefined) {
            source[field] = data[field];
        }
    });

    return await source.save();
};

/**
 * Soft delete monitoring source (setting isActive: false)
 * @param {string} id - Source ID
 * @returns {Promise<Object>} The modified source document
 */
const deleteSource = async (id) => {
    const source = await MonitoringSource.findById(id);
    if (!source) {
        const error = new Error("Monitoring source not found");
        error.statusCode = 404;
        throw error;
    }

    source.isActive = false;
    return await source.save();
};

/**
 * Process webhooks and alert matching logic
 * @param {string} provider - Prometheus, Grafana, Custom
 * @param {Object} payload - Webhook payload object
 * @param {string} secret - Authorization secret key
 * @returns {Promise<Array>} List of processed incoming alerts and created incidents
 */
const receiveWebhook = async (provider, payload, secret) => {
    // 1. Authenticate source
    const source = await MonitoringSource.findOne({ provider, webhookSecret: secret, isActive: true });
    if (!source) {
        const error = new Error("Unauthorized: Invalid webhook secret or source is inactive");
        error.statusCode = 401;
        throw error;
    }

    // 2. Parse alerts based on provider format
    let parsedAlerts = [];
    if (provider === "Prometheus") {
        if (payload && Array.isArray(payload.alerts)) {
            parsedAlerts = payload.alerts.map(alert => {
                const summary = alert.annotations?.summary || "";
                const desc = alert.annotations?.description || "";
                const combinedMessage = [summary, desc].filter(Boolean).join(" - ");
                return {
                    title: alert.labels?.alertname || alert.annotations?.summary || "Prometheus Alert",
                    message: combinedMessage || alert.labels?.alertname || "",
                    severity: alert.labels?.severity || "P3",
                    raw: alert
                };
            });
        } else if (payload) {
            const summary = payload.commonAnnotations?.summary || "";
            const desc = payload.commonAnnotations?.description || "";
            const combinedMessage = [summary, desc].filter(Boolean).join(" - ");
            parsedAlerts.push({
                title: payload.commonLabels?.alertname || "Prometheus Alert",
                message: combinedMessage || "",
                severity: payload.commonLabels?.severity || "P3",
                raw: payload
            });
        }
    } else if (provider === "Grafana") {
        if (payload && Array.isArray(payload.alerts)) {
            parsedAlerts = payload.alerts.map(alert => ({
                title: alert.labels?.alertname || alert.annotations?.summary || payload.title || "Grafana Alert",
                message: alert.annotations?.description || alert.annotations?.summary || payload.message || "",
                severity: alert.labels?.severity || "P3",
                raw: alert
            }));
        } else if (payload) {
            parsedAlerts.push({
                title: payload.title || "Grafana Alert",
                message: payload.message || "",
                severity: "P3",
                raw: payload
            });
        }
    } else { // Custom or generic provider
        parsedAlerts.push({
            title: payload.title || "Custom Alert",
            message: payload.message || payload.description || "",
            severity: payload.severity || "P3",
            raw: payload
        });
    }

    const processedResults = [];
    const incidentService = require("./incidentService");

    // 3. Process each alert for duplication and rules
    for (const parsed of parsedAlerts) {
        const { title, message, severity, raw } = parsed;

        // Deduplication Check (same title and source within a 5-minute window)
        const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
        const duplicate = await IncomingAlert.findOne({
            source: source._id,
            title,
            createdAt: { $gte: fiveMinutesAgo }
        });

        let incomingStatus = "Received";
        let incidentCreated = null;

        if (duplicate) {
            incomingStatus = "Ignored";
        } else {
            // Rule pattern matching (case-insensitive check)
            const activeRules = await AlertRule.find({ isActive: true });
            let matchedRule = null;
            
            for (const rule of activeRules) {
                const cond = rule.condition.toLowerCase();
                const titleMatch = title.toLowerCase().includes(cond);
                const messageMatch = message && message.toLowerCase().includes(cond);
                let rawMatch = false;
                if (raw) {
                    const rawStr = JSON.stringify(raw).toLowerCase();
                    rawMatch = rawStr.includes(cond);
                }
                if (titleMatch || messageMatch || rawMatch) {
                    matchedRule = rule;
                    break;
                }
            }

            if (matchedRule) {
                if (matchedRule.autoCreateIncident) {
                    incomingStatus = "Processed";
                    try {
                        incidentCreated = await incidentService.createIncident({
                            title,
                            description: message || `Monitoring Alert auto-created by Alert Rule: ${matchedRule.name}`,
                            severity: matchedRule.severity,
                            team: matchedRule.team
                        }, source.createdBy);
                    } catch (err) {
                        console.error("[MonitoringService] Auto incident creation failed:", err.message);
                    }
                }
            }
        }

        // Store incoming alert log
        const alertLog = new IncomingAlert({
            source: source._id,
            provider: source.provider,
            severity,
            title,
            message,
            payload: raw,
            status: incomingStatus
        });

        await alertLog.save();

        processedResults.push({
            alert: alertLog,
            incident: incidentCreated
        });
    }

    return processedResults;
};

/**
 * Get all alerts with sorting and filtering
 */
const getAlerts = async (query = {}) => {
    const filter = {};
    if (query.source) filter.source = query.source;
    if (query.provider) filter.provider = query.provider;
    if (query.status) filter.status = query.status;

    return await IncomingAlert.find(filter)
        .populate("source", "name provider")
        .sort({ createdAt: -1 });
};

/**
 * Get single alert details
 */
const getAlertById = async (id) => {
    const alert = await IncomingAlert.findById(id).populate("source", "name provider");
    if (!alert) {
        const error = new Error("Alert log not found");
        error.statusCode = 404;
        throw error;
    }
    return alert;
};

/**
 * Fetch Monitoring Statistics
 */
const getMonitoringStats = async () => {
    const totalSources = await MonitoringSource.countDocuments();
    const totalAlerts = await IncomingAlert.countDocuments();
    const processedAlerts = await IncomingAlert.countDocuments({ status: "Processed" });
    const incidentsCreated = processedAlerts;

    const providerCounts = await IncomingAlert.aggregate([
        { $group: { _id: "$provider", count: { $sum: 1 } } }
    ]);

    const alertsByProvider = {
        Prometheus: 0,
        Grafana: 0,
        Datadog: 0,
        Custom: 0
    };

    providerCounts.forEach(group => {
        if (group._id && alertsByProvider[group._id] !== undefined) {
            alertsByProvider[group._id] = group.count;
        }
    });

    return {
        totalSources,
        totalAlerts,
        processedAlerts,
        incidentsCreated,
        alertsByProvider
    };
};

module.exports = {
    createSource,
    getSources,
    getSourceById,
    updateSource,
    deleteSource,
    receiveWebhook,
    getAlerts,
    getAlertById,
    getMonitoringStats
};
