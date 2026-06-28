const alertRuleService = require("../services/alertRuleService");

/**
 * Create a new Alert Rule
 * POST /api/v1/integrations/rules
 */
const createRule = async (req, res, next) => {
    try {
        const rule = await alertRuleService.createRule(req.body);
        return res.status(201).json({
            success: true,
            message: "Alert rule created successfully",
            data: { rule }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get all Alert Rules
 * GET /api/v1/integrations/rules
 */
const getRules = async (req, res, next) => {
    try {
        const rules = await alertRuleService.getRules(req.query);
        return res.status(200).json({
            success: true,
            message: "Alert rules retrieved successfully",
            data: { rules }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get single Alert Rule details
 * GET /api/v1/integrations/rules/:id
 */
const getRule = async (req, res, next) => {
    try {
        const rule = await alertRuleService.getRuleById(req.params.id);
        return res.status(200).json({
            success: true,
            message: "Alert rule retrieved successfully",
            data: { rule }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update an Alert Rule
 * PUT /api/v1/integrations/rules/:id
 */
const updateRule = async (req, res, next) => {
    try {
        const rule = await alertRuleService.updateRule(req.params.id, req.body);
        return res.status(200).json({
            success: true,
            message: "Alert rule updated successfully",
            data: { rule }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Delete an Alert Rule
 * DELETE /api/v1/integrations/rules/:id
 */
const deleteRule = async (req, res, next) => {
    try {
        const rule = await alertRuleService.deleteRule(req.params.id);
        return res.status(200).json({
            success: true,
            message: "Alert rule deleted successfully",
            data: { rule }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createRule,
    getRules,
    getRule,
    updateRule,
    deleteRule
};
