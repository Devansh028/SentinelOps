const errorHandler = (
    err,
    req,
    res,
    next
) => {
    // Print full stack trace for development/debugging
    console.error("API Error occurred:", err);

    res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || "Server Error"
    });
};

module.exports = errorHandler;