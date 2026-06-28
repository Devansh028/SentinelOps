require("dotenv").config();
const http = require("http");
const app = require("./app");
const connectDB = require("./config/db");
const { initSocket } = require("./sockets");
const { startWorkers } = require("./jobs");

const PORT = process.env.PORT || 5000;

// Connect to MongoDB Database
connectDB();

// Create HTTP Server
const server = http.createServer(app);

// Initialize Socket.IO
initSocket(server);

// Start BullMQ Background Workers
startWorkers();

// Start listening on port
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});