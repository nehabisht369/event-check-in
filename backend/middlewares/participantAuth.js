const jwt = require("jsonwebtoken");
const Participant = require("../models/Participant");
const config = require("../config/config");

// Protect routes - verify JWT token for participants
const protect = async (req, res, next) => {
  try {
    let token;

    // Check for token in headers
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    // Make sure token exists
    if (!token) {
      return res.status(401).json({
        success: false,
        error: "Not authorized to access this route",
      });
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, config.JWT_SECRET || "your-secret-key");

      // Get participant from token
      const participant = await Participant.findById(decoded.id);

      if (!participant) {
        return res.status(401).json({
          success: false,
          error: "Not authorized to access this route",
        });
      }

      // Check if participant is active
      if (participant.status !== "active") {
        return res.status(401).json({
          success: false,
          error: "Account is inactive",
        });
      }

      req.participant = {
        id: participant._id,
        email: participant.email,
        role: participant.role,
      };

      next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        error: "Not authorized to access this route",
      });
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: "Server error in authentication",
      details: error.message,
    });
  }
};

module.exports = {
  protect,
};
