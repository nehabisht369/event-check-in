const jwt = require("jsonwebtoken");
const Organizer = require("../models/Organizer");
const Participant = require("../models/Participant");
const config = require("../config/config");

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, config.JWT_SECRET || "your-secret-key", {
    expiresIn: config.JWT_EXPIRE || "30d",
  });
};

// Unified registration endpoint
const registerUser = async (req, res) => {
  try {
    const {
      role,
      name,
      email,
      password,
      organization,
      phone,
      department,
      position,
    } = req.body;

    // Validate required fields
    if (!role || !name || !email || !password) {
      return res.status(400).json({
        success: false,
        error: "Role, name, email, and password are required",
      });
    }

    // Validate role
    if (!["organizer", "participant"].includes(role)) {
      return res.status(400).json({
        success: false,
        error: "Invalid role. Must be 'organizer' or 'participant'",
      });
    }

    // Validate email format
    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        error: "Please enter a valid email address",
      });
    }

    // Validate password strength
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        error: "Password must be at least 6 characters long",
      });
    }

    // Check if user already exists in either collection
    const existingOrganizer = await Organizer.findOne({ email });
    const existingParticipant = await Participant.findOne({ email });

    if (existingOrganizer || existingParticipant) {
      return res.status(400).json({
        success: false,
        error: "User with this email already exists",
      });
    }

    let user, token, userData;

    if (role === "organizer") {
      // Validate organizer-specific fields
      if (!organization) {
        return res.status(400).json({
          success: false,
          error: "Organization is required for organizers",
        });
      }

      // Create organizer
      user = await Organizer.create({
        name,
        email,
        password,
        organization,
        phone,
      });

      token = generateToken(user._id);
      userData = {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organization: user.organization,
        status: user.status,
      };
    } else if (role === "participant") {
      // Validate participant-specific fields
      if (!department) {
        return res.status(400).json({
          success: false,
          error: "Department is required for participants",
        });
      }

      // Create participant
      user = await Participant.create({
        name,
        email,
        password,
        department,
        phone,
        position,
        organization,
      });

      token = generateToken(user._id);
      userData = {
        id: user._id,
        name: user.name,
        email: user.email,
        department: user.department,
        phone: user.phone,
        position: user.position,
        organization: user.organization,
        role: user.role,
        status: user.status,
      };
    }

    res.status(201).json({
      success: true,
      message: `${
        role.charAt(0).toUpperCase() + role.slice(1)
      } registered successfully`,
      token,
      user: userData,
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({
      success: false,
      error: "Registration failed",
      details: error.message,
    });
  }
};

// Register organizer (specific endpoint)
const registerOrganizer = async (req, res) => {
  try {
    const { name, email, password, organization, phone } = req.body;

    // Validate required fields
    if (!name || !email || !password || !organization) {
      return res.status(400).json({
        success: false,
        error: "Name, email, password, and organization are required",
      });
    }

    // Validate email format
    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        error: "Please enter a valid email address",
      });
    }

    // Validate password strength
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        error: "Password must be at least 6 characters long",
      });
    }

    // Check if organizer already exists
    const existingOrganizer = await Organizer.findOne({ email });
    if (existingOrganizer) {
      return res.status(400).json({
        success: false,
        error: "Organizer with this email already exists",
      });
    }

    // Check if email exists in participants
    const existingParticipant = await Participant.findOne({ email });
    if (existingParticipant) {
      return res.status(400).json({
        success: false,
        error:
          "Email is already registered as a participant. Please use a different email.",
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
        phone: organizer.phone,
        status: organizer.status,
      },
    });
  } catch (error) {
    console.error("Organizer registration error:", error);
    res.status(500).json({
      success: false,
      error: "Organizer registration failed",
      details: error.message,
    });
  }
};

// Register participant (specific endpoint)
const registerParticipant = async (req, res) => {
  try {
    const { name, email, password, department, phone, position, organization } =
      req.body;

    // Validate required fields
    if (!name || !email || !password || !department) {
      return res.status(400).json({
        success: false,
        error: "Name, email, password, and department are required",
      });
    }

    // Validate email format
    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        error: "Please enter a valid email address",
      });
    }

    // Validate password strength
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        error: "Password must be at least 6 characters long",
      });
    }

    // Check if participant already exists
    const existingParticipant = await Participant.findOne({ email });
    if (existingParticipant) {
      return res.status(400).json({
        success: false,
        error: "Participant with this email already exists",
      });
    }

    // Check if email exists in organizers
    const existingOrganizer = await Organizer.findOne({ email });
    if (existingOrganizer) {
      return res.status(400).json({
        success: false,
        error:
          "Email is already registered as an organizer. Please use a different email.",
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
    console.error("Participant registration error:", error);
    res.status(500).json({
      success: false,
      error: "Participant registration failed",
      details: error.message,
    });
  }
};

// Get registration statistics
const getRegistrationStats = async (req, res) => {
  try {
    const totalOrganizers = await Organizer.countDocuments();
    const totalParticipants = await Participant.countDocuments();
    const activeOrganizers = await Organizer.countDocuments({
      status: "active",
    });
    const activeParticipants = await Participant.countDocuments({
      status: "active",
    });

    // Recent registrations (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentOrganizers = await Organizer.countDocuments({
      createdAt: { $gte: thirtyDaysAgo },
    });
    const recentParticipants = await Participant.countDocuments({
      createdAt: { $gte: thirtyDaysAgo },
    });

    res.json({
      success: true,
      statistics: {
        organizers: {
          total: totalOrganizers,
          active: activeOrganizers,
          recent: recentOrganizers,
        },
        participants: {
          total: totalParticipants,
          active: activeParticipants,
          recent: recentParticipants,
        },
        totalUsers: totalOrganizers + totalParticipants,
        lastUpdated: new Date(),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to fetch registration statistics",
      details: error.message,
    });
  }
};

module.exports = {
  registerUser,
  registerOrganizer,
  registerParticipant,
  getRegistrationStats,
};
