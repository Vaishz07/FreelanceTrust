
const mongoose = require("mongoose");
const Milestone = require("../models/Milestone");
const Agreement = require("../models/Agreement");

// ==========================================
// CREATE MILESTONE
// POST /api/milestones
// ==========================================
const createMilestone = async (req, res) => {
  try {
    // Only clients can create milestones
    if (req.user.role !== "client") {
      return res.status(403).json({
        message: "Only clients can create milestones"
      });
    }

    const {
      agreementId,
      title,
      description,
      expectedDeliverables,
      amount,
      deadline
    } = req.body;

    // Required fields
    if (
      !agreementId ||
      !title ||
      !description ||
      amount === undefined ||
      !deadline
    ) {
      return res.status(400).json({
        message: "Please provide all required fields"
      });
    }

    // Validate agreement ID
    if (!mongoose.Types.ObjectId.isValid(agreementId)) {
      return res.status(400).json({
        message: "Invalid agreement ID"
      });
    }

    // Validate title
    if (
      typeof title !== "string" ||
      title.trim().length < 3 ||
      title.trim().length > 150
    ) {
      return res.status(400).json({
        message: "Title must contain 3 to 150 characters"
      });
    }

    // Validate description
    if (
      typeof description !== "string" ||
      description.trim().length < 10 ||
      description.trim().length > 3000
    ) {
      return res.status(400).json({
        message: "Description must contain 10 to 3000 characters"
      });
    }

    // Validate deliverables
    if (
      !Array.isArray(expectedDeliverables) ||
      expectedDeliverables.length === 0 ||
      expectedDeliverables.length > 50 ||
      !expectedDeliverables.every(
        item =>
          typeof item === "string" &&
          item.trim().length > 0 &&
          item.trim().length <= 500
      )
    ) {
      return res.status(400).json({
        message: "Please provide at least one valid expected deliverable"
      });
    }

    // Validate amount
    if (
      typeof amount !== "number" ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      return res.status(400).json({
        message: "Amount must be a valid positive number"
      });
    }

    // Validate deadline
    const milestoneDeadline = new Date(deadline);

    if (
      Number.isNaN(milestoneDeadline.getTime()) ||
      milestoneDeadline <= new Date()
    ) {
      return res.status(400).json({
        message: "Milestone deadline must be a valid future date"
      });
    }

    // Find agreement
    const agreement = await Agreement.findById(agreementId);

    if (!agreement) {
      return res.status(404).json({
        message: "Agreement not found"
      });
    }

    // Verify client ownership
    if (agreement.client.toString() !== req.user.id) {
      return res.status(403).json({
        message: "You are not authorized to create milestones for this agreement"
      });
    }

    // Agreement must be accepted
    if (agreement.status !== "accepted") {
      return res.status(400).json({
        message: "Milestones can only be created for accepted agreements"
      });
    }

    // Milestone deadline cannot exceed agreement deadline
    if (milestoneDeadline > new Date(agreement.deadline)) {
      return res.status(400).json({
        message: "Milestone deadline cannot exceed the agreement deadline"
      });
    }

    // Calculate existing milestone allocation
    const allocationResult = await Milestone.aggregate([
      {
        $match: {
          agreement: new mongoose.Types.ObjectId(agreementId)
        }
      },
      {
        $group: {
          _id: null,
          totalAllocated: {
            $sum: "$amount"
          }
        }
      }
    ]);

    const allocatedAmount = allocationResult.length
      ? allocationResult[0].totalAllocated
      : 0;

    const remainingAmount = agreement.amount - allocatedAmount;

    // Prevent exceeding agreement amount
    if (amount > remainingAmount) {
      return res.status(400).json({
        message: "Milestone amount exceeds the remaining agreement amount",
        agreementAmount: agreement.amount,
        allocatedAmount,
        remainingAmount
      });
    }

    // Create milestone
    const milestone = await Milestone.create({
      agreement: agreement._id,
      project: agreement.project,
      client: agreement.client,
      freelancer: agreement.freelancer,
      title: title.trim(),
      description: description.trim(),
      expectedDeliverables: expectedDeliverables.map(
        item => item.trim()
      ),
      amount,
      currency: agreement.currency,
      deadline: milestoneDeadline
    });

    return res.status(201).json({
      message: "Milestone created successfully",
      milestone,
      budgetSummary: {
        agreementAmount: agreement.amount,
        previouslyAllocated: allocatedAmount,
        newlyAllocated: amount,
        remainingAmount: remainingAmount - amount
      }
    });

  } catch (error) {
    console.error("Create Milestone Error:", error);

    return res.status(500).json({
      message: "Server error while creating milestone"
    });
  }
};


// ==========================================
// GET MILESTONES BY AGREEMENT
// GET /api/milestones/agreement/:agreementId
// ==========================================
const getMilestonesByAgreement = async (req, res) => {
  try {
    const { agreementId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(agreementId)) {
      return res.status(400).json({
        message: "Invalid agreement ID"
      });
    }

    const agreement = await Agreement.findById(agreementId);

    if (!agreement) {
      return res.status(404).json({
        message: "Agreement not found"
      });
    }

    const isClient = agreement.client.toString() === req.user.id;
    const isFreelancer = agreement.freelancer.toString() === req.user.id;

    if (!isClient && !isFreelancer) {
      return res.status(403).json({
        message: "You are not authorized to view these milestones"
      });
    }

    const milestones = await Milestone.find({
      agreement: agreementId
    })
      .populate("agreement", "amount currency status")
      .populate("project", "title status")
      .populate("client", "fullName email")
      .populate("freelancer", "fullName email")
      .sort({ createdAt: 1 });

    const allocationResult = await Milestone.aggregate([
      {
        $match: {
          agreement: new mongoose.Types.ObjectId(agreementId)
        }
      },
      {
        $group: {
          _id: null,
          totalAllocated: {
            $sum: "$amount"
          }
        }
      }
    ]);

    const allocatedAmount = allocationResult.length
      ? allocationResult[0].totalAllocated
      : 0;

    return res.status(200).json({
      count: milestones.length,
      milestones,
      budgetSummary: {
        agreementAmount: agreement.amount,
        allocatedAmount,
        remainingAmount: agreement.amount - allocatedAmount,
        currency: agreement.currency
      }
    });

  } catch (error) {
    console.error("Get Milestones Error:", error);

    return res.status(500).json({
      message: "Server error while fetching milestones"
    });
  }
};


// ==========================================
// GET MY MILESTONES
// GET /api/milestones/my-milestones
// ==========================================
const getMyMilestones = async (req, res) => {
  try {
    let query = {};

    if (req.user.role === "client") {
      query.client = req.user.id;
    } else if (req.user.role === "freelancer") {
      query.freelancer = req.user.id;
    } else {
      return res.status(403).json({
        message: "You are not authorized to view milestones"
      });
    }

    const milestones = await Milestone.find(query)
      .populate("agreement", "amount currency status")
      .populate("project", "title status")
      .populate("client", "fullName email")
      .populate("freelancer", "fullName email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: milestones.length,
      milestones
    });

  } catch (error) {
    console.error("Get My Milestones Error:", error);

    return res.status(500).json({
      message: "Server error while fetching your milestones"
    });
  }
};


// ==========================================
// GET MILESTONE BY ID
// GET /api/milestones/:id
// ==========================================
const getMilestoneById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid milestone ID"
      });
    }

    const milestone = await Milestone.findById(id)
      .populate("agreement", "amount currency status deadline")
      .populate("project", "title description status")
      .populate("client", "fullName email")
      .populate("freelancer", "fullName email");

    if (!milestone) {
      return res.status(404).json({
        message: "Milestone not found"
      });
    }

    const isClient = milestone.client._id.toString() === req.user.id;
    const isFreelancer = milestone.freelancer._id.toString() === req.user.id;

    if (!isClient && !isFreelancer) {
      return res.status(403).json({
        message: "You are not authorized to view this milestone"
      });
    }

    return res.status(200).json({
      milestone
    });

  } catch (error) {
    console.error("Get Milestone Error:", error);

    return res.status(500).json({
      message: "Server error while fetching milestone"
    });
  }
};


// ==========================================
// EXPORT CONTROLLERS
// ==========================================
module.exports = {
  createMilestone,
  getMilestonesByAgreement,
  getMyMilestones,
  getMilestoneById
};
