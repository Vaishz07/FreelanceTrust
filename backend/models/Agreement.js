
const mongoose = require("mongoose");

// Previous agreement versions
const revisionSchema = new mongoose.Schema(
  {
    revisionNumber: {
      type: Number,
      required: true
    },

    scopeOfWork: {
      type: String,
      required: true
    },

    expectedDeliverables: {
      type: [String],
      default: []
    },

    amount: {
      type: Number,
      required: true
    },

    currency: {
      type: String,
      required: true
    },

    deadline: {
      type: Date,
      required: true
    },

    terms: {
      type: String,
      default: ""
    },

    revisedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    revisedAt: {
      type: Date,
      default: Date.now
    }
  },
  { _id: false }
);

// Individual Freelancer Agreement
const agreementSchema = new mongoose.Schema(
  {
    // Related Project Room
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true
    },

    // Client creating the agreement
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // Freelancer receiving the agreement
    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // Work responsibilities
    scopeOfWork: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 5000
    },

    // Expected deliverables
    expectedDeliverables: {
      type: [String],
      default: [],
      validate: {
        validator: function (value) {
          return (
            Array.isArray(value) &&
            value.every(
              item =>
                typeof item === "string" &&
                item.trim().length > 0
            )
          );
        },
        message: "Expected deliverables must contain valid strings"
      }
    },

    // Individual freelancer compensation
    amount: {
      type: Number,
      required: true,
      min: 0.01
    },

    currency: {
      type: String,
      required: true,
      default: "INR",
      uppercase: true,
      trim: true
    },

    // Agreement deadline
    deadline: {
      type: Date,
      required: true
    },

    // Additional conditions
    terms: {
      type: String,
      default: "",
      trim: true,
      maxlength: 10000
    },

    // Agreement status
    status: {
      type: String,
      enum: [
        "pending",
        "accepted",
        "rejected",
        "cancelled"
      ],
      default: "pending"
    },

    // Previous agreement versions
    revisionHistory: {
      type: [revisionSchema],
      default: []
    },

    // Freelancer response timestamp
    respondedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model(
  "Agreement",
  agreementSchema
);
