const { param, query, validationResult } = require("express-validator");

/**
 * Common validation result checker to return standard error response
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
 * Validates that the id URL parameter is a valid Mongo ObjectId
 */
const validateId = [
    param("id")
        .isMongoId()
        .withMessage("Invalid notification ID format"),
    validate
];

/**
 * Validates parameters for querying notifications
 */
const validateQuery = [
    query("page")
        .optional()
        .isInt({ min: 1 })
        .withMessage("Page must be a positive integer"),
    query("limit")
        .optional()
        .isInt({ min: 1 })
        .withMessage("Limit must be a positive integer"),
    query("isRead")
        .optional()
        .isBoolean()
        .withMessage("isRead filter must be a boolean"),
    validate
];

module.exports = {
    validateId,
    validateQuery
};
