const express = require("express");
const router = express.Router();
const {
  getSummary,
  getCategoryTotals,
  getRecentTransactions,
  getOverview,
} = require("../controllers/dashboardController");
const { authenticate, authorize } = require("../middleware/auth");

// All dashboard routes require authentication + admin or analyst role
router.use(authenticate, authorize("admin", "analyst"));

router.get("/overview", getOverview);
router.get("/summary", getSummary);
router.get("/category-totals", getCategoryTotals);
router.get("/recent-transactions", getRecentTransactions);

module.exports = router;
