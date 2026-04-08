const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

// GET /api/users
// Admin only - get all users
const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select("-password").sort({ createdAt: -1 });

  res.json({
    success: true,
    count: users.length,
    data: users,
  });
});

// POST /api/users
// Admin only - create a user with a specific role
const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, status } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: "Name, email, and password are required." });
  }

  const existing = await User.findOne({ email });
  if (existing) {
    return res.status(400).json({ success: false, message: "Email already in use." });
  }

  const user = await User.create({ name, email, password, role, status });

  res.status(201).json({
    success: true,
    message: "User created successfully.",
    data: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
    },
  });
});

// PATCH /api/users/:id
// Admin only - update role or status
const updateUser = asyncHandler(async (req, res) => {
  const { role, status } = req.body;

  // Only allow role and status updates from this endpoint
  const allowedUpdates = {};
  if (role) {
    if (!["viewer", "analyst", "admin"].includes(role)) {
      return res.status(400).json({ success: false, message: "Invalid role. Must be viewer, analyst, or admin." });
    }
    allowedUpdates.role = role;
  }
  if (status) {
    if (!["active", "inactive"].includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status. Must be active or inactive." });
    }
    allowedUpdates.status = status;
  }

  if (Object.keys(allowedUpdates).length === 0) {
    return res.status(400).json({ success: false, message: "Provide at least one field to update: role or status." });
  }

  const user = await User.findByIdAndUpdate(req.params.id, allowedUpdates, {
    new: true,
    runValidators: true,
  }).select("-password");

  if (!user) {
    return res.status(404).json({ success: false, message: "User not found." });
  }

  res.json({
    success: true,
    message: "User updated successfully.",
    data: user,
  });
});

// GET /api/users/:id
// Admin only - get single user
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select("-password");

  if (!user) {
    return res.status(404).json({ success: false, message: "User not found." });
  }

  res.json({ success: true, data: user });
});

module.exports = { getAllUsers, createUser, updateUser, getUserById };
