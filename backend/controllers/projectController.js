
const crypto = require("crypto");
const mongoose = require("mongoose");
const Project = require("../models/Project");
const User = require("../models/user");

// Validate MongoDB ObjectId
const isValidObjectId = (id) => {
  return mongoose.Types.ObjectId.isValid(id) &&
    String(new mongoose.Types.ObjectId(id)) === String(id);
};

// Generate a unique invitation code
const generateInvitationCode = () => {
  return crypto.randomBytes(4).toString("hex").toUpperCase();
};

// 1. Create a Project Room
const createProject = async (req, res) => {
  try {
    if (req.user.role !== "client") {
      return res.status(403).json({
        message: "Only clients can create Project Rooms"
      });
    }

    const {
      title,
      description,
      maxFreelancers,
      budget,
      currency,
      deadline
    } = req.body;

    if (
      !title ||
      !description ||
      maxFreelancers === undefined ||
      budget === undefined ||
      !deadline
    ) {
      return res.status(400).json({
        message: "Please provide all required project details"
      });
    }

    const capacity = Number(maxFreelancers);
    const projectBudget = Number(budget);
    const projectDeadline = new Date(deadline);

    if (
      !Number.isInteger(capacity) ||
      capacity < 1 ||
      capacity > 10
    ) {
      return res.status(400).json({
        message: "Maximum freelancers must be between 1 and 10"
      });
    }

    if (
      !Number.isFinite(projectBudget) ||
      projectBudget <= 0
    ) {
      return res.status(400).json({
        message: "Please enter a valid project budget"
      });
    }

    if (
      Number.isNaN(projectDeadline.getTime()) ||
      projectDeadline <= new Date()
    ) {
      return res.status(400).json({
        message: "Please select a valid future deadline"
      });
    }

    if (
      typeof title !== "string" ||
      title.trim().length < 3 ||
      title.trim().length > 100
    ) {
      return res.status(400).json({
        message: "Project title must contain 3 to 100 characters"
      });
    }

    if (
      typeof description !== "string" ||
      description.trim().length < 10 ||
      description.trim().length > 3000
    ) {
      return res.status(400).json({
        message: "Project description must contain 10 to 3000 characters"
      });
    }

    // Generate a unique invitation code
    let invitationCode;
    let codeExists = true;

    while (codeExists) {
      invitationCode = generateInvitationCode();

      codeExists = await Project.exists({
        invitationCode
      });
    }

    const project = await Project.create({
      title: title.trim(),
      description: description.trim(),
      client: req.user.id,
      maxFreelancers: capacity,
      budget: projectBudget,
      currency: currency || "INR",
      deadline: projectDeadline,
      invitationCode
    });

    return res.status(201).json({
      message: "Project Room created successfully",
      project
    });

  } catch (error) {
    console.error("CREATE PROJECT ERROR:", error);

    return res.status(500).json({
      message: "Failed to create Project Room"
    });
  }
};

// 2. Get projects belonging to the logged-in user
const getMyProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      $or: [
        { client: req.user.id },
        { "members.freelancer": req.user.id },
        { "joinRequests.freelancer": req.user.id }
      ]
    })
      .populate("client", "fullName email")
      .populate("members.freelancer", "fullName email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: projects.length,
      projects
    });

  } catch (error) {
    console.error("GET MY PROJECTS ERROR:", error);

    return res.status(500).json({
      message: "Failed to fetch projects"
    });
  }
};

// 3. Get a particular Project Room
const getProjectById = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
  return res.status(400).json({
    message: "Invalid Project Room ID"
  });
}
    const project = await Project.findById(req.params.id)
      .populate("client", "fullName email")
      .populate("members.freelancer", "fullName email")
      .populate("joinRequests.freelancer", "fullName email");

    if (!project) {
      return res.status(404).json({
        message: "Project Room not found"
      });
    }

    const userId = req.user.id;

    const isClient =
      project.client._id.toString() === userId;

    const isMember = project.members.some(
      member => member.freelancer._id.toString() === userId
    );

    if (!isClient && !isMember) {
      return res.status(403).json({
        message: "You are not allowed to view this Project Room"
      });
    }

    return res.status(200).json({
      project
    });

  } catch (error) {
    console.error("GET PROJECT ERROR:", error);

    return res.status(500).json({
      message: "Failed to fetch Project Room"
    });
  }
};

// 4. Freelancer requests to join using invitation code
const requestToJoin = async (req, res) => {
  try {
    if (req.user.role !== "freelancer") {
      return res.status(403).json({
        message: "Only freelancers can request to join projects"
      });
    }

    const { invitationCode } = req.body;

    if (!invitationCode) {
      return res.status(400).json({
        message: "Invitation code is required"
      });
    }

    const project = await Project.findOne({
      invitationCode: invitationCode.trim().toUpperCase()
    });

    if (!project) {
      return res.status(404).json({
        message: "Invalid invitation code"
      });
    }

    if (project.status !== "open") {
      return res.status(400).json({
        message: "This Project Room is not accepting requests"
      });
    }

    const freelancerId = req.user.id;

    const alreadyMember = project.members.some(
      member => member.freelancer.toString() === freelancerId
    );

    if (alreadyMember) {
      return res.status(400).json({
        message: "You are already a member of this project"
      });
    }

    const existingRequest = project.joinRequests.find(
      request => request.freelancer.toString() === freelancerId
    );

    if (existingRequest && existingRequest.status === "pending") {
      return res.status(400).json({
        message: "You already have a pending join request"
      });
    }

    if (project.members.length >= project.maxFreelancers) {
      return res.status(400).json({
        message: "This Project Room has reached its member capacity"
      });
    }

    // Allow a previously rejected freelancer to request again
    if (existingRequest) {
      existingRequest.status = "pending";
      existingRequest.requestedAt = new Date();
    } else {
      project.joinRequests.push({
        freelancer: freelancerId
      });
    }

    await project.save();

    return res.status(200).json({
      message: "Join request submitted successfully"
    });

  } catch (error) {
    console.error("JOIN REQUEST ERROR:", error);

    return res.status(500).json({
      message: "Failed to submit join request"
    });
  }
};

// 5. Client approves or rejects a freelancer
const reviewJoinRequest = async (req, res) => {
  try {
    if (
  !isValidObjectId(req.params.id) ||
  !isValidObjectId(req.params.freelancerId)
) {
  return res.status(400).json({
    message: "Invalid Project Room ID or Freelancer ID"
  });
}
    const { status } = req.body;
    const { id, freelancerId } = req.params;

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        message: "Status must be approved or rejected"
      });
    }

    const project = await Project.findById(id);

    if (!project) {
      return res.status(404).json({
        message: "Project Room not found"
      });
    }

    if (project.client.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Only the project owner can review join requests"
      });
    }

    // Verify that the requested user exists and is a freelancer
const freelancer = await User.findById(freelancerId).select("role");

if (!freelancer) {
  return res.status(404).json({
    message: "Freelancer account not found"
  });
}

if (freelancer.role !== "freelancer") {
  return res.status(400).json({
    message: "Only registered freelancers can join a Project Room"
  });
}

    const joinRequest = project.joinRequests.find(
      request => request.freelancer.toString() === freelancerId
    );

    if (!joinRequest || joinRequest.status !== "pending") {
      return res.status(404).json({
        message: "Pending join request not found"
      });
    }

    if (status === "approved") {
      if (project.status !== "open") {
        return res.status(400).json({
          message: "This Project Room is not accepting members"
        });
      }

      if (project.members.length >= project.maxFreelancers) {
        return res.status(400).json({
          message: "Project Room has reached its maximum capacity"
        });
      }

      const alreadyMember = project.members.some(
        member => member.freelancer.toString() === freelancerId
      );

      if (alreadyMember) {
        return res.status(400).json({
          message: "Freelancer is already a project member"
        });
      }

      project.members.push({
        freelancer: freelancerId
      });
    }

    joinRequest.status = status;

    await project.save();

    return res.status(200).json({
      message: `Freelancer request ${status} successfully`,
      project
    });

  } catch (error) {
    console.error("REVIEW JOIN REQUEST ERROR:", error);

    return res.status(500).json({
      message: "Failed to review join request"
    });
  }
};

// 6. Cancel a Project Room
const cancelProject = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
  return res.status(400).json({
    message: "Invalid Project Room ID"
  });
}
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        message: "Project Room not found"
      });
    }

    if (project.client.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Only the project owner can cancel this project"
      });
    }

    if (["completed", "cancelled"].includes(project.status)) {
      return res.status(400).json({
        message: "This project cannot be cancelled"
      });
    }

    project.status = "cancelled";

    await project.save();

    return res.status(200).json({
      message: "Project Room cancelled successfully"
    });

  } catch (error) {
    console.error("CANCEL PROJECT ERROR:", error);

    return res.status(500).json({
      message: "Failed to cancel Project Room"
    });
  }
};

module.exports = {
  createProject,
  getMyProjects,
  getProjectById,
  requestToJoin,
  reviewJoinRequest,
  cancelProject
};
