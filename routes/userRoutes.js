const express = require("express");
const router = express.Router();
const { getAllUsers, createUser, updateUser, getUserById } = require("../controllers/userController");
const { authenticate, authorize } = require("../middleware/auth");

// All user management routes require admin role
router.use(authenticate, authorize("admin"));

router.get("/", getAllUsers);
router.post("/", createUser);
router.get("/:id", getUserById);
router.patch("/:id", updateUser);

module.exports = router;
