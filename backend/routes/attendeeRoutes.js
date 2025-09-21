const express = require("express");
const {
  registerAttendee,
  checkInAttendee,
  getStats,
  getAllAttendees,
  getAttendeeById,
  updateAttendee,
  deleteAttendee,
  bulkRegisterAttendees,
  exportAttendees,
  getAttendeeHistory,
} = require("../controllers/attendeeController");
const { protect, authorize } = require("../middlewares/auth");

const router = express.Router();

// Public routes (for check-in)
router.post("/checkin", checkInAttendee);

// Protected routes for organizers
router.post("/register", protect, authorize("organizer", "admin"), registerAttendee);
router.post("/bulk-register", protect, authorize("organizer", "admin"), bulkRegisterAttendees);
router.get("/stats", protect, authorize("organizer", "admin"), getStats);
router.get("/", protect, authorize("organizer", "admin"), getAllAttendees);
router.get("/export", protect, authorize("organizer", "admin"), exportAttendees);
router.get("/history", protect, authorize("organizer", "admin"), getAttendeeHistory);
router.get("/:id", protect, authorize("organizer", "admin"), getAttendeeById);
router.put("/:id", protect, authorize("organizer", "admin"), updateAttendee);
router.delete("/:id", protect, authorize("admin"), deleteAttendee);

module.exports = router;