require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDb = require("./config/db");
const expenseRoutes = require("./routes/expenseRoutes");
const dailyExpenseRoutes = require("./routes/dailyExpenseRoutes");
const reportRoutes = require("./routes/reportRoutes");

const app = express();
const port = process.env.PORT || 5000;
const corsOrigin = process.env.CORS_ORIGIN || "*";

const corsOptions = {
  origin: corsOrigin === "*" ? true : corsOrigin.split(",").map((origin) => origin.trim()),
};

app.use(cors(corsOptions));
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Expense tracker API is running" });
});

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/expenses", expenseRoutes);
app.use("/api/daily-expenses", dailyExpenseRoutes);
app.use("/api/reports", reportRoutes);

app.use((error, req, res, next) => {
  console.error(error);

  if (error.name === "ValidationError") {
    return res.status(400).json({
      message: "Validation failed",
      details: Object.values(error.errors).map((entry) => entry.message),
    });
  }

  res.status(500).json({ message: "Internal server error" });
});

const startServer = async () => {
  try {
    await connectDb();
    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  } catch (error) {
    console.error("Failed to start server", error);
    process.exit(1);
  }
};

startServer();
