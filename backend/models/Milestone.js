
const mongoose = require("mongoose");

const milestoneSchema = new mongoose.Schema(
  {
    // Agreement to which this milestone belongs
    agreement: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Agreement",
      required: true
    },

    // Project associated with the agreement
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true
    },

    // Client responsible for this milestone
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // Freelancer assigned to this milestone
    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // Milestone title
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 150
    },

    // Milestone description
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 3000
    },

    // Expected deliverables
    expectedDeliverables: {
      type: [String],
      required: true,
      validate: {
        validator: function (value) {
          return (
            Array.isArray(value) &&
            value.length > 0 &&
            value.length <= 50 &&
            value.every(
              item =>
                typeof item === "string" &&
                item.trim().length > 0 &&
                item.trim().length <= 500
            )
          );
        },
        message: "Provide valid expected deliverables"
      }
    },

    // Individual milestone amount
    amount: {
      type: Number,
      required: true,
      min: 0.01
    },

    // Currency
    currency: {
      type: String,
      required: true,
      default: "INR",
      uppercase: true,
      trim: true
    },

    // Milestone deadline
    deadline: {
      type: Date,
      required: true
    },

    // Milestone progress status
    status: {
      type: String,
      enum: [
        "pending",
        "in_progress",
        "submitted",
        "under_review",
        "approved",
        "revision_requested",
        "completed"
      ],
      default: "pending"
    },

    // Client feedback when revision is requested
    revisionNote: {
      type: String,
      default: "",
      trim: true,
      maxlength: 3000
    },

    // Submission and review timestamps
    submittedAt: {
      type: Date,
      default: null
    },

    reviewedAt: {
      type: Date,
      default: null
    },

    completedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Efficiently retrieve milestones belonging to an agreement
milestoneSchema.index({
  agreement: 1,
  createdAt: 1
});

// Retrieve milestones for a freelancer
milestoneSchema.index({
  freelancer: 1,
  status: 1
});

module.exports = mongoose.model("Milestone", milestoneSchema);
