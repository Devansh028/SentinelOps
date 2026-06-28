const { body, param, validationResult } = require("express-validator");
const Team = require("../models/Team");
const User = require("../models/User");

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
        .withMessage("Invalid ID format"),
    validate
];

/**
 * Helper to perform deep level arrays checks (duplicates, sequential levels, and valid active users)
 */
const validatePolicyLevels = async (levels) => {
    if (!Array.isArray(levels) || levels.length === 0) {
        throw new Error("Levels must be a non-empty array");
    }

    const levelNumbers = levels.map(l => l.level);
    
    // Assert level numbers are sequential positive integers starting at 1
    const sorted = [...levelNumbers].sort((a, b) => a - b);
    for (let i = 0; i < sorted.length; i++) {
        if (sorted[i] !== i + 1) {
            throw new Error("Levels must be sequential positive integers starting from 1 (e.g. 1, 2, 3...)");
        }
    }

    // Ensure no duplicate levels
    const levelSet = new Set(levelNumbers);
    if (levelSet.size !== levelNumbers.length) {
        throw new Error("Duplicate level numbers are not allowed");
    }

    // Check individual levels
    for (const lvl of levels) {
        if (typeof lvl.level !== "number" || lvl.level < 1) {
            throw new Error("Each level number must be a positive integer");
        }
        if (typeof lvl.timeoutMinutes !== "number" || lvl.timeoutMinutes < 1) {
            throw new Error(`Timeout duration in minutes for level ${lvl.level} must be a positive integer`);
        }
        if (!Array.isArray(lvl.users) || lvl.users.length === 0) {
            throw new Error(`Users list for level ${lvl.level} must be a non-empty array`);
        }

        // Duplicates within the level users list
        const usersSet = new Set(lvl.users.map(u => u.toString()));
        if (usersSet.size !== lvl.users.length) {
            throw new Error(`Duplicate users are not allowed in level ${lvl.level}`);
        }

        // Validate user existences
        for (const userId of lvl.users) {
            const userExists = await User.exists({ _id: userId, isActive: true });
            if (!userExists) {
                throw new Error(`User ID ${userId} listed in level ${lvl.level} does not exist or is deactivated`);
            }
        }
    }
    return true;
};

/**
 * Validates payload for creating a new escalation policy
 */
const validateCreate = [
    body("name")
        .trim()
        .notEmpty()
        .withMessage("Policy name is required"),
    body("team")
        .isMongoId()
        .withMessage("Team ID must be a valid Mongo ID")
        .custom(async (value) => {
            const team = await Team.findById(value);
            if (!team || !team.isActive) {
                throw new Error("Team not found or is inactive");
            }
            return true;
        }),
    body("levels")
        .isArray({ min: 1 })
        .withMessage("Levels must be a non-empty array")
        .custom(async (levels) => {
            await validatePolicyLevels(levels);
            return true;
        }),
    validate
];

/**
 * Validates payload for updating an existing escalation policy
 */
const validateUpdate = [
    body("name")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Policy name cannot be empty"),
    body("team")
        .optional()
        .isMongoId()
        .withMessage("Team ID must be a valid Mongo ID")
        .custom(async (value) => {
            const team = await Team.findById(value);
            if (!team || !team.isActive) {
                throw new Error("Team not found or is inactive");
            }
            return true;
        }),
    body("isActive")
        .optional()
        .isBoolean()
        .withMessage("isActive must be a boolean value"),
    body("levels")
        .optional()
        .isArray({ min: 1 })
        .withMessage("Levels must be a non-empty array")
        .custom(async (levels) => {
            await validatePolicyLevels(levels);
            return true;
        }),
    validate
];

module.exports = {
    validateId,
    validateCreate,
    validateUpdate
};
