const User = require("../models/User");
const generateToken = require("../utils/generateToken");

/**
 * Register a new user
 * @param {Object} userData - User input data
 * @returns {Promise<Object>} Object containing user info (sans password) and JWT token
 */
const registerUser = async (userData) => {
    const { name, email, password, role, team, avatar } = userData;

    // Check for duplicate email
    const existingUser = await User.findOne({ email });
    if (existingUser) {
        const error = new Error("Email is already registered");
        error.statusCode = 409; // Conflict
        throw error;
    }

    // Create the user (pre-save hook hashes password)
    const user = await User.create({
        name,
        email,
        password,
        role,
        team,
        avatar
    });

    // Convert to object and delete password
    const userResponse = user.toObject();
    delete userResponse.password;

    // Generate JWT token
    const token = generateToken(user._id, user.role);

    return {
        user: userResponse,
        token
    };
};

/**
 * Log in an existing user
 * @param {string} email - User email address
 * @param {string} password - Raw user password
 * @returns {Promise<Object>} Object containing user info (sans password) and JWT token
 */
const loginUser = async (email, password) => {
    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
        const error = new Error("Invalid email or password");
        error.statusCode = 401; // Unauthorized
        throw error;
    }

    // Verify account is active
    if (!user.isActive) {
        const error = new Error("Your account has been deactivated. Please contact an administrator.");
        error.statusCode = 403; // Forbidden
        throw error;
    }

    // Compare passwords
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
        const error = new Error("Invalid email or password");
        error.statusCode = 401; // Unauthorized
        throw error;
    }

    // Convert to object and delete password
    const userResponse = user.toObject();
    delete userResponse.password;

    // Generate JWT token
    const token = generateToken(user._id, user.role);

    return {
        user: userResponse,
        token
    };
};

/**
 * Retrieve current user profile by ID
 * @param {string} userId - User's MongoDB ObjectId
 * @returns {Promise<Object>} Cleaned user document (sans password)
 */
const getCurrentUser = async (userId) => {
    const user = await User.findById(userId).select("-password");
    if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404; // Not Found
        throw error;
    }

    if (!user.isActive) {
        const error = new Error("User account is inactive");
        error.statusCode = 403; // Forbidden
        throw error;
    }

    return user;
};

module.exports = {
    registerUser,
    loginUser,
    getCurrentUser
};
