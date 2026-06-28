const express = require("express");
const { 
    getStatus,
    getStatusServices,
    getStatusHistory,
    getStatusUptime
} = require("../controllers/statusController");

const router = express.Router();

router.get("/", getStatus);
router.get("/services", getStatusServices);
router.get("/history", getStatusHistory);
router.get("/uptime", getStatusUptime);

module.exports = router;
