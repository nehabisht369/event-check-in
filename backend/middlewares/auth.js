const jwt = require("jsonwebtoken");
const Organizer = require("../models/Organizer");
const config = require("../config/config");

// Protect routes - verify JWT token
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

      // Get organizer from token
      const organizer = await Organizer.findById(decoded.id);

      if (!organizer) {
        return res.status(401).json({
          success: false,
          error: "Not authorized to access this route",
        });
      }

      // Check if organizer is active
      if (organizer.status !== "active") {
        return res.status(401).json({
          success: false,
          error: "Account is inactive",
        });
      }

      req.organizer = {
        id: organizer._id,
        email: organizer.email,
        role: organizer.role,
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

// Grant access to specific roles
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.organizer.role)) {
      return res.status(403).json({
        success: false,
        error: `User role ${req.organizer.role} is not authorized to access this route`,
      });
    }
    next();
  };
};

module.exports = {
  protect,
  authorize,
};
