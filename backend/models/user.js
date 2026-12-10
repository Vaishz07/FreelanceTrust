
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true
    },

    
email: {
  type: String,
  required: true,
  unique: true,
  lowercase: true,
  trim: true,
  match: [
    /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/,
    "Please enter a valid email address"
  ]
},


    password: {
      type: String,
      required: true,
      minlength: 8
    },

    // Stores hashes of previously used passwords
    passwordHistory: {
      type: [String],
      default: []
    },

    role: {
      type: String,
      enum: ["client", "freelancer", "admin"],
      default: "client"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("User", userSchema);
