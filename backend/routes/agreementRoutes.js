
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createAgreement
} = require("../controllers/agreementController");

// Create an individual freelancer agreement
router.post("/", protect, createAgreement);

module.exports = router;
