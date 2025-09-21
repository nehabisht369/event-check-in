const express = require("express");
const {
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
} = require("../controllers/participantController");
const { protect } = require("../middlewares/participantAuth");
const { protect: organizerProtect, authorize } = require("../middlewares/auth");

const router = express.Router();

// Public routes
router.post("/register", registerParticipant);
router.post("/login", loginParticipant);

// Protected routes for participants
router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfile);
router.put("/change-password", protect, changePassword);

// Admin/Organizer only routes
router.get("/", organizerProtect, authorize("organizer", "admin"), getAllParticipants);
router.get("/stats", organizerProtect, authorize("organizer", "admin"), getParticipantStats);
router.get("/:id", organizerProtect, authorize("organizer", "admin"), getParticipantById);
router.put("/:id", organizerProtect, authorize("organizer", "admin"), updateParticipant);
router.delete("/:id", organizerProtect, authorize("admin"), deleteParticipant);

module.exports = router;
