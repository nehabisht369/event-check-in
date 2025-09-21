const Event = require("../models/Event");

// Create a new event
const createEvent = async (req, res) => {
  const { name, description, date, location, organizer, organizerEmail, maxAttendees, checkInStartTime, checkInEndTime } = req.body;
  
  try {
    const event = await Event.create({
      name,
      description,
      date: new Date(date),
      location,
      organizer,
      organizerEmail,
      maxAttendees: maxAttendees || null,
      checkInStartTime: checkInStartTime ? new Date(checkInStartTime) : null,
      checkInEndTime: checkInEndTime ? new Date(checkInEndTime) : null
    });

    res.status(201).json({
      success: true,
      event
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to create event", details: err.message });
  }
};

// Get all events
const getAllEvents = async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  
  try {
    const filter = {};
    if (status) filter.status = status;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const events = await Event.find(filter)
      .sort({ date: 1 })
      .skip(skip)
      .limit(limitNum);

    const total = await Event.countDocuments(filter);

    res.json({
      events,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(total / limitNum),
        totalItems: total,
        hasNext: skip + limitNum < total,
        hasPrev: pageNum > 1
      }
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch events", details: err.message });
  }
};

// Get event by ID
const getEventById = async (req, res) => {
  const { id } = req.params;
  
  try {
    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }
    res.json(event);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch event", details: err.message });
  }
};

// Update event
const updateEvent = async (req, res) => {
  const { id } = req.params;
  const updateData = req.body;
  
  try {
    // Convert date strings to Date objects if present
    if (updateData.date) updateData.date = new Date(updateData.date);
    if (updateData.checkInStartTime) updateData.checkInStartTime = new Date(updateData.checkInStartTime);
    if (updateData.checkInEndTime) updateData.checkInEndTime = new Date(updateData.checkInEndTime);

    const event = await Event.findByIdAndUpdate(id, updateData, { new: true });
    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    res.json({
      success: true,
      event
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to update event", details: err.message });
  }
};

// Delete event
const deleteEvent = async (req, res) => {
  const { id } = req.params;
  
  try {
    const event = await Event.findByIdAndDelete(id);
    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    res.json({
      success: true,
      message: "Event deleted successfully"
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete event", details: err.message });
  }
};

// Get event statistics
const getEventStats = async (req, res) => {
  const { id } = req.params;
  
  try {
    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    const Attendee = require("../models/Attendee");
    const totalAttendees = await Attendee.countDocuments({ eventId: id });
    const checkedInAttendees = await Attendee.countDocuments({ eventId: id, checkedIn: true });
    const pendingAttendees = totalAttendees - checkedInAttendees;

    // Check if event has reached capacity
    const capacityReached = event.maxAttendees && totalAttendees >= event.maxAttendees;

    res.json({
      event: {
        id: event._id,
        name: event.name,
        date: event.date,
        status: event.status,
        maxAttendees: event.maxAttendees
      },
      statistics: {
        totalAttendees,
        checkedInAttendees,
        pendingAttendees,
        checkInRate: totalAttendees > 0 ? ((checkedInAttendees / totalAttendees) * 100).toFixed(1) : 0,
        capacityReached,
        availableSpots: event.maxAttendees ? event.maxAttendees - totalAttendees : null
      }
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch event statistics", details: err.message });
  }
};

// Get events by organizer
const getEventsByOrganizer = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, eventType } = req.query;
    const organizerId = req.organizer.id;

    const filter = { organizerId };
    if (status) filter.status = status;
    if (eventType) filter.eventType = eventType;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const events = await Event.find(filter)
      .sort({ date: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await Event.countDocuments(filter);

    res.json({
      success: true,
      events,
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
      error: "Failed to fetch events",
      details: error.message,
    });
  }
};

// Get upcoming events (public)
const getUpcomingEvents = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const currentDate = new Date();

    const events = await Event.find({
      isPublic: true,
      status: { $in: ["UPCOMING", "ONGOING"] },
      date: { $gte: currentDate },
    })
      .select("name description date location eventType category maxAttendees")
      .sort({ date: 1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      events,
      count: events.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to fetch upcoming events",
      details: error.message,
    });
  }
};

// Clone event
const cloneEvent = async (req, res) => {
  try {
    const originalEvent = await Event.findById(req.params.id);
    if (!originalEvent) {
      return res.status(404).json({
        success: false,
        error: "Event not found",
      });
    }

    // Check if organizer owns the event or is admin
    if (originalEvent.organizerId.toString() !== req.organizer.id && req.organizer.role !== "admin") {
      return res.status(403).json({
        success: false,
        error: "Not authorized to clone this event",
      });
    }

    // Create new event with modified data
    const newEventData = {
      ...originalEvent.toObject(),
      _id: undefined,
      name: `${originalEvent.name} (Copy)`,
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      status: "UPCOMING",
      createdAt: undefined,
      updatedAt: undefined,
    };

    const clonedEvent = await Event.create(newEventData);

    res.status(201).json({
      success: true,
      message: "Event cloned successfully",
      event: clonedEvent,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to clone event",
      details: error.message,
    });
  }
};

// Get event analytics
const getEventAnalytics = async (req, res) => {
  try {
    const eventId = req.params.id;
    const event = await Event.findById(eventId);

    if (!event) {
      return res.status(404).json({
        success: false,
        error: "Event not found",
      });
    }

    // Check authorization
    if (event.organizerId.toString() !== req.organizer.id && req.organizer.role !== "admin") {
      return res.status(403).json({
        success: false,
        error: "Not authorized to view this event analytics",
      });
    }

    const Attendee = require("../models/Attendee");

    // Basic statistics
    const totalAttendees = await Attendee.countDocuments({ eventId });
    const checkedInAttendees = await Attendee.countDocuments({ eventId, checkedIn: true });
    const pendingAttendees = totalAttendees - checkedInAttendees;

    // Department breakdown
    const departmentStats = await Attendee.aggregate([
      { $match: { eventId: mongoose.Types.ObjectId(eventId) } },
      {
        $group: {
          _id: "$department",
          total: { $sum: 1 },
          checkedIn: { $sum: { $cond: ["$checkedIn", 1, 0] } },
        },
      },
      { $sort: { total: -1 } },
    ]);

    // Check-in time analysis
    const checkInTimes = await Attendee.find({ eventId, checkedIn: true })
      .select("checkInTime")
      .sort({ checkInTime: 1 });

    // Peak hours analysis
    const hourlyStats = {};
    checkInTimes.forEach((attendee) => {
      if (attendee.checkInTime) {
        const hour = new Date(attendee.checkInTime).getHours();
        hourlyStats[hour] = (hourlyStats[hour] || 0) + 1;
      }
    });

    // Find peak hour
    const peakHour = Object.keys(hourlyStats).reduce((a, b) =>
      hourlyStats[a] > hourlyStats[b] ? a : b
    );

    res.json({
      success: true,
      analytics: {
        event: {
          id: event._id,
          name: event.name,
          date: event.date,
          location: event.location,
        },
        attendance: {
          totalAttendees,
          checkedInAttendees,
          pendingAttendees,
          checkInRate: totalAttendees > 0 ? ((checkedInAttendees / totalAttendees) * 100).toFixed(2) : 0,
        },
        departmentStats,
        hourlyStats,
        peakHour: peakHour ? `${peakHour}:00 - ${peakHour}:59` : null,
        lastUpdated: new Date(),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to fetch event analytics",
      details: error.message,
    });
  }
};

// Search events
const searchEvents = async (req, res) => {
  try {
    const { q, category, eventType, location, dateFrom, dateTo } = req.query;
    const { page = 1, limit = 10 } = req.query;

    const filter = { isPublic: true };
    
    if (q) {
      filter.$or = [
        { name: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
        { location: { $regex: q, $options: "i" } },
      ];
    }
    
    if (category) filter.category = { $regex: category, $options: "i" };
    if (eventType) filter.eventType = eventType;
    if (location) filter.location = { $regex: location, $options: "i" };
    
    if (dateFrom || dateTo) {
      filter.date = {};
      if (dateFrom) filter.date.$gte = new Date(dateFrom);
      if (dateTo) filter.date.$lte = new Date(dateTo);
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const events = await Event.find(filter)
      .select("name description date location eventType category organizerName")
      .sort({ date: 1 })
      .skip(skip)
      .limit(limitNum);

    const total = await Event.countDocuments(filter);

    res.json({
      success: true,
      events,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(total / limitNum),
        totalItems: total,
        hasNext: skip + limitNum < total,
        hasPrev: pageNum > 1,
      },
      searchQuery: { q, category, eventType, location, dateFrom, dateTo },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to search events",
      details: error.message,
    });
  }
};

module.exports = {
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
};
