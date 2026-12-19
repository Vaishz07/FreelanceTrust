
const mongoose = require("mongoose");

const Agreement = require("../models/Agreement");
const Project = require("../models/Project");

// Create an individual freelancer agreement
const createAgreement = async (req, res) => {
  try {
    // 1. Only clients can create agreements
    if (req.user.role !== "client") {
      return res.status(403).json({
        message: "Only clients can create freelancer agreements"
      });
    }

    const {
      projectId,
      freelancerId,
      scopeOfWork,
      amount,
      currency,
      deadline,
      terms
    } = req.body;

    // 2. Validate required fields
    if (
      !projectId ||
      !freelancerId ||
      !scopeOfWork ||
      amount === undefined ||
      !deadline
    ) {
      return res.status(400).json({
        message: "Please provide all required agreement details"
      });
    }

    // 3. Validate MongoDB IDs
    if (
      !mongoose.isValidObjectId(projectId) ||
      !mongoose.isValidObjectId(freelancerId)
    ) {
      return res.status(400).json({
        message: "Invalid Project ID or Freelancer ID"
      });
    }

    // 4. Validate amount
    const agreementAmount = Number(amount);

    if (
      !Number.isFinite(agreementAmount) ||
      agreementAmount <= 0
    ) {
      return res.status(400).json({
        message: "Agreement amount must be greater than zero"
      });
    }

    // 5. Validate scope of work
    if (
      typeof scopeOfWork !== "string" ||
      scopeOfWork.trim().length < 10 ||
      scopeOfWork.trim().length > 5000
    ) {
      return res.status(400).json({
        message: "Scope of work must contain 10 to 5000 characters"
      });
    }

    // 6. Validate deadline
    const agreementDeadline = new Date(deadline);

    if (
      Number.isNaN(agreementDeadline.getTime()) ||
      agreementDeadline <= new Date()
    ) {
      return res.status(400).json({
        message: "Please provide a valid future deadline"
      });
    }

    // 7. Validate optional terms
    if (
      terms !== undefined &&
      (typeof terms !== "string" || terms.length > 10000)
    ) {
      return res.status(400).json({
        message: "Terms must be a string of maximum 10000 characters"
      });
    }

    // 8. Find Project Room
    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        message: "Project Room not found"
      });
    }

    // 9. Verify project ownership
    if (project.client.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Only the project owner can create agreements"
      });
    }

    // 10. Check project status
    if (!["open", "active"].includes(project.status)) {
      return res.status(400).json({
        message: "Agreements cannot be created for this project"
      });
    }

    // 11. Verify approved freelancer membership
    const isMember = project.members.some(
      member => member.freelancer.toString() === freelancerId
    );

    if (!isMember) {
      return res.status(400).json({
        message: "Freelancer is not an approved project member"
      });
    }

    // 12. Prevent duplicate active agreements
    const existingAgreement = await Agreement.findOne({
      project: projectId,
      freelancer: freelancerId,
      status: { $in: ["pending", "accepted"] }
    });

    if (existingAgreement) {
      return res.status(409).json({
        message: "An active agreement already exists for this freelancer"
      });
    }

    // 13. Check total allocated project budget
    const allocatedResult = await Agreement.aggregate([
      {
        $match: {
          project: new mongoose.Types.ObjectId(projectId),
          status: { $in: ["pending", "accepted"] }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" }
        }
      }
    ]);

    const allocatedBudget = allocatedResult[0]?.total || 0;
    const remainingBudget = project.budget - allocatedBudget;

    if (agreementAmount > remainingBudget) {
      return res.status(400).json({
        message: "Agreement amount exceeds the remaining project budget",
        remainingBudget
      });
    }

    // 14. Create agreement
    const agreement = await Agreement.create({
      project: projectId,
      client: req.user.id,
      freelancer: freelancerId,
      scopeOfWork: scopeOfWork.trim(),
      amount: agreementAmount,
      currency: currency || project.currency || "INR",
      deadline: agreementDeadline,
      terms: terms ? terms.trim() : ""
    });

    return res.status(201).json({
      message: "Freelancer agreement created successfully",
      agreement
    });

  } catch (error) {
    console.error("CREATE AGREEMENT ERROR:", error);

    return res.status(500).json({
      message: "Failed to create freelancer agreement"
    });
  }
};


// Get agreements belonging to logged-in user
const getMyAgreements = async (req, res) => {
  try {
    const query =
      req.user.role === "client"
        ? { client: req.user.id }
        : req.user.role === "freelancer"
        ? { freelancer: req.user.id }
        : null;

    if (!query) {
      return res.status(403).json({
        message: "You are not authorized to view agreements"
      });
    }

    const agreements = await Agreement.find(query)
      .populate("project", "title status")
      .populate("client", "fullName email")
      .populate("freelancer", "fullName email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: agreements.length,
      agreements
    });

  } catch (error) {
    console.error("GET MY AGREEMENTS ERROR:", error);

    return res.status(500).json({
      message: "Failed to fetch agreements"
    });
  }
};


// Get a particular agreement by ID
const getAgreementById = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Validate Agreement ID
    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      String(new mongoose.Types.ObjectId(id)) !== id
    ) {
      return res.status(400).json({
        message: "Invalid Agreement ID"
      });
    }

    // 2. Find agreement and populate related information
    const agreement = await Agreement.findById(id)
      .populate("project", "title description status")
      .populate("client", "fullName email")
      .populate("freelancer", "fullName email");

    if (!agreement) {
      return res.status(404).json({
        message: "Agreement not found"
      });
    }

    // 3. Check whether logged-in user is the client
    const isClient =
      agreement.client &&
      agreement.client._id.toString() === req.user.id;

    // 4. Check whether logged-in user is the assigned freelancer
    const isFreelancer =
      agreement.freelancer &&
      agreement.freelancer._id.toString() === req.user.id;

    // 5. Only agreement participants can access it
    if (!isClient && !isFreelancer) {
      return res.status(403).json({
        message: "You are not authorized to view this agreement"
      });
    }

    return res.status(200).json({
      agreement
    });

  } catch (error) {
    console.error("GET AGREEMENT ERROR:", error);

    return res.status(500).json({
      message: "Failed to fetch agreement"
    });
  }
};


const respondToAgreement = async (req, res) => {
  try {
    // Only freelancers can respond
    if (req.user.role !== "freelancer") {
      return res.status(403).json({
        message: "Only freelancers can respond to agreements"
      });
    }

    const { id } = req.params;
    const { status } = req.body;

    // Validate agreement ID
    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      String(new mongoose.Types.ObjectId(id)) !== id
    ) {
      return res.status(400).json({
        message: "Invalid Agreement ID"
      });
    }

    // Validate response status
    if (!["accepted", "rejected"].includes(status)) {
      return res.status(400).json({
        message: "Status must be accepted or rejected"
      });
    }

    const agreement = await Agreement.findById(id);

    if (!agreement) {
      return res.status(404).json({
        message: "Agreement not found"
      });
    }

    // Verify assigned freelancer
    if (agreement.freelancer.toString() !== req.user.id) {
      return res.status(403).json({
        message: "You are not authorized to respond to this agreement"
      });
    }

    // Only pending agreements can receive a response
    if (agreement.status !== "pending") {
      return res.status(400).json({
        message: "This agreement is no longer awaiting a response"
      });
    }

    agreement.status = status;
    agreement.respondedAt = new Date();

    await agreement.save();

    return res.status(200).json({
      message: `Agreement ${status} successfully`,
      agreement: {
        _id: agreement._id,
        status: agreement.status,
        respondedAt: agreement.respondedAt
      }
    });

  } catch (error) {
    console.error("RESPOND TO AGREEMENT ERROR:", error);

    return res.status(500).json({
      message: "Failed to respond to agreement"
    });
  }
};



module.exports = {
  createAgreement,
  getMyAgreements,
  getAgreementById,
  respondToAgreement
};
