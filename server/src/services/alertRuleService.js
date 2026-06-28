const AlertRule = require("../models/AlertRule");

/**
 * Create a new Alert Rule
 * @param {Object} data - Alert rule details
 * @returns {Promise<Object>} The created alert rule document
 */
const createRule = async (data) => {
    const { name, condition, severity, team, autoCreateIncident, isActive } = data;

    const rule = new AlertRule({
        name,
        condition,
        severity,
        team,
        autoCreateIncident: autoCreateIncident !== undefined ? autoCreateIncident : true,
        isActive: isActive !== undefined ? isActive : true
    });

    return await rule.save();
};

/**
 * Get all Alert Rules with optional filters
 * @param {Object} query - Query filters
 * @returns {Promise<Array>} List of alert rules
 */
const getRules = async (query = {}) => {
    const filter = {};
    if (query.severity) filter.severity = query.severity;
    if (query.team) filter.team = query.team;
    if (query.isActive !== undefined) filter.isActive = query.isActive === "true";

    return await AlertRule.find(filter).populate("team", "name");
};

/**
 * Get Alert Rule by ID
 * @param {string} id - Alert rule ID
 * @returns {Promise<Object>} The alert rule document
 */
const getRuleById = async (id) => {
    const rule = await AlertRule.findById(id).populate("team", "name");
    if (!rule) {
        const error = new Error("Alert Rule not found");
        error.statusCode = 404;
        throw error;
    }
    return rule;
};

/**
 * Update an Alert Rule
 * @param {string} id - Alert rule ID
 * @param {Object} data - Update data
 * @returns {Promise<Object>} The updated alert rule document
 */
const updateRule = async (id, data) => {
    const rule = await AlertRule.findById(id);
    if (!rule) {
        const error = new Error("Alert Rule not found");
        error.statusCode = 404;
        throw error;
    }

    const allowedFields = ["name", "condition", "severity", "team", "autoCreateIncident", "isActive"];
    allowedFields.forEach(field => {
        if (data[field] !== undefined) {
            rule[field] = data[field];
        }
    });

    return await rule.save();
};

/**
 * Delete an Alert Rule
 * @param {string} id - Alert rule ID
 * @returns {Promise<Object>} The deleted alert rule document
 */
const deleteRule = async (id) => {
    const rule = await AlertRule.findByIdAndDelete(id);
    if (!rule) {
        const error = new Error("Alert Rule not found");
        error.statusCode = 404;
        throw error;
    }
    return rule;
};

module.exports = {
    createRule,
    getRules,
    getRuleById,
    updateRule,
    deleteRule
};
