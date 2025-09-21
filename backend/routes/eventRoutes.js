const express = require("express");
const {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  getEventStats,
  getEventsByOrganizer,
  getUpcomingEvents,
  cloneEvent,
  getEventAnalytics,
  searchEvents,
} = require("../controllers/eventController");
const { protect, authorize } = require("../middlewares/auth");

const router = express.Router();

// Public routes
router.get("/upcoming", getUpcomingEvents);
router.get("/search", searchEvents);
router.get("/:id", getEventById);

// Protected routes for organizers
router.post("/", protect, authorize("organizer", "admin"), createEvent);
router.get("/", protect, authorize("organizer", "admin"), getAllEvents);
router.get("/organizer/events", protect, authorize("organizer", "admin"), getEventsByOrganizer);
router.get("/:id/stats", protect, authorize("organizer", "admin"), getEventStats);
router.get("/:id/analytics", protect, authorize("organizer", "admin"), getEventAnalytics);
router.put("/:id", protect, authorize("organizer", "admin"), updateEvent);
router.delete("/:id", protect, authorize("organizer", "admin"), deleteEvent);
router.post("/:id/clone", protect, authorize("organizer", "admin"), cloneEvent);

module.exports = router;