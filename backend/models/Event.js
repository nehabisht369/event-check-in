const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Event name is required"],
      trim: true,
      maxlength: [100, "Event name cannot be more than 100 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, "Event description cannot be more than 500 characters"],
    },
    date: {
      type: Date,
      required: [true, "Event date is required"],
    },
    endDate: {
      type: Date,
    },
    location: {
      type: String,
      required: [true, "Event location is required"],
      trim: true,
    },
    address: {
      type: String,
      trim: true,
    },
    organizerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organizer",
      required: [true, "Organizer ID is required"],
    },
    organizerName: {
      type: String,
      required: [true, "Organizer name is required"],
      trim: true,
    },
    organizerEmail: {
      type: String,
      required: [true, "Organizer email is required"],
      lowercase: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        "Please enter a valid organizer email",
      ],
    },
    status: {
      type: String,
      enum: ["UPCOMING", "ONGOING", "COMPLETED", "CANCELLED"],
      default: "UPCOMING",
    },
    maxAttendees: {
      type: Number,
      min: [1, "Max attendees must be at least 1"],
    },
    checkInStartTime: {
      type: Date,
    },
    checkInEndTime: {
      type: Date,
    },
    eventType: {
      type: String,
      enum: ["conference", "workshop", "seminar", "meeting", "social", "other"],
      default: "other",
    },
    category: {
      type: String,
      trim: true,
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    isPublic: {
      type: Boolean,
      default: true,
    },
    allowRegistration: {
      type: Boolean,
      default: true,
    },
    registrationDeadline: {
      type: Date,
    },
    requirements: {
      type: String,
      trim: true,
    },
    contactInfo: {
      phone: String,
      email: String,
      website: String,
    },
    settings: {
      autoCheckIn: {
        type: Boolean,
        default: false,
      },
      requireApproval: {
        type: Boolean,
        default: false,
      },
      sendNotifications: {
        type: Boolean,
        default: true,
      },
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
eventSchema.index({ date: 1, status: 1 });
eventSchema.index({ organizerId: 1 });
eventSchema.index({ organizerEmail: 1 });
eventSchema.index({ status: 1 });
eventSchema.index({ eventType: 1 });

module.exports = mongoose.model("Event", eventSchema);