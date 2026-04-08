const Record = require("../models/Record");
const asyncHandler = require("../utils/asyncHandler");

// POST /api/records
// Admin only
const createRecord = asyncHandler(async (req, res) => {
  const { amount, type, category, date, notes, userId } = req.body;

  if (!amount || !type || !category) {
    return res.status(400).json({ success: false, message: "Amount, type, and category are required." });
  }

  if (!["income", "expense"].includes(type)) {
    return res.status(400).json({ success: false, message: "Type must be 'income' or 'expense'." });
  }

  if (amount <= 0) {
    return res.status(400).json({ success: false, message: "Amount must be greater than 0." });
  }

  const record = await Record.create({
    amount,
    type,
    category,
    date: date || Date.now(),
    notes,
    userId: userId || req.user._id,
  });

  res.status(201).json({
    success: true,
    message: "Record created successfully.",
    data: record,
  });
});

// GET /api/records
// Admin + Analyst
const getRecords = asyncHandler(async (req, res) => {
  const { type, category, startDate, endDate, page = 1, limit = 10 } = req.query;

  // Build filter object
  const filter = {};

  if (type) {
    if (!["income", "expense"].includes(type)) {
      return res.status(400).json({ success: false, message: "Type must be 'income' or 'expense'." });
    }
    filter.type = type;
  }

  if (category) {
    filter.category = { $regex: category, $options: "i" };
  }

  if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = new Date(startDate);
    if (endDate) filter.date.$lte = new Date(endDate);
  }

  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
  const skip = (pageNum - 1) * limitNum;

  const [records, total] = await Promise.all([
    Record.find(filter)
      .populate("userId", "name email")
      .sort({ date: -1 })
      .skip(skip)
      .limit(limitNum),
    Record.countDocuments(filter),
  ]);

  res.json({
    success: true,
    total,
    page: pageNum,
    totalPages: Math.ceil(total / limitNum),
    data: records,
  });
});

// GET /api/records/:id
// Admin + Analyst
const getRecordById = asyncHandler(async (req, res) => {
  const record = await Record.findById(req.params.id).populate("userId", "name email");

  if (!record) {
    return res.status(404).json({ success: false, message: "Record not found." });
  }

  res.json({ success: true, data: record });
});

// PUT /api/records/:id
// Admin only
const updateRecord = asyncHandler(async (req, res) => {
  const { amount, type, category, date, notes } = req.body;

  if (type && !["income", "expense"].includes(type)) {
    return res.status(400).json({ success: false, message: "Type must be 'income' or 'expense'." });
  }

  if (amount !== undefined && amount <= 0) {
    return res.status(400).json({ success: false, message: "Amount must be greater than 0." });
  }

  const record = await Record.findByIdAndUpdate(
    req.params.id,
    { amount, type, category, date, notes },
    { new: true, runValidators: true }
  );

  if (!record) {
    return res.status(404).json({ success: false, message: "Record not found." });
  }

  res.json({
    success: true,
    message: "Record updated successfully.",
    data: record,
  });
});

// DELETE /api/records/:id
// Admin only
const deleteRecord = asyncHandler(async (req, res) => {
  const record = await Record.findByIdAndDelete(req.params.id);

  if (!record) {
    return res.status(404).json({ success: false, message: "Record not found." });
  }

  res.json({ success: true, message: "Record deleted successfully." });
});

module.exports = { createRecord, getRecords, getRecordById, updateRecord, deleteRecord };
