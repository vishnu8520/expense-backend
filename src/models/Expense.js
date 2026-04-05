const mongoose = require("mongoose");

const expenseSchema = new mongoose.Schema(
  {
    itemName: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    month: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}$/,
    },
  },
  {
    timestamps: true,
  }
);

expenseSchema.index({ month: 1, createdAt: -1 });

module.exports = mongoose.model("Expense", expenseSchema);
