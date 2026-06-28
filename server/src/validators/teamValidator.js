const { param, body, validationResult } = require("express-validator");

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
        .withMessage("Invalid team ID format"),
    validate
];

/**
 * Validates request payload for creating a team
 */
const validateCreate = [
    body("name")
        .trim()
        .notEmpty()
        .withMessage("Team name is required"),
    body("description")
        .optional()
        .isString()
        .withMessage("Description must be a string"),
    body("teamLead")
        .optional()
        .isMongoId()
        .withMessage("Team lead must be a valid user ID"),
    validate
];

/**
 * Validates request payload for updating a team
 */
const validateUpdate = [
    body("name")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Team name cannot be empty"),
    body("description")
        .optional()
        .isString()
        .withMessage("Description must be a string"),
    body("teamLead")
        .optional()
        .isMongoId()
        .withMessage("Team lead must be a valid user ID"),
    validate
];

/**
 * Validates user ID when adding a member to a team
 */
const validateAddMember = [
    body("userId")
        .isMongoId()
        .withMessage("userId is required and must be a valid Mongo ID"),
    validate
];

/**
 * Validates team lead ID when assigning a lead
 */
const validateAssignLead = [
    body("teamLead")
        .isMongoId()
        .withMessage("teamLead ID is required and must be a valid Mongo ID"),
    validate
];

module.exports = {
    validateId,
    validateCreate,
    validateUpdate,
    validateAddMember,
    validateAssignLead
};
