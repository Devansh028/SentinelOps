const redis = require("redis");

const connection = {
    host: process.env.REDIS_HOST || "127.0.0.1",
    port: parseInt(process.env.REDIS_PORT, 10) || 6379
};

// Diagnostic client to monitor Redis connectivity
const client = redis.createClient({
    url: `redis://${connection.host}:${connection.port}`
});

client.on("error", (err) => {
    console.error("Redis connection error:", err.message);
});

client.on("connect", () => {
    console.log("Redis connected successfully.");
});

// Asynchronously trigger connection
client.connect().catch((err) => {
    console.error("Redis connection failed:", err.message);
});

module.exports = {
    connection,
    client
};
