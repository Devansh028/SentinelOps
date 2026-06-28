const { body, param, query, validationResult } = require("express-validator");
const mongoose = require("mongoose");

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
 * Check if the parameter is a valid Mongo ID
 */
const validateId = [
    param("id")
        .custom((value) => mongoose.Types.ObjectId.isValid(value))
        .withMessage("Invalid ID format"),
    validate
];

/**
 * Validation rules for creating a postmortem
 */
const validateCreate = [
    body("incident")
        .notEmpty()
        .withMessage("Incident reference is required")
        .custom((value) => mongoose.Types.ObjectId.isValid(value))
        .withMessage("Incident must be a valid Mongo ID"),
    body("title")
        .trim()
        .notEmpty()
        .withMessage("Title is required"),
    body("summary")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Summary cannot be empty"),
    body("rootCause")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Root cause cannot be empty"),
    body("impact")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Impact cannot be empty"),
    body("template")
        .optional()
        .isIn(["Infrastructure Failure", "Database Failure", "Deployment Failure", "Third-Party Outage", "Security Incident", "Custom"])
        .withMessage("Invalid template option"),
    body("lessonsLearned")
        .optional()
        .trim(),
    validate
];

/**
 * Validation rules for updating a postmortem draft
 */
const validateUpdate = [
    param("id")
        .custom((value) => mongoose.Types.ObjectId.isValid(value))
        .withMessage("Invalid ID format"),
    body("title")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Title cannot be empty"),
    body("summary")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Summary cannot be empty"),
    body("rootCause")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Root cause cannot be empty"),
    body("impact")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Impact cannot be empty"),
    body("lessonsLearned")
        .optional()
        .trim(),
    validate
];

/**
 * Validation for adding a contributor
 */
const validateContributor = [
    param("id")
        .custom((value) => mongoose.Types.ObjectId.isValid(value))
        .withMessage("Invalid ID format"),
    body("userId")
        .notEmpty()
        .withMessage("userId is required")
        .custom((value) => mongoose.Types.ObjectId.isValid(value))
        .withMessage("userId must be a valid Mongo ID"),
    validate
];

/**
 * Validation for creating an action item
 */
const validateActionItemCreate = [
    param("id")
        .custom((value) => mongoose.Types.ObjectId.isValid(value))
        .withMessage("Invalid ID format"),
    body("title")
        .trim()
        .notEmpty()
        .withMessage("Action item title is required"),
    body("description")
        .optional()
        .trim(),
    body("owner")
        .notEmpty()
        .withMessage("Action item owner is required")
        .custom((value) => mongoose.Types.ObjectId.isValid(value))
        .withMessage("Action item owner must be a valid Mongo ID"),
    body("dueDate")
        .notEmpty()
        .withMessage("Action item due date is required")
        .isISO8601()
        .withMessage("Action item due date must be a valid ISO 8601 date"),
    validate
];

/**
 * Validation for updating an action item
 */
const validateActionItemUpdate = [
    param("id")
        .custom((value) => mongoose.Types.ObjectId.isValid(value))
        .withMessage("Invalid ID format"),
    param("actionItemId")
        .custom((value) => mongoose.Types.ObjectId.isValid(value))
        .withMessage("Invalid actionItemId format"),
    body("title")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Action item title cannot be empty"),
    body("description")
        .optional()
        .trim(),
    body("owner")
        .optional()
        .custom((value) => mongoose.Types.ObjectId.isValid(value))
        .withMessage("Action item owner must be a valid Mongo ID"),
    body("dueDate")
        .optional()
        .isISO8601()
        .withMessage("Action item due date must be a valid ISO 8601 date"),
    body("status")
        .optional()
        .isIn(["Open", "InProgress", "Completed", "Blocked"])
        .withMessage("Action item status must be one of: Open, InProgress, Completed, Blocked"),
    validate
];

module.exports = {
    validateId,
    validateCreate,
    validateUpdate,
    validateContributor,
    validateActionItemCreate,
    validateActionItemUpdate
};
