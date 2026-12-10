
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createProject,
  getMyProjects,
  getProjectById,
  requestToJoin,
  reviewJoinRequest,
  cancelProject
} = require("../controllers/projectController");

// Create a Project Room
router.post("/", protect, createProject);

// Get projects belonging to logged-in user
router.get("/my-projects", protect, getMyProjects);

// Freelancer requests to join
router.post("/join", protect, requestToJoin);

// Approve or reject a freelancer's request
router.put(
  "/:id/requests/:freelancerId",
  protect,
  reviewJoinRequest
);

// Cancel a Project Room
router.put("/:id/cancel", protect, cancelProject);

// Get a particular Project Room
router.get("/:id", protect, getProjectById);

module.exports = router;
