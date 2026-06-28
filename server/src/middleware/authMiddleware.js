const jwt = require("jsonwebtoken");
const User = require("../models/User");

/**
 * Middleware to protect routes and verify JWT Bearer token
 */
const protect = async (req, res, next) => {
    let token;

    // Check if authorization header exists and starts with Bearer
    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith("Bearer")
    ) {
        try {
            // Extract the token
            token = req.headers.authorization.split(" ")[1];

            // Verify JWT
            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET || "super_secret_sentinel_ops_key_2026"
            );

            // Fetch the user from database (never return password)
            const user = await User.findById(decoded.userId).select("-password");

            // If user doesn't exist
            if (!user) {
                return res.status(401).json({
                    success: false,
                    message: "User not found or token is invalid"
                });
            }

            // If user exists but is deactivated
            if (!user.isActive) {
                return res.status(403).json({
                    success: false,
                    message: "User account is deactivated"
                });
            }

            // Attach user to req.user
            req.user = user;
            return next();
        } catch (error) {
            // Handle token expiration or signature mismatches
            return res.status(401).json({
                success: false,
                message: "Not authorized, token verification failed"
            });
        }
    }

    // If no token was found
    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Not authorized, no token provided"
        });
    }
};

module.exports = {
    protect
};
