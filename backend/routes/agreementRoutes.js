
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createAgreement,
  getMyAgreements,
  getAgreementById,
  respondToAgreement,
  reviseAgreement,
  cancelAgreement
} = require("../controllers/agreementController");

// Create agreement
router.post("/", protect, createAgreement);

// List logged-in user's agreements
router.get("/my-agreements", protect, getMyAgreements);

// Freelancer accepts or rejects
router.put("/:id/respond", protect, respondToAgreement);

// Client revises and resends
router.put("/:id/revise", protect, reviseAgreement);

// Client cancels agreement
router.put("/:id/cancel", protect, cancelAgreement);

// Get agreement details
router.get("/:id", protect, getAgreementById);

module.exports = router;
