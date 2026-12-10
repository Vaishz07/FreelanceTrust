
const mongoose = require("mongoose");

// Freelancer join request
const joinRequestSchema = new mongoose.Schema(
  {
    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending"
    },

    requestedAt: {
      type: Date,
      default: Date.now
    }
  }
);

// Approved project members
const memberSchema = new mongoose.Schema(
  {
    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    joinedAt: {
      type: Date,
      default: Date.now
    }
  }
);

const projectSchema = new mongoose.Schema(
  {
    // Basic project information
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000
    },

    // Client who created the room
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // Maximum number of freelancers allowed
    maxFreelancers: {
      type: Number,
      required: true,
      default: 1,
      min: 1,
      max: 10,
      validate: {
        validator: Number.isInteger,
        message: "Maximum freelancers must be a whole number"
      }
    },

    // Approved freelancers
    members: {
      type: [memberSchema],
      default: []
    },

    // Freelancer joining requests
    joinRequests: {
      type: [joinRequestSchema],
      default: []
    },

    // Total project budget
    budget: {
      type: Number,
      required: true,
      min: 1
    },

    currency: {
      type: String,
      default: "INR"
    },

    // Project deadline
    deadline: {
      type: Date,
      required: true
    },

    // Unique invitation code
    invitationCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true
    },

    // Project status
    status: {
      type: String,
      enum: ["open", "active", "completed", "cancelled"],
      default: "open"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Project", projectSchema);
