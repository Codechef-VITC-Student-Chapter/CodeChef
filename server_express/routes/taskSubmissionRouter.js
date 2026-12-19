const express = require("express");
const router = express.Router();
const {
  getPublicConfigsSummary,
  getPublicConfigByDept,
  verifyCandidate,
  submitTask,
  getAdminConfigs,
  updateAdminConfig,
  getAdminSubmissions,
  getSubmissionFile,
} = require("../controllers/taskSubmissionController");
const { authenticate } = require("../middleware/authMiddleware");

// ── Public candidate routes (read-only verification + one-time submit) ──
router.get("/configs", getPublicConfigsSummary);
router.get("/config/:dept", getPublicConfigByDept);
router.post("/verify", verifyCandidate);
router.post("/", submitTask);

// ── Protected admin routes (JWT + role/department ownership checks) ─────
router.get("/admin/configs", authenticate, getAdminConfigs);
router.put("/admin/config/:dept", authenticate, updateAdminConfig);
router.get("/", authenticate, getAdminSubmissions);
router.get("/:id/files/:fieldId", authenticate, getSubmissionFile);

module.exports = router;
