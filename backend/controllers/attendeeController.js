const QRCode = require("qrcode");
const crypto = require("crypto");
const Attendee = require("../models/Attendee");
const Event = require("../models/Event");
const Organizer = require("../models/Organizer");

// Register a new attendee with enhanced details
const registerAttendee = async (req, res) => {
  const { name, email, department, phone, position, organization, eventId, notes } = req.body;
  
  try {
    // Validate event exists
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ 
        success: false,
        error: "Event not found" 
      });
    }

    // Check if event allows registration
    if (!event.allowRegistration) {
      return res.status(400).json({ 
        success: false,
        error: "Registration is not allowed for this event" 
      });
    }

    // Check if registration deadline has passed
    if (event.registrationDeadline && new Date() > event.registrationDeadline) {
      return res.status(400).json({ 
        success: false,
        error: "Registration deadline has passed" 
      });
    }

    // Check if event has reached capacity
    if (event.maxAttendees) {
      const currentAttendees = await Attendee.countDocuments({ eventId });
      if (currentAttendees >= event.maxAttendees) {
        return res.status(400).json({ 
          success: false,
          error: "Event has reached maximum capacity" 
        });
      }
    }

    // Check if attendee already exists for this event
    const existingAttendee = await Attendee.findOne({ email, eventId });
    if (existingAttendee) {
      return res.status(400).json({ 
        success: false,
        error: "Attendee with this email is already registered for this event",
        attendee: existingAttendee
      });
    }

    // Generate unique QR code data
    const qrData = crypto.randomBytes(16).toString('hex');
    const qrCode = await QRCode.toDataURL(qrData);

    const attendee = await Attendee.create({ 
      name, 
      email, 
      department, 
      phone,
      position,
      organization,
      qrCode, 
      qrCodeData: qrData,
      eventId,
      organizerId: event.organizerId,
      notes
    });

    res.status(201).json({
      success: true,
      message: "Attendee registered successfully",
      attendee: {
        id: attendee._id,
        name: attendee.name,
        email: attendee.email,
        department: attendee.department,
        phone: attendee.phone,
        position: attendee.position,
        organization: attendee.organization,
        qrCode: attendee.qrCode,
        eventId: attendee.eventId,
        status: attendee.status,
        registrationDate: attendee.registrationDate
      }
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ 
        success: false,
        error: "Email already exists for this event" 
      });
    }
    res.status(500).json({ 
      success: false,
      error: "Registration failed", 
      details: err.message 
    });
  }
};

// Check in attendee using QR code or email
const checkInAttendee = async (req, res) => {
  const { qrCodeData, email } = req.body;
  
  try {
    let attendee = null;

    if (qrCodeData) {
      // Check in using QR code data
      attendee = await Attendee.findOne({ qrCodeData, checkedIn: false });
    } else if (email) {
      // Check in using email (fallback)
      attendee = await Attendee.findOne({ email, checkedIn: false });
    }

    if (!attendee) {
      return res.status(400).json({ 
        error: "Attendee not found or already checked in",
        code: "ALREADY_CHECKED_IN_OR_NOT_FOUND"
      });
    }

    // Prevent duplicate check-ins
    if (attendee.checkedIn) {
      return res.status(400).json({ 
        error: "Attendee has already checked in",
        code: "DUPLICATE_CHECKIN",
        checkInTime: attendee.checkInTime
      });
    }

    // Update attendee with check-in information
    attendee.checkedIn = true;
    attendee.checkInTime = new Date();
    await attendee.save();

    res.json({
      success: true,
      attendee: {
        id: attendee._id,
        name: attendee.name,
        email: attendee.email,
        department: attendee.department,
        checkedIn: attendee.checkedIn,
        checkInTime: attendee.checkInTime
      }
    });
  } catch (err) {
    res.status(500).json({ error: "Check-in failed", details: err.message });
  }
};

// Get comprehensive statistics
const getStats = async (req, res) => {
  const { eventId } = req.query;
  
  try {
    const filter = eventId ? { eventId } : {};
    
    const total = await Attendee.countDocuments(filter);
    const checkedIn = await Attendee.countDocuments({ ...filter, checkedIn: true });
    const pending = total - checkedIn;

    // Get check-in times for analytics
    const checkInTimes = await Attendee.find(
      { ...filter, checkedIn: true },
      { checkInTime: 1 }
    ).sort({ checkInTime: 1 });

    // Calculate peak check-in times
    const hourlyStats = checkInTimes.reduce((acc, attendee) => {
      if (attendee.checkInTime) {
        const hour = attendee.checkInTime.getHours();
        acc[hour] = (acc[hour] || 0) + 1;
      }
      return acc;
    }, {});

    const peakHour = Object.keys(hourlyStats).reduce((a, b) => 
      hourlyStats[a] > hourlyStats[b] ? a : b, '0'
    );

    // Department breakdown
    const departmentStats = await Attendee.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$department',
          total: { $sum: 1 },
          checkedIn: {
            $sum: { $cond: ['$checkedIn', 1, 0] }
          }
        }
      }
    ]);

    res.json({
      total,
      checkedIn,
      pending,
      checkInRate: total > 0 ? ((checkedIn / total) * 100).toFixed(1) : 0,
      peakCheckInHour: peakHour,
      hourlyStats,
      departmentStats,
      lastUpdated: new Date()
    });
  } catch (err) {
    res.status(500).json({ error: "Stats fetch failed", details: err.message });
  }
};

// Get all attendees with pagination
const getAllAttendees = async (req, res) => {
  const { eventId, page = 1, limit = 10, checkedIn, department } = req.query;
  
  try {
    const filter = {};
    if (eventId) filter.eventId = eventId;
    if (checkedIn !== undefined) filter.checkedIn = checkedIn === 'true';
    if (department) filter.department = { $regex: department, $options: 'i' };

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const attendees = await Attendee.find(filter)
      .select('-qrCodeData') // Don't expose QR data
      .sort({ registrationDate: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await Attendee.countDocuments(filter);

    res.json({
      attendees,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(total / limitNum),
        totalItems: total,
        hasNext: skip + limitNum < total,
        hasPrev: pageNum > 1
      }
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch attendees", details: err.message });
  }
};

// Get attendee by ID
const getAttendeeById = async (req, res) => {
  const { id } = req.params;
  
  try {
    const attendee = await Attendee.findById(id).select('-qrCodeData');
    if (!attendee) {
      return res.status(404).json({ error: "Attendee not found" });
    }
    res.json(attendee);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch attendee", details: err.message });
  }
};

// Update attendee
const updateAttendee = async (req, res) => {
  try {
    const { name, email, department, phone, position, organization, notes } = req.body;
    
    const attendee = await Attendee.findByIdAndUpdate(
      req.params.id,
      { name, email, department, phone, position, organization, notes },
      { new: true, runValidators: true }
    );

    if (!attendee) {
      return res.status(404).json({
        success: false,
        error: "Attendee not found",
      });
    }

    res.json({
      success: true,
      message: "Attendee updated successfully",
      attendee,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Attendee update failed",
      details: error.message,
    });
  }
};

// Delete attendee
const deleteAttendee = async (req, res) => {
  try {
    const attendee = await Attendee.findByIdAndDelete(req.params.id);

    if (!attendee) {
      return res.status(404).json({
        success: false,
        error: "Attendee not found",
      });
    }

    res.json({
      success: true,
      message: "Attendee deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Attendee deletion failed",
      details: error.message,
    });
  }
};

// Bulk register attendees
const bulkRegisterAttendees = async (req, res) => {
  try {
    const { attendees, eventId } = req.body;

    if (!Array.isArray(attendees) || attendees.length === 0) {
      return res.status(400).json({
        success: false,
        error: "Attendees array is required and cannot be empty",
      });
    }

    // Validate event exists
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({
        success: false,
        error: "Event not found",
      });
    }

    const registeredAttendees = [];
    const errors = [];

    for (let i = 0; i < attendees.length; i++) {
      const attendeeData = attendees[i];
      
      try {
        // Check if attendee already exists
        const existingAttendee = await Attendee.findOne({ 
          email: attendeeData.email, 
          eventId 
        });

        if (existingAttendee) {
          errors.push({
            index: i,
            email: attendeeData.email,
            error: "Already registered for this event",
          });
          continue;
        }

        // Generate unique QR code data
        const qrData = crypto.randomBytes(16).toString('hex');
        const qrCode = await QRCode.toDataURL(qrData);

        const attendee = await Attendee.create({
          ...attendeeData,
          qrCode,
          qrCodeData: qrData,
          eventId,
          organizerId: event.organizerId,
        });

        registeredAttendees.push(attendee);
      } catch (error) {
        errors.push({
          index: i,
          email: attendeeData.email,
          error: error.message,
        });
      }
    }

    res.json({
      success: true,
      message: `${registeredAttendees.length} attendees registered successfully`,
      registeredCount: registeredAttendees.length,
      totalCount: attendees.length,
      errors: errors,
      attendees: registeredAttendees,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Bulk registration failed",
      details: error.message,
    });
  }
};

// Export attendees data
const exportAttendees = async (req, res) => {
  try {
    const { eventId, format = 'json' } = req.query;

    const filter = {};
    if (eventId) filter.eventId = eventId;

    const attendees = await Attendee.find(filter)
      .populate('eventId', 'name date location')
      .select('-qrCodeData')
      .sort({ registrationDate: -1 });

    if (format === 'csv') {
      // Convert to CSV format
      const csvHeader = 'Name,Email,Department,Phone,Position,Organization,Checked In,Check-in Time,Registration Date,Event\n';
      const csvData = attendees.map(attendee => 
        `"${attendee.name}","${attendee.email}","${attendee.department}","${attendee.phone || ''}","${attendee.position || ''}","${attendee.organization || ''}","${attendee.checkedIn}","${attendee.checkInTime || ''}","${attendee.registrationDate}","${attendee.eventId?.name || ''}"`
      ).join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="attendees.csv"');
      res.send(csvHeader + csvData);
    } else {
      res.json({
        success: true,
        attendees,
        count: attendees.length,
        exportDate: new Date(),
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Export failed",
      details: error.message,
    });
  }
};

// Get attendee check-in history
const getAttendeeHistory = async (req, res) => {
  try {
    const { email, eventId } = req.query;

    const filter = {};
    if (email) filter.email = email;
    if (eventId) filter.eventId = eventId;

    const attendees = await Attendee.find(filter)
      .populate('eventId', 'name date location')
      .select('-qrCodeData')
      .sort({ checkInTime: -1 });

    res.json({
      success: true,
      attendees,
      count: attendees.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to fetch attendee history",
      details: error.message,
    });
  }
};

module.exports = {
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
};
