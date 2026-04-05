const Expense = require("../models/Expense");

const buildExpenseFilters = (month) => {
  const filters = {};

  if (month) {
    filters.month = month;
  }

  return filters;
};

const getExpenses = async (req, res, next) => {
  try {
    const filters = buildExpenseFilters(req.query.month);
    const expenses = await Expense.find(filters).sort({ createdAt: -1 });
    const totalAmount = expenses.reduce((sum, expense) => sum + expense.amount, 0);

    res.json({
      expenses,
      summary: {
        count: expenses.length,
        totalAmount,
      },
    });
  } catch (error) {
    next(error);
  }
};

const createExpense = async (req, res, next) => {
  try {
    const { itemName, category, amount, month } = req.body;

    const expense = await Expense.create({
      itemName,
      category,
      amount,
      month,
    });

    res.status(201).json(expense);
  } catch (error) {
    next(error);
  }
};

const updateExpense = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { itemName, category, amount, month } = req.body;

    const expense = await Expense.findByIdAndUpdate(
      id,
      { itemName, category, amount, month },
      { new: true, runValidators: true }
    );

    if (!expense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    res.json(expense);
  } catch (error) {
    next(error);
  }
};

const deleteExpense = async (req, res, next) => {
  try {
    const { id } = req.params;
    const expense = await Expense.findByIdAndDelete(id);

    if (!expense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    res.json({ message: "Expense deleted successfully" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
};
