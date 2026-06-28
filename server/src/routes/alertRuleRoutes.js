const express = require("express");
const {
    createRule,
    getRules,
    getRule,
    updateRule,
    deleteRule
} = require("../controllers/alertRuleController");
const { authorize } = require("../middleware/roleMiddleware");
const {
    createRuleRules,
    updateRuleRules,
    idParamRules
} = require("../validators/monitoringValidator");

const router = express.Router();

router.post("/", authorize("Admin", "Manager"), createRuleRules, createRule);
router.get("/", getRules);
router.get("/:id", idParamRules, getRule);
router.put("/:id", authorize("Admin", "Manager"), updateRuleRules, updateRule);
router.delete("/:id", authorize("Admin", "Manager"), idParamRules, deleteRule);

module.exports = router;
