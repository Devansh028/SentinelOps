const jwt = require("jsonwebtoken");

/**
 * Generate a JWT token containing the user's ID and role
 * @param {string} userId - The MongoDB ObjectId of the user
 * @param {string} role - The role of the user
 * @returns {string} The signed JWT token
 */
const generateToken = (userId, role) => {
    return jwt.sign(
        { userId, role },
        process.env.JWT_SECRET || "super_secret_sentinel_ops_key_2026",
        { expiresIn: "7d" }
    );
};

module.exports = generateToken;
