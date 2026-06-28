const express = require("express");
const {
    getServices,
    getService,
    createService,
    updateService,
    deleteService
} = require("../controllers/serviceController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(protect);

router.get("/", getServices);
router.get("/:id", getService);
router.post("/", authorize("Admin", "Manager"), createService);
router.put("/:id", authorize("Admin", "Manager"), updateService);
router.delete("/:id", authorize("Admin", "Manager"), deleteService);

module.exports = router;
