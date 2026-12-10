
const User = require("../models/user");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// REGISTER
exports.register = async (req, res) => {
  try {
    const { fullName, email, password, role } = req.body;

    if (!fullName || !email || !password || !role) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    // Validate email format
const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;

if (!emailRegex.test(email.trim())) {
  return res.status(400).json({
    message: "Please enter a valid email address"
  });
}

    if (!["client", "freelancer"].includes(role)) {
      return res.status(400).json({
        message: "Invalid account role"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters"
      });
    }

    const existingUser = await User.findOne({
      email: email.toLowerCase().trim()
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      fullName,
      email,
      password: hashedPassword,
      role
    });

    res.status(201).json({
      message: "Registration successful",
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    res.status(500).json({
      message: "Registration failed",
      error: error.message
    });
  }
};


// LOGIN
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required"
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim()
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d"
      }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    res.status(500).json({
      message: "Login failed",
      error: error.message
    });
  }
};


exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.status(200).json({
      user
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch profile"
    });
  }
};


// UPDATE PROFILE
exports.updateMe = async (req, res) => {
  try {
    // Only allow fullName to be updated
    const allowedFields = ["fullName"];

    const requestBody = req.body || {};

    const invalidFields = Object.keys(requestBody).filter(
    (field) => !allowedFields.includes(field)
    );

    if (invalidFields.length > 0) {
      return res.status(400).json({
        message: "You are not allowed to update: " + invalidFields.join(", ")
      });
    }

    const { fullName } = requestBody;

    if (!fullName || typeof fullName !== "string" || !fullName.trim()) {
      return res.status(400).json({
        message: "Full name is required"
      });
    }

    if (fullName.trim().length < 2) {
      return res.status(400).json({
        message: "Full name must contain at least 2 characters"
      });
    }


    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    user.fullName = fullName.trim();

    await user.save();

    res.status(200).json({
      message: "Profile updated successfully",
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
  console.error("PROFILE UPDATE ERROR:", error);

  res.status(500).json({
    message: "Profile update failed",
    error: error.message
  });
}
};


 
// CHANGE PASSWORD
exports.changePassword = async (req, res) => {
  try {
    const requestBody = req.body || {};

    const allowedFields = [
      "currentPassword",
      "newPassword",
      "confirmNewPassword"
    ];

    const invalidFields = Object.keys(requestBody).filter(
      (field) => !allowedFields.includes(field)
    );

    if (invalidFields.length > 0) {
      return res.status(400).json({
        message: "Invalid fields provided"
      });
    }

    const {
      currentPassword,
      newPassword,
      confirmNewPassword
    } = requestBody;

    if (!currentPassword || !newPassword || !confirmNewPassword) {
      return res.status(400).json({
        message: "All password fields are required"
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        message: "New password must contain at least 8 characters"
      });
    }

    if (newPassword !== confirmNewPassword) {
      return res.status(400).json({
        message: "New passwords do not match"
      });
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    // Verify current password
    const isMatch = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        message: "Current password is incorrect"
      });
    }

    // Prevent reuse of the current password
    const samePassword = await bcrypt.compare(
      newPassword,
      user.password
    );

    if (samePassword) {
      return res.status(400).json({
        message: "New password must be different from current password"
      });
    }

    // Prevent reuse of any previously used password
    const passwordHistory = user.passwordHistory || [];

    for (const oldHash of passwordHistory) {
      const wasUsedBefore = await bcrypt.compare(
        newPassword,
        oldHash
      );

      if (wasUsedBefore) {
        return res.status(400).json({
          message: "You cannot reuse a previously used password"
        });
      }
    }

    // Save the current password hash into history
    user.passwordHistory.push(user.password);

    // Hash and save the new password
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    user.password = hashedPassword;

    await user.save();

    return res.status(200).json({
      message: "Password changed successfully"
    });

  } catch (error) {
    console.error("CHANGE PASSWORD ERROR:", error);

    return res.status(500).json({
      message: "Password change failed"
    });
  }
};
