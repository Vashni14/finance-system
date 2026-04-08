const express = require("express");
const router = express.Router();
const {
  createRecord,
  getRecords,
  getRecordById,
  updateRecord,
  deleteRecord,
} = require("../controllers/recordController");
const { authenticate, authorize } = require("../middleware/auth");

// All record routes require authentication
router.use(authenticate);

router.post("/", authorize("admin"), createRecord);
router.get("/", authorize("admin", "analyst"), getRecords);
router.get("/:id", authorize("admin", "analyst"), getRecordById);
router.put("/:id", authorize("admin"), updateRecord);
router.delete("/:id", authorize("admin"), deleteRecord);

module.exports = router;
