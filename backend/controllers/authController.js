const jwt = require("jsonwebtoken");
const Organizer = require("../models/Organizer");
const config = require("../config/config");

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, config.JWT_SECRET || "your-secret-key", {
    expiresIn: config.JWT_EXPIRE || "30d",
  });
};

// Register Organizer
const registerOrganizer = async (req, res) => {
  try {
    const { name, email, password, organization, phone } = req.body;

    // Check if organizer already exists
    const existingOrganizer = await Organizer.findOne({ email });
    if (existingOrganizer) {
      return res.status(400).json({
        success: false,
        error: "Organizer with this email already exists",
      });
    }

    // Create organizer
    const organizer = await Organizer.create({
      name,
      email,
      password,
      organization,
      phone,
    });

    // Generate token
    const token = generateToken(organizer._id);

    res.status(201).json({
      success: true,
      message: "Organizer registered successfully",
      token,
      organizer: {
        id: organizer._id,
        name: organizer.name,
        email: organizer.email,
        role: organizer.role,
        organization: organizer.organization,
        status: organizer.status,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Registration failed",
      details: error.message,
    });
  }
};

// Login Organizer
const loginOrganizer = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check if organizer exists
    const organizer = await Organizer.findOne({ email }).select("+password");
    if (!organizer) {
      return res.status(401).json({
        success: false,
        error: "Invalid credentials",
      });
    }

    // Check if organizer is active
    if (organizer.status !== "active") {
      return res.status(401).json({
        success: false,
        error: "Account is inactive. Please contact administrator.",
      });
    }

    // Check password
    const isPasswordValid = await organizer.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        error: "Invalid credentials",
      });
    }

    // Generate token
    const token = generateToken(organizer._id);

    res.json({
      success: true,
      message: "Login successful",
      token,
      organizer: {
        id: organizer._id,
        name: organizer.name,
        email: organizer.email,
        role: organizer.role,
        organization: organizer.organization,
        status: organizer.status,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Login failed",
      details: error.message,
    });
  }
};

// Get current organizer profile
const getProfile = async (req, res) => {
  try {
    const organizer = await Organizer.findById(req.organizer.id);

    if (!organizer) {
      return res.status(404).json({
        success: false,
        error: "Organizer not found",
      });
    }

    res.json({
      success: true,
      organizer: {
        id: organizer._id,
        name: organizer.name,
        email: organizer.email,
        role: organizer.role,
        organization: organizer.organization,
        status: organizer.status,
        createdAt: organizer.createdAt,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to fetch profile",
      details: error.message,
    });
  }
};

// Update organizer profile
const updateProfile = async (req, res) => {
  try {
    const { name, organization, phone } = req.body;

    const organizer = await Organizer.findByIdAndUpdate(
      req.organizer.id,
      { name, organization, phone },
      { new: true, runValidators: true }
    );

    if (!organizer) {
      return res.status(404).json({
        success: false,
        error: "Organizer not found",
      });
    }

    res.json({
      success: true,
      message: "Profile updated successfully",
      organizer: {
        id: organizer._id,
        name: organizer.name,
        email: organizer.email,
        role: organizer.role,
        organization: organizer.organization,
        status: organizer.status,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Profile update failed",
      details: error.message,
    });
  }
};

// Change password
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    // Get organizer with password
    const organizer = await Organizer.findById(req.organizer.id).select(
      "+password"
    );

    if (!organizer) {
      return res.status(404).json({
        success: false,
        error: "Organizer not found",
      });
    }

    // Verify current password
    const isCurrentPasswordValid = await organizer.comparePassword(
      currentPassword
    );
    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        success: false,
        error: "Current password is incorrect",
      });
    }

    // Update password
    organizer.password = newPassword;
    await organizer.save();

    res.json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Password change failed",
      details: error.message,
    });
  }
};

module.exports = {
  registerOrganizer,
  loginOrganizer,
  getProfile,
  updateProfile,
  changePassword,
};
