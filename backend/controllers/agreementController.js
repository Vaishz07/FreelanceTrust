
const mongoose = require("mongoose");
const Agreement = require("../models/Agreement");
const Project = require("../models/Project");

// ==========================================
// CREATE AGREEMENT
// POST /api/agreements
// ==========================================
const createAgreement = async (req, res) => {
  try {
    if (req.user.role !== "client") {
      return res.status(403).json({ message: "Only clients can create agreements" });
    }

    const {
      projectId,
      freelancerId,
      scopeOfWork,
      expectedDeliverables,
      amount,
      currency,
      deadline,
      terms
    } = req.body;

    if (!projectId || !freelancerId || !scopeOfWork || amount === undefined || !deadline) {
      return res.status(400).json({ message: "Please provide all required fields" });
    }

    if (
      !mongoose.Types.ObjectId.isValid(projectId) ||
      !mongoose.Types.ObjectId.isValid(freelancerId)
    ) {
      return res.status(400).json({ message: "Invalid project or freelancer ID" });
    }

    if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ message: "Amount must be a valid positive number" });
    }

    if (
      typeof scopeOfWork !== "string" ||
      scopeOfWork.trim().length < 10 ||
      scopeOfWork.trim().length > 5000
    ) {
      return res.status(400).json({
        message: "Scope of work must contain 10 to 5000 characters"
      });
    }

    if (
      !Array.isArray(expectedDeliverables) ||
      expectedDeliverables.length === 0 ||
      expectedDeliverables.length > 50 ||
      !expectedDeliverables.every(
        item => typeof item === "string" &&
          item.trim().length > 0 &&
          item.trim().length <= 500
      )
    ) {
      return res.status(400).json({
        message: "Please provide at least one valid expected deliverable"
      });
    }

    const agreementDeadline = new Date(deadline);

    if (
      Number.isNaN(agreementDeadline.getTime()) ||
      agreementDeadline <= new Date()
    ) {
      return res.status(400).json({ message: "Deadline must be a valid future date" });
    }

    if (terms !== undefined &&
      (typeof terms !== "string" || terms.trim().length > 10000)) {
      return res.status(400).json({
        message: "Terms must be a string with a maximum of 10000 characters"
      });
    }

    const agreementCurrency = currency || "INR";

    if (
      typeof agreementCurrency !== "string" ||
      !/^[A-Za-z]{3}$/.test(agreementCurrency.trim())
    ) {
      return res.status(400).json({ message: "Please provide a valid 3-letter currency code" });
    }

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    if (project.client.toString() !== req.user.id) {
      return res.status(403).json({
        message: "You are not authorized to create an agreement for this project"
      });
    }

    if (!["open", "active"].includes(project.status)) {
      return res.status(400).json({
        message: "Agreements cannot be created for this project"
      });
    }

    const isApprovedMember = project.members.some(member => {
      const memberId = member.freelancer?._id
        ? member.freelancer._id.toString()
        : member.freelancer?.toString();

      return memberId === freelancerId;
    });

    if (!isApprovedMember) {
      return res.status(400).json({
        message: "Freelancer must be an approved project member"
      });
    }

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
          totalAllocated: { $sum: "$amount" }
        }
      }
    ]);

    const allocatedBudget = allocatedResult.length
      ? allocatedResult[0].totalAllocated
      : 0;

    const remainingBudget = project.budget - allocatedBudget;

    if (amount > remainingBudget) {
      return res.status(400).json({
        message: "Agreement amount exceeds the remaining project budget",
        remainingBudget
      });
    }

    const agreement = await Agreement.create({
      project: projectId,
      client: req.user.id,
      freelancer: freelancerId,
      scopeOfWork: scopeOfWork.trim(),
      expectedDeliverables: expectedDeliverables.map(item => item.trim()),
      amount,
      currency: agreementCurrency.trim().toUpperCase(),
      deadline: agreementDeadline,
      terms: terms ? terms.trim() : ""
    });

    return res.status(201).json({
      message: "Freelancer agreement created successfully",
      agreement
    });

  } catch (error) {
    console.error("Create Agreement Error:", error);
    return res.status(500).json({
      message: "Server error while creating agreement"
    });
  }
};


// ==========================================
// GET MY AGREEMENTS
// GET /api/agreements/my-agreements
// ==========================================
const getMyAgreements = async (req, res) => {
  try {
    let query = {};

    if (req.user.role === "client") {
      query.client = req.user.id;
    } else if (req.user.role === "freelancer") {
      query.freelancer = req.user.id;
    } else {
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
    console.error("Get My Agreements Error:", error);
    return res.status(500).json({
      message: "Server error while fetching agreements"
    });
  }
};


// ==========================================
// GET AGREEMENT BY ID
// GET /api/agreements/:id
// ==========================================
const getAgreementById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid agreement ID" });
    }

    const agreement = await Agreement.findById(id)
      .populate("project", "title description status")
      .populate("client", "fullName email")
      .populate("freelancer", "fullName email");

    if (!agreement) {
      return res.status(404).json({ message: "Agreement not found" });
    }

    const isClient = agreement.client._id.toString() === req.user.id;
    const isFreelancer = agreement.freelancer._id.toString() === req.user.id;

    if (!isClient && !isFreelancer) {
      return res.status(403).json({
        message: "You are not authorized to view this agreement"
      });
    }

    return res.status(200).json({ agreement });

  } catch (error) {
    console.error("Get Agreement Error:", error);
    return res.status(500).json({
      message: "Server error while fetching agreement"
    });
  }
};


// ==========================================
// RESPOND TO AGREEMENT
// PUT /api/agreements/:id/respond
// ==========================================
const respondToAgreement = async (req, res) => {
  try {
    if (req.user.role !== "freelancer") {
      return res.status(403).json({
        message: "Only freelancers can respond to agreements"
      });
    }

    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid agreement ID" });
    }

    if (!["accepted", "rejected"].includes(status)) {
      return res.status(400).json({
        message: "Status must be accepted or rejected"
      });
    }

    const agreement = await Agreement.findById(id);

    if (!agreement) {
      return res.status(404).json({ message: "Agreement not found" });
    }

    if (agreement.freelancer.toString() !== req.user.id) {
      return res.status(403).json({
        message: "You are not authorized to respond to this agreement"
      });
    }

    if (agreement.status !== "pending") {
      return res.status(400).json({
        message: "Only pending agreements can be accepted or rejected"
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
    console.error("Respond to Agreement Error:", error);
    return res.status(500).json({
      message: "Server error while responding to agreement"
    });
  }
};


// ==========================================
// REVISE AND RESEND AGREEMENT
// PUT /api/agreements/:id/revise
// ==========================================
const reviseAgreement = async (req, res) => {
  try {
    if (req.user.role !== "client") {
      return res.status(403).json({
        message: "Only clients can revise agreements"
      });
    }

    const { id } = req.params;

    const {
      scopeOfWork,
      expectedDeliverables,
      amount,
      currency,
      deadline,
      terms
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid agreement ID" });
    }

    if (
      typeof scopeOfWork !== "string" ||
      scopeOfWork.trim().length < 10 ||
      scopeOfWork.trim().length > 5000
    ) {
      return res.status(400).json({
        message: "Scope of work must contain 10 to 5000 characters"
      });
    }

    if (
      !Array.isArray(expectedDeliverables) ||
      expectedDeliverables.length === 0 ||
      expectedDeliverables.length > 50 ||
      !expectedDeliverables.every(
        item => typeof item === "string" &&
          item.trim().length > 0 &&
          item.trim().length <= 500
      )
    ) {
      return res.status(400).json({
        message: "Please provide at least one valid expected deliverable"
      });
    }

    if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({
        message: "Amount must be a valid positive number"
      });
    }

    const agreementDeadline = new Date(deadline);

    if (
      !deadline ||
      Number.isNaN(agreementDeadline.getTime()) ||
      agreementDeadline <= new Date()
    ) {
      return res.status(400).json({
        message: "Deadline must be a valid future date"
      });
    }

    if (terms !== undefined &&
      (typeof terms !== "string" || terms.trim().length > 10000)) {
      return res.status(400).json({
        message: "Terms must be a string with a maximum of 10000 characters"
      });
    }

    const agreementCurrency = currency || "INR";

    if (
      typeof agreementCurrency !== "string" ||
      !/^[A-Za-z]{3}$/.test(agreementCurrency.trim())
    ) {
      return res.status(400).json({
        message: "Please provide a valid 3-letter currency code"
      });
    }

    const agreement = await Agreement.findById(id);

    if (!agreement) {
      return res.status(404).json({ message: "Agreement not found" });
    }

    if (agreement.client.toString() !== req.user.id) {
      return res.status(403).json({
        message: "You are not authorized to revise this agreement"
      });
    }

    if (agreement.status !== "rejected") {
      return res.status(400).json({
        message: "Only rejected agreements can be revised"
      });
    }

    const project = await Project.findById(agreement.project);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    if (!["open", "active"].includes(project.status)) {
      return res.status(400).json({
        message: "This project cannot accept revised agreements"
      });
    }

    const allocatedResult = await Agreement.aggregate([
      {
        $match: {
          project: agreement.project,
          _id: { $ne: agreement._id },
          status: { $in: ["pending", "accepted"] }
        }
      },
      {
        $group: {
          _id: null,
          totalAllocated: { $sum: "$amount" }
        }
      }
    ]);

    const allocatedBudget = allocatedResult.length
      ? allocatedResult[0].totalAllocated
      : 0;

    const remainingBudget = project.budget - allocatedBudget;

    if (amount > remainingBudget) {
      return res.status(400).json({
        message: "Revised amount exceeds the remaining project budget",
        remainingBudget
      });
    }

    agreement.revisionHistory.push({
      revisionNumber: agreement.revisionHistory.length + 1,
      scopeOfWork: agreement.scopeOfWork,
      expectedDeliverables: agreement.expectedDeliverables,
      amount: agreement.amount,
      currency: agreement.currency,
      deadline: agreement.deadline,
      terms: agreement.terms,
      revisedBy: req.user.id,
      revisedAt: new Date()
    });

    agreement.scopeOfWork = scopeOfWork.trim();
    agreement.expectedDeliverables = expectedDeliverables.map(item => item.trim());
    agreement.amount = amount;
    agreement.currency = agreementCurrency.trim().toUpperCase();
    agreement.deadline = agreementDeadline;
    agreement.terms = terms ? terms.trim() : "";
    agreement.status = "pending";
    agreement.respondedAt = null;

    await agreement.save();

    return res.status(200).json({
      message: "Agreement revised and resent successfully",
      agreement
    });

  } catch (error) {
    console.error("Revise Agreement Error:", error);
    return res.status(500).json({
      message: "Server error while revising agreement"
    });
  }
};


// ==========================================
// CANCEL AGREEMENT
// PUT /api/agreements/:id/cancel
// ==========================================
const cancelAgreement = async (req, res) => {
  try {
    // Only clients can cancel agreements.
    if (req.user.role !== "client") {
      return res.status(403).json({
        message: "Only clients can cancel agreements"
      });
    }

    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid agreement ID"
      });
    }

    const agreement = await Agreement.findById(id);

    if (!agreement) {
      return res.status(404).json({
        message: "Agreement not found"
      });
    }

    // Verify agreement ownership.
    if (agreement.client.toString() !== req.user.id) {
      return res.status(403).json({
        message: "You are not authorized to cancel this agreement"
      });
    }

    // Only pending or rejected agreements can be cancelled.
    if (!["pending", "rejected"].includes(agreement.status)) {
      return res.status(400).json({
        message: "Only pending or rejected agreements can be cancelled"
      });
    }

    // Update status without modifying revision history.
    agreement.status = "cancelled";

    await agreement.save();

    return res.status(200).json({
      message: "Agreement cancelled successfully",
      agreement: {
        _id: agreement._id,
        status: agreement.status
      }
    });

  } catch (error) {
    console.error("Cancel Agreement Error:", error);

    return res.status(500).json({
      message: "Server error while cancelling agreement"
    });
  }
};


// ==========================================
// EXPORT CONTROLLERS
// ==========================================
module.exports = {
  createAgreement,
  getMyAgreements,
  getAgreementById,
  respondToAgreement,
  reviseAgreement,
  cancelAgreement
};
