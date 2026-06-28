const authService = require("../services/authService");

/**
 * Handle POST /register
 * Register a new user
 */
const register = async (req, res, next) => {
    try {
        const result = await authService.registerUser(req.body);
        
        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Handle POST /login
 * Authenticate user and return token
 */
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const result = await authService.loginUser(email, password);

        return res.status(200).json({
            success: true,
            message: "User logged in successfully",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Handle GET /me
 * Retrieve the current user's profile
 */
const getMe = async (req, res, next) => {
    try {
        // req.user is attached by authMiddleware
        const user = await authService.getCurrentUser(req.user._id);

        return res.status(200).json({
            success: true,
            message: "User profile retrieved successfully",
            data: { user }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    register,
    login,
    getMe
};
