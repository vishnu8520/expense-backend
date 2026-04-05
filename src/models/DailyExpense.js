const mongoose = require("mongoose");

const dailyEntrySchema = new mongoose.Schema(
  {
    date: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    _id: true,
  }
);

const dailyExpenseSchema = new mongoose.Schema(
  {
    month: {
      type: String,
      required: true,
      unique: true,
      match: /^\d{4}-\d{2}$/,
    },
    targetAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    entries: {
      type: [dailyEntrySchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

dailyExpenseSchema.index({ month: 1 });

module.exports = mongoose.model("DailyExpense", dailyExpenseSchema);
