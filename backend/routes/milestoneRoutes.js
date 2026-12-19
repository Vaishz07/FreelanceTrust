
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createMilestone,
  getMilestonesByAgreement,
  getMyMilestones,
  getMilestoneById
} = require("../controllers/milestoneController");

// Create milestone
router.post("/", protect, createMilestone);

// Get logged-in user's milestones
router.get("/my-milestones", protect, getMyMilestones);

// Get milestones belonging to an agreement
router.get("/agreement/:agreementId", protect, getMilestonesByAgreement);

// Get individual milestone details
router.get("/:id", protect, getMilestoneById);

module.exports = router;
