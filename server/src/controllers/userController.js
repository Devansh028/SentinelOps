const userService = require("../services/userService");

/**
 * Get all users with pagination, filters, and searches
 * GET /api/v1/users
 */
const getUsers = async (req, res, next) => {
    try {
        const result = await userService.getAllUsers(req.query);
        return res.status(200).json({
            success: true,
            message: "Users retrieved successfully",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get a single user by ID
 * GET /api/v1/users/:id
 */
const getUser = async (req, res, next) => {
    try {
        const user = await userService.getUserById(req.params.id);
        return res.status(200).json({
            success: true,
            message: "User retrieved successfully",
            data: { user }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update a user profile
 * PUT /api/v1/users/:id
 */
const updateUser = async (req, res, next) => {
    try {
        const user = await userService.updateUser(req.params.id, req.body, req.user);
        return res.status(200).json({
            success: true,
            message: "User updated successfully",
            data: { user }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Soft delete a user
 * DELETE /api/v1/users/:id
 */
const deleteUser = async (req, res, next) => {
    try {
        const user = await userService.deleteUser(req.params.id);
        return res.status(200).json({
            success: true,
            message: "User deactivated successfully",
            data: { user }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getUsers,
    getUser,
    updateUser,
    deleteUser
};
