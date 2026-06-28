const { body, param, validationResult } = require("express-validator");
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
 * Check if the teamId parameter is a valid Mongo ID
 */
const validateTeamId = [
    param("teamId")
        .custom((value) => mongoose.Types.ObjectId.isValid(value))
        .withMessage("Invalid team ID format"),
    validate
];

/**
 * Validation rules for creating a schedule
 */
const validateScheduleCreate = [
    body("name")
        .trim()
        .notEmpty()
        .withMessage("Schedule name is required"),
    body("team")
        .notEmpty()
        .withMessage("Team reference is required")
        .custom((value) => mongoose.Types.ObjectId.isValid(value))
        .withMessage("Team must be a valid Mongo ID"),
    body("rotationType")
        .notEmpty()
        .withMessage("Rotation type is required")
        .isIn(["Daily", "Weekly", "Monthly"])
        .withMessage("Rotation type must be one of: Daily, Weekly, Monthly"),
    body("timezone")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Timezone cannot be empty"),
    body("isActive")
        .optional()
        .isBoolean()
        .withMessage("isActive must be a boolean"),
    validate
];

/**
 * Validation rules for updating a schedule
 */
const validateScheduleUpdate = [
    param("id")
        .custom((value) => mongoose.Types.ObjectId.isValid(value))
        .withMessage("Invalid ID format"),
    body("name")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Schedule name cannot be empty"),
    body("rotationType")
        .optional()
        .isIn(["Daily", "Weekly", "Monthly"])
        .withMessage("Rotation type must be one of: Daily, Weekly, Monthly"),
    body("timezone")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Timezone cannot be empty"),
    body("isActive")
        .optional()
        .isBoolean()
        .withMessage("isActive must be a boolean"),
    validate
];

/**
 * Validation rules for creating a rotation
 */
const validateRotationCreate = [
    body("schedule")
        .notEmpty()
        .withMessage("Schedule reference is required")
        .custom((value) => mongoose.Types.ObjectId.isValid(value))
        .withMessage("Schedule must be a valid Mongo ID"),
    body("user")
        .notEmpty()
        .withMessage("User reference is required")
        .custom((value) => mongoose.Types.ObjectId.isValid(value))
        .withMessage("User must be a valid Mongo ID"),
    body("position")
        .notEmpty()
        .withMessage("Position is required")
        .isIn(["Primary", "Secondary"])
        .withMessage("Position must be Primary or Secondary"),
    body("startDate")
        .notEmpty()
        .withMessage("Start date is required")
        .isISO8601()
        .withMessage("Start date must be a valid ISO 8601 date"),
    body("endDate")
        .notEmpty()
        .withMessage("End date is required")
        .isISO8601()
        .withMessage("End date must be a valid ISO 8601 date")
        .custom((value, { req }) => {
            if (new Date(value) <= new Date(req.body.startDate)) {
                throw new Error("End date must be after start date");
            }
            return true;
        }),
    body("isActive")
        .optional()
        .isBoolean()
        .withMessage("isActive must be a boolean"),
    validate
];

/**
 * Validation rules for updating a rotation
 */
const validateRotationUpdate = [
    param("id")
        .custom((value) => mongoose.Types.ObjectId.isValid(value))
        .withMessage("Invalid ID format"),
    body("user")
        .optional()
        .custom((value) => mongoose.Types.ObjectId.isValid(value))
        .withMessage("User must be a valid Mongo ID"),
    body("position")
        .optional()
        .isIn(["Primary", "Secondary"])
        .withMessage("Position must be Primary or Secondary"),
    body("startDate")
        .optional()
        .isISO8601()
        .withMessage("Start date must be a valid ISO 8601 date"),
    body("endDate")
        .optional()
        .isISO8601()
        .withMessage("End date must be a valid ISO 8601 date")
        .custom((value, { req }) => {
            const start = req.body.startDate || "";
            if (start && new Date(value) <= new Date(start)) {
                throw new Error("End date must be after start date");
            }
            return true;
        }),
    body("isActive")
        .optional()
        .isBoolean()
        .withMessage("isActive must be a boolean"),
    validate
];

/**
 * Validation rules for creating a swap request
 */
const validateSwapCreate = [
    body("rotation")
        .notEmpty()
        .withMessage("Rotation reference is required")
        .custom((value) => mongoose.Types.ObjectId.isValid(value))
        .withMessage("Rotation must be a valid Mongo ID"),
    body("targetUser")
        .notEmpty()
        .withMessage("Target user is required")
        .custom((value) => mongoose.Types.ObjectId.isValid(value))
        .withMessage("Target user must be a valid Mongo ID"),
    body("reason")
        .optional()
        .trim(),
    validate
];

module.exports = {
    validateId,
    validateTeamId,
    validateScheduleCreate,
    validateScheduleUpdate,
    validateRotationCreate,
    validateRotationUpdate,
    validateSwapCreate
};
