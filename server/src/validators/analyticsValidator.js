const { query, validationResult } = require("express-validator");

/**
 * Helper middleware to check for validation errors and return consistent error response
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
 * Validation rules for standard analytics queries (dates & pagination)
 */
const validateAnalyticsQuery = [
    query("startDate")
        .optional()
        .isISO8601()
        .withMessage("startDate must be a valid ISO 8601 date (e.g. YYYY-MM-DD)"),
    query("endDate")
        .optional()
        .isISO8601()
        .withMessage("endDate must be a valid ISO 8601 date (e.g. YYYY-MM-DD)")
        .custom((value, { req }) => {
            if (req.query.startDate && value) {
                if (new Date(value) < new Date(req.query.startDate)) {
                    throw new Error("endDate cannot be before startDate");
                }
            }
            return true;
        }),
    query("page")
        .optional()
        .isInt({ min: 1 })
        .withMessage("page must be an integer greater than or equal to 1"),
    query("limit")
        .optional()
        .isInt({ min: 1 })
        .withMessage("limit must be an integer greater than or equal to 1"),
    validate
];

/**
 * Validation rules for dynamic trends query (adds interval validation)
 */
const validateTrendsQuery = [
    ...validateAnalyticsQuery.slice(0, -1), // Inherit date range rules without final validate middleware
    query("interval")
        .optional()
        .isIn(["daily", "weekly", "monthly", "yearly"])
        .withMessage("interval must be one of: daily, weekly, monthly, yearly"),
    validate
];

/**
 * Validation for export reports request
 */
const validateExportQuery = [
    ...validateAnalyticsQuery.slice(0, -1), // Date and pagination validators
    query("type")
        .optional()
        .isIn(["incidents", "escalations", "users", "teams"])
        .withMessage("Export type must be one of: incidents, escalations, users, teams"),
    validate
];

module.exports = {
    validateAnalyticsQuery,
    validateTrendsQuery,
    validateExportQuery
};
