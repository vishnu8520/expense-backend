const DailyExpense = require("../models/DailyExpense");

const getOrCreateMonthRecord = async (month) => {
  let record = await DailyExpense.findOne({ month });

  if (!record) {
    record = await DailyExpense.create({ month, targetAmount: 0, entries: [] });
  }

  return record;
};

const sortEntries = (entries) =>
  [...entries].sort((left, right) => right.date.localeCompare(left.date));

const isDateInMonth = (date, month) => date.startsWith(`${month}-`);

const getDailyExpensesByMonth = async (req, res, next) => {
  try {
    const { month } = req.query;

    if (!month) {
      return res.status(400).json({ message: "Month query parameter is required" });
    }

    const record = await getOrCreateMonthRecord(month);
    const sortedEntries = sortEntries(record.entries);

    res.json({
      ...record.toObject(),
      entries: sortedEntries,
      summary: {
        totalSpent: sortedEntries.reduce((sum, entry) => sum + entry.amount, 0),
      },
    });
  } catch (error) {
    next(error);
  }
};

const updateTargetAmount = async (req, res, next) => {
  try {
    const { month } = req.params;
    const { targetAmount } = req.body;

    const record = await DailyExpense.findOneAndUpdate(
      { month },
      { month, targetAmount },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    res.json(record);
  } catch (error) {
    next(error);
  }
};

const addDailyEntry = async (req, res, next) => {
  try {
    const { month } = req.params;
    const { date, amount } = req.body;

    if (!isDateInMonth(date, month)) {
      return res.status(400).json({ message: "Daily expense date must belong to the selected month" });
    }

    const record = await getOrCreateMonthRecord(month);

    record.entries.push({ date, amount });
    await record.save();

    const updatedRecord = await DailyExpense.findOne({ month });
    res.status(201).json(updatedRecord);
  } catch (error) {
    next(error);
  }
};

const updateDailyEntry = async (req, res, next) => {
  try {
    const { month, entryId } = req.params;
    const { date, amount } = req.body;

    if (!isDateInMonth(date, month)) {
      return res.status(400).json({ message: "Daily expense date must belong to the selected month" });
    }

    const record = await DailyExpense.findOne({ month });

    if (!record) {
      return res.status(404).json({ message: "Daily expense record not found" });
    }

    const entry = record.entries.id(entryId);

    if (!entry) {
      return res.status(404).json({ message: "Daily entry not found" });
    }

    entry.date = date;
    entry.amount = amount;
    await record.save();

    res.json(record);
  } catch (error) {
    next(error);
  }
};

const deleteDailyEntry = async (req, res, next) => {
  try {
    const { month, entryId } = req.params;
    const record = await DailyExpense.findOne({ month });

    if (!record) {
      return res.status(404).json({ message: "Daily expense record not found" });
    }

    const entry = record.entries.id(entryId);

    if (!entry) {
      return res.status(404).json({ message: "Daily entry not found" });
    }

    record.entries.pull(entryId);
    await record.save();

    res.json(record);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDailyExpensesByMonth,
  updateTargetAmount,
  addDailyEntry,
  updateDailyEntry,
  deleteDailyEntry,
};
