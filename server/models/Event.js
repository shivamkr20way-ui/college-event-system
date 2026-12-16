import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Event title is required."],
      trim: true,
      maxlength: [150, "Event title cannot exceed 150 characters."],
    },
    description: {
      type: String,
      required: [true, "Event description is required."],
      trim: true,
    },
    category: {
      type: String,
      required: [true, "Event category is required."],
      trim: true,
    },
    venue: {
      type: String,
      required: [true, "Event venue is required."],
      trim: true,
    },
    date: {
      type: Date,
      required: [true, "Event date is required."],
    },
    registrationDeadline: {
      type: Date,
      required: [true, "Registration deadline is required."],
    },
    maximumCapacity: {
      type: Number,
      required: [true, "Maximum capacity is required."],
      min: [1, "Maximum capacity must be at least 1."],
      validate: {
        validator: Number.isInteger,
        message: "Maximum capacity must be a whole number.",
      },
    },
    status: {
      type: String,
      enum: ["upcoming", "cancelled"],
      default: "upcoming",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // Kept on the event so seat reservations can be updated atomically.
    registeredCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

const Event = mongoose.model("Event", eventSchema);

export default Event;
