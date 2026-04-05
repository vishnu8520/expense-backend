const express = require("express");
const { getMonthlyReport } = require("../controllers/reportController");

const router = express.Router();

router.get("/:month", getMonthlyReport);

module.exports = router;
