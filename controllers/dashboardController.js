const Record = require("../models/Record");
const asyncHandler = require("../utils/asyncHandler");

// GET /api/dashboard/summary
// Admin + Analyst
const getSummary = asyncHandler(async (req, res) => {
  const summary = await Record.aggregate([
    {
      $group: {
        _id: "$type",
        total: { $sum: "$amount" },
      },
    },
  ]);

  let totalIncome = 0;
  let totalExpenses = 0;

  summary.forEach((item) => {
    if (item._id === "income") totalIncome = item.total;
    if (item._id === "expense") totalExpenses = item.total;
  });

  res.json({
    success: true,
    data: {
      totalIncome,
      totalExpenses,
      netBalance: totalIncome - totalExpenses,
    },
  });
});

// GET /api/dashboard/category-totals
// Admin + Analyst
const getCategoryTotals = asyncHandler(async (req, res) => {
  const { type } = req.query;

  const matchStage = {};
  if (type && ["income", "expense"].includes(type)) {
    matchStage.type = type;
  }

  const results = await Record.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: { category: "$category", type: "$type" },
        total: { $sum: "$amount" },
        count: { $sum: 1 },
      },
    },
    {
      $project: {
        _id: 0,
        category: "$_id.category",
        type: "$_id.type",
        total: 1,
        count: 1,
      },
    },
    { $sort: { total: -1 } },
  ]);

  res.json({
    success: true,
    count: results.length,
    data: results,
  });
});

// GET /api/dashboard/recent-transactions
// Admin + Analyst - last 5 records
const getRecentTransactions = asyncHandler(async (req, res) => {
  const records = await Record.find()
    .populate("userId", "name email")
    .sort({ date: -1 })
    .limit(5);

  res.json({
    success: true,
    data: records,
  });
});

// GET /api/dashboard/overview
// Admin + Analyst - combined dashboard in one call
const getOverview = asyncHandler(async (req, res) => {
  const [summaryData, categoryData, recentData] = await Promise.all([
    // Income vs Expense totals
    Record.aggregate([
      { $group: { _id: "$type", total: { $sum: "$amount" } } },
    ]),

    // Category-wise breakdown
    Record.aggregate([
      {
        $group: {
          _id: { category: "$category", type: "$type" },
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          category: "$_id.category",
          type: "$_id.type",
          total: 1,
          count: 1,
        },
      },
      { $sort: { total: -1 } },
    ]),

    // Last 5 transactions
    Record.find().populate("userId", "name email").sort({ date: -1 }).limit(5),
  ]);

  let totalIncome = 0;
  let totalExpenses = 0;
  summaryData.forEach((item) => {
    if (item._id === "income") totalIncome = item.total;
    if (item._id === "expense") totalExpenses = item.total;
  });

  res.json({
    success: true,
    data: {
      summary: {
        totalIncome,
        totalExpenses,
        netBalance: totalIncome - totalExpenses,
      },
      categoryTotals: categoryData,
      recentTransactions: recentData,
    },
  });
});

module.exports = { getSummary, getCategoryTotals, getRecentTransactions, getOverview };
