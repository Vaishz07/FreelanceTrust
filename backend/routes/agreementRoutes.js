
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createAgreement,
  getMyAgreements,
  getAgreementById,
  respondToAgreement
} = require("../controllers/agreementController");

// Create agreement
router.post("/", protect, createAgreement);

// Fetch logged-in user's agreements
router.get("/my-agreements", protect, getMyAgreements);

// Fetch a particular agreement by ID
router.get("/:id", protect, getAgreementById);

router.put("/:id/respond", protect, respondToAgreement);

module.exports = router;
