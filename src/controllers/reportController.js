const Expense = require("../models/Expense");
const DailyExpense = require("../models/DailyExpense");

const getMonthlyReport = async (req, res, next) => {
  try {
    const { month } = req.params;

    const [expenses, dailyExpense] = await Promise.all([
      Expense.find({ month }).sort({ createdAt: -1 }),
      DailyExpense.findOne({ month }),
    ]);

    const totalExpenseAmount = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    const categoryTotals = expenses.reduce((accumulator, expense) => {
      const currentTotal = accumulator[expense.category] || 0;
      accumulator[expense.category] = currentTotal + expense.amount;
      return accumulator;
    }, {});

    const dailyEntries = dailyExpense?.entries || [];
    const totalDailySpent = dailyEntries.reduce((sum, entry) => sum + entry.amount, 0);
    const targetAmount = dailyExpense?.targetAmount || 0;
    const overTargetDays = dailyEntries.filter((entry) => entry.amount > targetAmount).length;

    res.json({
      month,
      expenses,
      expenseSummary: {
        totalExpenseAmount,
        totalItems: expenses.length,
        categoryTotals,
      },
      dailyExpenseSummary: {
        targetAmount,
        totalDailySpent,
        totalEntries: dailyEntries.length,
        overTargetDays,
        entries: dailyEntries.sort((left, right) => right.date.localeCompare(left.date)),
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMonthlyReport,
};
