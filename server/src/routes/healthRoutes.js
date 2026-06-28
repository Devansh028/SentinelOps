const express = require("express");

const router = express.Router();

router.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        service: "SentinelOps API",
        status: "healthy",
        timestamp: new Date()
    });
});

module.exports = router;