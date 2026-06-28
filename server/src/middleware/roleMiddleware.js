/**
 * Middleware to authorize access based on user roles
 * @param {...string} allowedRoles - The roles that are permitted to access this route
 */
const authorize = (...allowedRoles) => {
    return (req, res, next) => {
        // Ensure req.user exists (authMiddleware must run before this)
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized: User not authenticated"
            });
        }

        // Verify if user's role is allowed
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `Forbidden: Role '${req.user.role}' does not have permission to access this resource`
            });
        }

        next();
    };
};

module.exports = {
    authorize
};
