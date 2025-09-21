const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const mongoose = require("mongoose");
const path = require("path");
const connectDB = require("./config/database");
const errorHandler = require("./middlewares/errorHandler");
const config = require("./config/config");

// ========================================
// ENVIRONMENT & DATABASE SETUP
// ========================================

// Load environment variables from .env file
dotenv.config();

// Connect to MongoDB database
connectDB();

// ========================================
// ROUTE IMPORTS
// ========================================
const authRoutes = require("./routes/authRoutes"); // Authentication routes
const registerRoutes = require("./routes/registerRoutes"); // Registration routes
const participantRoutes = require("./routes/participantRoutes"); // Participant routes
const eventRoutes = require("./routes/eventRoutes"); // Event management routes
const attendeeRoutes = require("./routes/attendeeRoutes"); // Attendee management routes
const insightsRoutes = require("./routes/insightsRoutes"); // AI insights routes

const app = express();

// ========================================
// MIDDLEWARE SETUP
// ========================================

// Parse JSON request bodies
app.use(express.json());
// Parse URL-encoded request bodies
app.use(express.urlencoded({ extended: true }));

// Serve static files from uploads directory
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Enable CORS for frontend communication
app.use(
  cors({
    origin: true, // Allow all origins for development
    credentials: true,
  })
);

// ========================================
// API ROUTES
// ========================================

// Mount API routes with their respective prefixes
app.use("/api/auth", authRoutes); // /api/auth/* - Authentication endpoints
app.use("/api/register", registerRoutes); // /api/register/* - Registration endpoints
app.use("/api/participants", participantRoutes); // /api/participants/* - Participant endpoints
app.use("/api/events", eventRoutes); // /api/events/* - Event management endpoints
app.use("/api/attendees", attendeeRoutes); // /api/attendees/* - Attendee management endpoints
app.use("/api/insights", insightsRoutes); // /api/insights/* - AI insights endpoints

// ========================================
// HEALTH CHECK & ERROR HANDLING
// ========================================

// Health check endpoint to verify API is running
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Event Participation Management API is running",
    timestamp: new Date().toISOString(),
  });
});

// 404 handler for undefined routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: "Route not found",
  });
});

// Global error handler middleware
app.use(errorHandler);

// ========================================
// SERVER STARTUP
// ========================================

const PORT = 5001;

const server = app.listen(PORT, () => {
  console.log(`Server running in ${config.NODE_ENV} mode on port ${PORT}`);
});

// Handle unhandled promise rejections gracefully
process.on("unhandledRejection", (err, promise) => {
  console.log(`Error: ${err.message}`);
  // Close server & exit process
  server.close(() => process.exit(1));
});

// ========================================
// DATABASE CONNECTION HANDLER
// ========================================

// Create default organizer and participant on startup
const createDefaultUsers = async () => {
  try {
    const Organizer = require("./models/Organizer");
    const Participant = require("./models/Participant");

    // Create default organizer
    const organizerExists = await Organizer.findOne({
      email: "organizer@event.com",
    });

    if (!organizerExists) {
      const defaultOrganizer = await Organizer.create({
        name: "Event Organizer",
        email: "organizer@event.com",
        password: "password123",
        organization: "Event Management Co.",
        role: "organizer",
      });

      console.log("✓ Default organizer created:", defaultOrganizer.email);
    } else {
      console.log("✓ Default organizer already exists:", organizerExists.email);
    }

    // Create default participant
    const participantExists = await Participant.findOne({
      email: "participant@event.com",
    });

    if (!participantExists) {
      const defaultParticipant = await Participant.create({
        name: "Event Participant",
        email: "participant@event.com",
        password: "password123",
        department: "Engineering",
        organization: "Tech Corp",
        role: "participant",
      });

      console.log("✓ Default participant created:", defaultParticipant.email);
    } else {
      console.log(
        "✓ Default participant already exists:",
        participantExists.email
      );
    }
  } catch (error) {
    console.error("✗ Error creating default users:", error.message);
  }
};

// Log successful database connection
mongoose.connection.once("connected", () => {
  console.log("✓ Database connected successfully");
  createDefaultUsers();
  console.log("✓ Event Participation Management System is ready");
});
