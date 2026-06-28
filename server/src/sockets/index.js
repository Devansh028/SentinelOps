const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

let ioInstance = null;
const onlineUsers = new Map(); // Map<userId, socketId>

/**
 * Initialize Socket.IO Server
 * @param {Object} server - HTTP Server instance
 * @returns {Object} Server instance
 */
const initSocket = (server) => {
    ioInstance = new Server(server, {
        cors: {
            origin: "*",
            methods: ["GET", "POST"]
        }
    });

    // Authenticate socket connection via JWT
    ioInstance.use(async (socket, next) => {
        try {
            // Get token from auth object or authorization headers
            const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization;
            if (!token) {
                return next(new Error("Authentication error: No token provided"));
            }

            // Remove Bearer prefix if it exists
            const cleanToken = token.startsWith("Bearer ") ? token.split(" ")[1] : token;

            // Verify JWT
            const decoded = jwt.verify(
                cleanToken,
                process.env.JWT_SECRET || "super_secret_sentinel_ops_key_2026"
            );

            // Verify user exists and is active
            const user = await User.findById(decoded.userId);
            if (!user || !user.isActive) {
                return next(new Error("Authentication error: User not found or deactivated"));
            }

            socket.user = user;
            next();
        } catch (error) {
            console.error("Socket authentication failed:", error.message);
            return next(new Error("Authentication error: Invalid token"));
        }
    });

    // Handle user connections
    ioInstance.on("connection", (socket) => {
        const userId = socket.user._id.toString();
        onlineUsers.set(userId, socket.id);
        
        console.log(`Socket Connected: User ${socket.user.name} (${userId})`);

        // 1. Join user-specific room for targeted notifications
        socket.join(`user:${userId}`);

        // 2. Join team room if user is assigned to one
        if (socket.user.team) {
            socket.join(`team:${socket.user.team.toString()}`);
        }

        // 3. Join role room to support broadcasts to Admins/Managers
        socket.join(`role:${socket.user.role}`);

        // Handle client disconnection
        socket.on("disconnect", () => {
            onlineUsers.delete(userId);
            console.log(`Socket Disconnected: User ${socket.user.name} (${userId})`);
        });
    });

    return ioInstance;
};

/**
 * Get active Socket.IO server instance
 * @returns {Object} Server instance
 */
const getIO = () => {
    return ioInstance;
};

/**
 * Get map of online users
 * @returns {Map} Map of userId to socketId
 */
const getOnlineUsers = () => {
    return onlineUsers;
};

module.exports = {
    initSocket,
    getIO,
    getOnlineUsers
};
