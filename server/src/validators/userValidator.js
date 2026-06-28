const { param, body, validationResult } = require("express-validator");
const ROLES = require("../constants/roles");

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
        .withMessage("Invalid user ID format"),
    validate
];

/**
 * Validates the request body for updates
 */
const validateUpdate = [
    body("name")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Name cannot be empty"),
    body("role")
        .optional()
        .isIn(Object.values(ROLES))
        .withMessage(`Role must be one of: ${Object.values(ROLES).join(", ")}`),
    body("avatar")
        .optional()
        .isString()
        .withMessage("Avatar must be a string"),
    body("isActive")
        .optional()
        .isBoolean()
        .withMessage("isActive must be a boolean"),
    validate
];

module.exports = {
    validateId,
    validateUpdate
};
