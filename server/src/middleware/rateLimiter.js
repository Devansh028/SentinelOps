const rateLimit = {};

/**
 * Clean and robust in-memory rate limiter for webhook requests.
 * Defaults to 60 requests per minute per IP.
 */
const webhookRateLimiter = (limit = 60, windowMs = 60 * 1000) => {
    return (req, res, next) => {
        const ip = req.ip || req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown";
        const now = Date.now();

        if (!rateLimit[ip]) {
            rateLimit[ip] = [];
        }

        // Remove requests older than the sliding window
        rateLimit[ip] = rateLimit[ip].filter(timestamp => now - timestamp < windowMs);

        if (rateLimit[ip].length >= limit) {
            return res.status(429).json({
                success: false,
                message: "Too many webhook requests from this IP. Please try again later."
            });
        }

        rateLimit[ip].push(now);
        next();
    };
};

module.exports = {
    webhookRateLimiter
};
