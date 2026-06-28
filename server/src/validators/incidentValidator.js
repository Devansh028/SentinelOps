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
        .withMessage("Invalid incident ID format"),
    validate
];

/**
 * Validates payload for creating a new incident
 */
const validateCreate = [
    body("title")
        .trim()
        .notEmpty()
        .withMessage("Title is required"),
    body("description")
        .trim()
        .notEmpty()
        .withMessage("Description is required"),
    body("severity")
        .isIn(["P1", "P2", "P3", "P4"])
        .withMessage("Severity must be one of P1, P2, P3, or P4"),
    body("team")
        .optional()
        .isMongoId()
        .withMessage("Team must be a valid Mongo ID"),
    body("tags")
        .optional()
        .isArray()
        .withMessage("Tags must be an array of strings"),
    body("affectedServices")
        .optional()
        .isArray()
        .withMessage("Affected services must be an array of strings"),
    validate
];

/**
 * Validates payload for updating an existing incident
 */
const validateUpdate = [
    body("title")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Title cannot be empty"),
    body("description")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Description cannot be empty"),
    body("severity")
        .optional()
        .isIn(["P1", "P2", "P3", "P4"])
        .withMessage("Severity must be one of P1, P2, P3, or P4"),
    body("team")
        .optional()
        .isMongoId()
        .withMessage("Team must be a valid Mongo ID"),
    body("assignedTo")
        .optional()
        .isMongoId()
        .withMessage("assignedTo must be a valid Mongo ID"),
    validate
];

/**
 * Validates assignment payload
 */
const validateAssign = [
    body("assignedTo")
        .isMongoId()
        .withMessage("assignedTo is required and must be a valid Mongo ID"),
    validate
];

/**
 * Validates resolution payload fields
 */
const validateResolve = [
    body("rootCause")
        .trim()
        .notEmpty()
        .withMessage("Root cause description is required when resolving an incident"),
    body("resolutionNotes")
        .trim()
        .notEmpty()
        .withMessage("Resolution notes are required when resolving an incident"),
    validate
];

/**
 * Validates comment payload
 */
const validateComment = [
    body("comment")
        .trim()
        .notEmpty()
        .withMessage("Comment content is required"),
    validate
];

module.exports = {
    validateId,
    validateCreate,
    validateUpdate,
    validateAssign,
    validateResolve,
    validateComment
};
