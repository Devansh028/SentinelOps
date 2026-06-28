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
 * Rules for creating an SLA Policy
 */
const createPolicyRules = [
    body("name")
        .trim()
        .notEmpty()
        .withMessage("SLA policy name is required"),
    body("severity")
        .isIn(["P1", "P2", "P3", "P4"])
        .withMessage("Severity must be one of P1, P2, P3, P4"),
    body("responseTimeMinutes")
        .isInt({ min: 1 })
        .withMessage("Response time must be an integer greater than 0"),
    body("resolutionTimeMinutes")
        .isInt({ min: 1 })
        .withMessage("Resolution time must be an integer greater than 0"),
    body("isActive")
        .optional()
        .isBoolean()
        .withMessage("isActive must be a boolean"),
    validate
];

/**
 * Rules for updating an SLA Policy
 */
const updatePolicyRules = [
    param("id")
        .isMongoId()
        .withMessage("Invalid SLA Policy ID"),
    body("name")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("SLA policy name cannot be empty"),
    body("severity")
        .optional()
        .isIn(["P1", "P2", "P3", "P4"])
        .withMessage("Severity must be one of P1, P2, P3, P4"),
    body("responseTimeMinutes")
        .optional()
        .isInt({ min: 1 })
        .withMessage("Response time must be an integer greater than 0"),
    body("resolutionTimeMinutes")
        .optional()
        .isInt({ min: 1 })
        .withMessage("Resolution time must be an integer greater than 0"),
    body("isActive")
        .optional()
        .isBoolean()
        .withMessage("isActive must be a boolean"),
    validate
];

/**
 * Rules for policy ID parameter validation
 */
const policyIdParamRules = [
    param("id")
        .isMongoId()
        .withMessage("Invalid SLA Policy ID"),
    validate
];

/**
 * Rules for incident ID parameter validation (used in tracking lookup)
 */
const incidentIdParamRules = [
    param("incidentId")
        .isMongoId()
        .withMessage("Invalid Incident ID"),
    validate
];

module.exports = {
    createPolicyRules,
    updatePolicyRules,
    policyIdParamRules,
    incidentIdParamRules
};
