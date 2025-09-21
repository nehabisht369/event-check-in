const express = require("express");
const {
  registerUser,
  registerOrganizer,
  registerParticipant,
  getRegistrationStats,
} = require("../controllers/registerController");
const { protect, authorize } = require("../middlewares/auth");

const router = express.Router();

// Public registration routes
router.post("/", registerUser); // Unified registration endpoint
router.post("/organizer", registerOrganizer); // Organizer-specific registration
router.post("/participant", registerParticipant); // Participant-specific registration

// Protected routes for statistics (admin/organizer only)
router.get(
  "/stats",
  protect,
  authorize("organizer", "admin"),
  getRegistrationStats
);

module.exports = router;
