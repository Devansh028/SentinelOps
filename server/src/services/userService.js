const User = require("../models/User");

/**
 * Retrieve all users with searching, filtering, and pagination
 * @param {Object} query - The query parameters (?search, ?role, ?page, ?limit)
 * @returns {Promise<Object>} Object containing matched users and pagination details
 */
const getAllUsers = async (query) => {
    let { search, role, page = 1, limit = 10 } = query;

    // Convert pagination parameters to integers
    page = parseInt(page, 10);
    limit = parseInt(limit, 10);

    if (isNaN(page) || page <= 0) page = 1;
    if (isNaN(limit) || limit <= 0) limit = 10;

    const filter = {};

    // Filter by role
    if (role) {
        filter.role = role;
    }

    // Filter by active status
    if (query.isActive !== undefined && query.isActive !== "") {
        filter.isActive = query.isActive === "true";
    }

    // Search by name or email case-insensitively
    if (search) {
        const searchRegex = new RegExp(search, "i");
        filter.$or = [
            { name: searchRegex },
            { email: searchRegex }
        ];
    }

    // Fetch total matching user count for pagination pagination
    const total = await User.countDocuments(filter);
    const pages = Math.ceil(total / limit) || 1;
    const skip = (page - 1) * limit;

    // Fetch user documents excluding password
    const users = await User.find(filter)
        .select("-password")
        .skip(skip)
        .limit(limit);

    return {
        users,
        pagination: {
            total,
            page,
            limit,
            pages
        }
    };
};

/**
 * Retrieve a single user by MongoDB ID
 * @param {string} id - The MongoDB ObjectId of the user
 * @returns {Promise<Object>} The user document (sans password)
 */
const getUserById = async (id) => {
    const user = await User.findById(id).select("-password");
    if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }
    return user;
};

/**
 * Update a user profile with privilege escalation prevention
 * @param {string} id - User ID to update
 * @param {Object} updateData - Key-value pairs of fields to update
 * @param {Object} requestingUser - User object making the update request
 * @returns {Promise<Object>} The updated user profile
 */
const updateUser = async (id, updateData, requestingUser) => {
    const targetUser = await User.findById(id);
    if (!targetUser) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }

    // Privilege Escalation Prevention
    if (requestingUser.role !== "Admin") {
        // Manager cannot promote any user to Admin
        if (updateData.role === "Admin") {
            const error = new Error("Forbidden: Non-admin users cannot promote any user to Admin role");
            error.statusCode = 403;
            throw error;
        }

        // Manager cannot modify an Admin user
        if (targetUser.role === "Admin") {
            const error = new Error("Forbidden: Non-admin users cannot modify an Admin user");
            error.statusCode = 403;
            throw error;
        }
    }

    // Limit updates to allowed fields: name, role, avatar, isActive
    const allowedFields = ["name", "role", "avatar", "isActive"];
    allowedFields.forEach((field) => {
        if (updateData[field] !== undefined) {
            targetUser[field] = updateData[field];
        }
    });

    const updatedUser = await targetUser.save();
    
    // Convert to standard object and remove password field
    const userObject = updatedUser.toObject();
    delete userObject.password;

    return userObject;
};

/**
 * Soft delete a user by setting isActive to false
 * @param {string} id - User ID to deactivate
 * @returns {Promise<Object>} The deactivated user document
 */
const deleteUser = async (id) => {
    const user = await User.findById(id);
    if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }

    user.isActive = false;
    const updatedUser = await user.save();

    const userObject = updatedUser.toObject();
    delete userObject.password;

    return userObject;
};

module.exports = {
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser
};
