const { body, param, query, validationResult } = require("express-validator");

/**
 * Helper middleware to check validation results
 */
const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        const errorMsg = errors.array().map(err => err.msg).join(". ");
        return res.status(400).json({
            success: false,
            message: errorMsg
        });
    }
    next();
};

/**
 * Rules for creating a Monitoring Source
 */
const createSourceRules = [
    body("name")
        .trim()
        .notEmpty()
        .withMessage("Monitoring source name is required"),
    body("provider")
        .isIn(["Prometheus", "Grafana", "Datadog", "Custom"])
        .withMessage("Provider must be Prometheus, Grafana, Datadog, or Custom"),
    body("webhookSecret")
        .notEmpty()
        .withMessage("Webhook secret token is required"),
    body("isActive")
        .optional()
        .isBoolean()
        .withMessage("isActive must be a boolean"),
    validate
];

/**
 * Rules for updating a Monitoring Source
 */
const updateSourceRules = [
    param("id")
        .isMongoId()
        .withMessage("Invalid Source ID"),
    body("name")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Monitoring source name cannot be empty"),
    body("provider")
        .optional()
        .isIn(["Prometheus", "Grafana", "Datadog", "Custom"])
        .withMessage("Provider must be Prometheus, Grafana, Datadog, or Custom"),
    body("webhookSecret")
        .optional()
        .notEmpty()
        .withMessage("Webhook secret cannot be empty"),
    body("isActive")
        .optional()
        .isBoolean()
        .withMessage("isActive must be a boolean"),
    validate
];

/**
 * Rules for creating an Alert Rule
 */
const createRuleRules = [
    body("name")
        .trim()
        .notEmpty()
        .withMessage("Alert rule name is required"),
    body("condition")
        .notEmpty()
        .withMessage("Condition pattern is required"),
    body("severity")
        .isIn(["P1", "P2", "P3", "P4"])
        .withMessage("Severity mapping must be P1, P2, P3, or P4"),
    body("team")
        .isMongoId()
        .withMessage("Valid Team MongoDB ID is required"),
    body("autoCreateIncident")
        .optional()
        .isBoolean()
        .withMessage("autoCreateIncident must be a boolean"),
    body("isActive")
        .optional()
        .isBoolean()
        .withMessage("isActive must be a boolean"),
    validate
];

/**
 * Rules for updating an Alert Rule
 */
const updateRuleRules = [
    param("id")
        .isMongoId()
        .withMessage("Invalid Alert Rule ID"),
    body("name")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Alert rule name cannot be empty"),
    body("condition")
        .optional()
        .notEmpty()
        .withMessage("Condition pattern cannot be empty"),
    body("severity")
        .optional()
        .isIn(["P1", "P2", "P3", "P4"])
        .withMessage("Severity mapping must be P1, P2, P3, or P4"),
    body("team")
        .optional()
        .isMongoId()
        .withMessage("Invalid Team ID"),
    body("autoCreateIncident")
        .optional()
        .isBoolean()
        .withMessage("autoCreateIncident must be a boolean"),
    body("isActive")
        .optional()
        .isBoolean()
        .withMessage("isActive must be a boolean"),
    validate
];

/**
 * Rules for ID parameter validation
 */
const idParamRules = [
    param("id")
        .isMongoId()
        .withMessage("Invalid ID parameter"),
    validate
];

/**
 * Rules for provider parameter validation
 */
const providerParamRules = [
    param("provider")
        .isIn(["Prometheus", "Grafana", "Datadog", "Custom"])
        .withMessage("Invalid provider parameter. Must be Prometheus, Grafana, Datadog, or Custom"),
    validate
];

module.exports = {
    createSourceRules,
    updateSourceRules,
    createRuleRules,
    updateRuleRules,
    idParamRules,
    providerParamRules
};
