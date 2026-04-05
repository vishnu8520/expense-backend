const express = require("express");
const {
  getDailyExpensesByMonth,
  updateTargetAmount,
  addDailyEntry,
  updateDailyEntry,
  deleteDailyEntry,
} = require("../controllers/dailyExpenseController");

const router = express.Router();

router.get("/", getDailyExpensesByMonth);
router.put("/:month/target", updateTargetAmount);
router.post("/:month/entries", addDailyEntry);
router.put("/:month/entries/:entryId", updateDailyEntry);
router.delete("/:month/entries/:entryId", deleteDailyEntry);

module.exports = router;
