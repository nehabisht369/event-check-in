const jwt = require("jsonwebtoken");
const Participant = require("../models/Participant");
const config = require("../config/config");

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, config.JWT_SECRET || "your-secret-key", {
    expiresIn: config.JWT_EXPIRE || "30d",
  });
};

// Register Participant
const registerParticipant = async (req, res) => {
  try {
    const { name, email, password, department, phone, position, organization } =
      req.body;

    // Check if participant already exists
    const existingParticipant = await Participant.findOne({ email });
    if (existingParticipant) {
      return res.status(400).json({
        success: false,
        error: "Participant with this email already exists",
      });
    }

    // Create participant
    const participant = await Participant.create({
      name,
      email,
      password,
      department,
      phone,
      position,
      organization,
    });

    // Generate token
    const token = generateToken(participant._id);

    res.status(201).json({
      success: true,
      message: "Participant registered successfully",
      token,
      participant: {
        id: participant._id,
        name: participant.name,
        email: participant.email,
        department: participant.department,
        phone: participant.phone,
        position: participant.position,
        organization: participant.organization,
        role: participant.role,
        status: participant.status,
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

// Login Participant
const loginParticipant = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check if participant exists
    const participant = await Participant.findOne({ email }).select(
      "+password"
    );
    if (!participant) {
      return res.status(401).json({
        success: false,
        error: "Invalid credentials",
      });
    }

    // Check if participant is active
    if (participant.status !== "active") {
      return res.status(401).json({
        success: false,
        error: "Account is inactive. Please contact administrator.",
      });
    }

    // Check password
    const isPasswordValid = await participant.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        error: "Invalid credentials",
      });
    }

    // Generate token
    const token = generateToken(participant._id);

    res.json({
      success: true,
      message: "Login successful",
      token,
      participant: {
        id: participant._id,
        name: participant.name,
        email: participant.email,
        department: participant.department,
        phone: participant.phone,
        position: participant.position,
        organization: participant.organization,
        role: participant.role,
        status: participant.status,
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

// Get all participants (Admin/Organizer only)
const getAllParticipants = async (req, res) => {
  try {
    const { page = 1, limit = 10, department, status } = req.query;

    const filter = {};
    if (department) filter.department = { $regex: department, $options: "i" };
    if (status) filter.status = status;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const participants = await Participant.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await Participant.countDocuments(filter);

    res.json({
      success: true,
      participants,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(total / limitNum),
        totalItems: total,
        hasNext: skip + limitNum < total,
        hasPrev: pageNum > 1,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to fetch participants",
      details: error.message,
    });
  }
};

// Get participant by ID
const getParticipantById = async (req, res) => {
  try {
    const participant = await Participant.findById(req.params.id);
    if (!participant) {
      return res.status(404).json({
        success: false,
        error: "Participant not found",
      });
    }
    res.json({
      success: true,
      participant,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to fetch participant",
      details: error.message,
    });
  }
};

// Get current participant profile
const getProfile = async (req, res) => {
  try {
    const participant = await Participant.findById(req.participant.id);

    if (!participant) {
      return res.status(404).json({
        success: false,
        error: "Participant not found",
      });
    }

    res.json({
      success: true,
      participant: {
        id: participant._id,
        name: participant.name,
        email: participant.email,
        department: participant.department,
        phone: participant.phone,
        position: participant.position,
        organization: participant.organization,
        role: participant.role,
        status: participant.status,
        createdAt: participant.createdAt,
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

// Update participant profile
const updateProfile = async (req, res) => {
  try {
    const { name, department, phone, position, organization } = req.body;

    const participant = await Participant.findByIdAndUpdate(
      req.participant.id,
      { name, department, phone, position, organization },
      { new: true, runValidators: true }
    );

    if (!participant) {
      return res.status(404).json({
        success: false,
        error: "Participant not found",
      });
    }

    res.json({
      success: true,
      message: "Profile updated successfully",
      participant: {
        id: participant._id,
        name: participant.name,
        email: participant.email,
        department: participant.department,
        phone: participant.phone,
        position: participant.position,
        organization: participant.organization,
        role: participant.role,
        status: participant.status,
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

    // Get participant with password
    const participant = await Participant.findById(req.participant.id).select(
      "+password"
    );

    if (!participant) {
      return res.status(404).json({
        success: false,
        error: "Participant not found",
      });
    }

    // Verify current password
    const isCurrentPasswordValid = await participant.comparePassword(
      currentPassword
    );
    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        success: false,
        error: "Current password is incorrect",
      });
    }

    // Update password
    participant.password = newPassword;
    await participant.save();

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

// Update participant (Admin/Organizer only)
const updateParticipant = async (req, res) => {
  try {
    const { name, department, phone, position, organization, status } =
      req.body;

    const participant = await Participant.findByIdAndUpdate(
      req.params.id,
      { name, department, phone, position, organization, status },
      { new: true, runValidators: true }
    );

    if (!participant) {
      return res.status(404).json({
        success: false,
        error: "Participant not found",
      });
    }

    res.json({
      success: true,
      message: "Participant updated successfully",
      participant,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Participant update failed",
      details: error.message,
    });
  }
};

// Delete participant (Admin only)
const deleteParticipant = async (req, res) => {
  try {
    const participant = await Participant.findByIdAndDelete(req.params.id);

    if (!participant) {
      return res.status(404).json({
        success: false,
        error: "Participant not found",
      });
    }

    res.json({
      success: true,
      message: "Participant deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Participant deletion failed",
      details: error.message,
    });
  }
};

// Get participant statistics
const getParticipantStats = async (req, res) => {
  try {
    const totalParticipants = await Participant.countDocuments();
    const activeParticipants = await Participant.countDocuments({
      status: "active",
    });
    const inactiveParticipants = totalParticipants - activeParticipants;

    // Department breakdown
    const departmentStats = await Participant.aggregate([
      {
        $group: {
          _id: "$department",
          count: { $sum: 1 },
          active: {
            $sum: { $cond: [{ $eq: ["$status", "active"] }, 1, 0] },
          },
        },
      },
      { $sort: { count: -1 } },
    ]);

    // Recent registrations (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const recentRegistrations = await Participant.countDocuments({
      createdAt: { $gte: thirtyDaysAgo },
    });

    res.json({
      success: true,
      statistics: {
        totalParticipants,
        activeParticipants,
        inactiveParticipants,
        recentRegistrations,
        departmentStats,
        lastUpdated: new Date(),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to fetch participant statistics",
      details: error.message,
    });
  }
};

module.exports = {
  registerParticipant,
  loginParticipant,
  getAllParticipants,
  getParticipantById,
  getProfile,
  updateProfile,
  changePassword,
  updateParticipant,
  deleteParticipant,
  getParticipantStats,
};
