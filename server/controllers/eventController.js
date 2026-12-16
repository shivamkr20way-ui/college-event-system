import mongoose from "mongoose";
import Event from "../models/Event.js";
import Registration from "../models/Registration.js";

const editableFields = [
  "title",
  "description",
  "category",
  "venue",
  "date",
  "registrationDeadline",
  "maximumCapacity",
  "status",
];

function validDate(value) {
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) ? date : null;
}

function validateEventDates(date, deadline) {
  const now = new Date();
  if (!date || date <= now) return "Event date must be a valid future date.";
  if (!deadline) return "Registration deadline must be a valid date.";
  if (deadline <= now) return "Registration deadline must be in the future.";
  if (deadline > date) return "Registration deadline cannot be after the event date.";
  return null;
}

function eventCounts(event) {
  return {
    totalRegistrations: event.registeredCount,
    availableSeats: Math.max(0, event.maximumCapacity - event.registeredCount),
  };
}

export async function createEvent(req, res, next) {
  try {
    const {
      title,
      description,
      category,
      venue,
      date: rawDate,
      registrationDeadline: rawDeadline,
      maximumCapacity,
      status,
    } = req.body;
    const date = validDate(rawDate);
    const deadline = validDate(rawDeadline);
    const dateError = validateEventDates(date, deadline);

    if (dateError) return res.status(400).json({ message: dateError });
    if (!Number.isInteger(maximumCapacity) || maximumCapacity < 1) {
      return res.status(400).json({ message: "Maximum capacity must be a positive whole number." });
    }
    if (status && !["upcoming", "cancelled"].includes(status)) {
      return res.status(400).json({ message: "Status must be upcoming or cancelled." });
    }

    const event = await Event.create({
      title,
      description,
      category,
      venue,
      date,
      registrationDeadline: deadline,
      maximumCapacity,
      status,
      createdBy: req.user.id,
    });
    return res.status(201).json({ event, ...eventCounts(event) });
  } catch (error) {
    return next(error);
  }
}

export async function listEvents(req, res, next) {
  try {
    const { period, title, category, date, status } = req.query;
    if (period && !["upcoming", "past"].includes(period)) {
      return res.status(400).json({ message: "Period must be upcoming or past." });
    }
    if (status && !["upcoming", "cancelled"].includes(status)) {
      return res.status(400).json({ message: "Status must be upcoming or cancelled." });
    }

    const filter = {};
    const dateFilters = [];
    if (period === "upcoming") dateFilters.push({ date: { $gt: new Date() } });
    if (period === "past") dateFilters.push({ date: { $lte: new Date() } });
    if (status) filter.status = status;
    if (category) filter.category = new RegExp(`^${String(category).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
    if (title) filter.title = new RegExp(String(title).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");

    if (date) {
      const selectedDate = validDate(date);
      if (!selectedDate) return res.status(400).json({ message: "Date must be a valid date." });
      const startOfDay = new Date(selectedDate);
      startOfDay.setUTCHours(0, 0, 0, 0);
      const endOfDay = new Date(startOfDay);
      endOfDay.setUTCDate(endOfDay.getUTCDate() + 1);
      dateFilters.push({ date: { $gte: startOfDay, $lt: endOfDay } });
    }
    if (dateFilters.length === 1) Object.assign(filter, dateFilters[0]);
    if (dateFilters.length > 1) filter.$and = dateFilters;

    const events = await Event.find(filter)
      .populate("createdBy", "name")
      .sort({ date: 1 });
    return res.json({
      events: events.map((event) => ({ ...event.toObject(), ...eventCounts(event) })),
    });
  } catch (error) {
    return next(error);
  }
}

export async function getEvent(req, res, next) {
  try {
    const event = await Event.findById(req.params.id).populate("createdBy", "name");
    if (!event) return res.status(404).json({ message: "Event not found." });

    const registrationCount = await Registration.countDocuments({ event: event.id });
    return res.json({
      event: { ...event.toObject(), registeredCount: registrationCount },
      totalRegistrations: registrationCount,
      availableSeats: Math.max(0, event.maximumCapacity - registrationCount),
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateEvent(req, res, next) {
  try {
    let event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found." });

    const isOwner = event.createdBy.toString() === req.user.id;
    if (req.user.role !== "admin" && !isOwner) {
      return res.status(403).json({ message: "Only the event organizer or an admin can update this event." });
    }

    const updates = {};
    for (const field of editableFields) {
      if (Object.hasOwn(req.body, field)) updates[field] = req.body[field];
    }

    const nextDate = Object.hasOwn(updates, "date") ? validDate(updates.date) : event.date;
    const nextDeadline = Object.hasOwn(updates, "registrationDeadline")
      ? validDate(updates.registrationDeadline)
      : event.registrationDeadline;
    if (Object.hasOwn(updates, "date") || Object.hasOwn(updates, "registrationDeadline")) {
      const dateError = validateEventDates(nextDate, nextDeadline);
      if (dateError) return res.status(400).json({ message: dateError });
      updates.date = nextDate;
      updates.registrationDeadline = nextDeadline;
    }

    const capacity = Object.hasOwn(updates, "maximumCapacity")
      ? updates.maximumCapacity
      : event.maximumCapacity;
    if (!Number.isInteger(capacity) || capacity < event.registeredCount || capacity < 1) {
      return res.status(400).json({
        message: `Maximum capacity must be a positive whole number and cannot be less than the ${event.registeredCount} current registrations.`,
      });
    }
    if (updates.status && !["upcoming", "cancelled"].includes(updates.status)) {
      return res.status(400).json({ message: "Status must be upcoming or cancelled." });
    }
    if (updates.status === "upcoming" && (nextDate ?? event.date) <= new Date()) {
      return res.status(400).json({ message: "A past event cannot be marked as upcoming." });
    }

    if (Object.hasOwn(updates, "maximumCapacity")) {
      // Check the live registration count in the same write that changes capacity.
      event = await Event.findOneAndUpdate(
        {
          _id: event.id,
          $expr: { $lte: ["$registeredCount", capacity] },
        },
        { $set: updates },
        { returnDocument: "after", runValidators: true }
      );
      if (!event) {
        return res.status(409).json({
          message: "Maximum capacity cannot be less than the current registrations.",
        });
      }
    } else {
      Object.assign(event, updates);
      await event.save();
    }
    return res.json({ event, ...eventCounts(event) });
  } catch (error) {
    return next(error);
  }
}

export async function registerForEvent(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Event ID is invalid." });
    }

    const now = new Date();
    const event = await Event.findOneAndUpdate(
      {
        _id: req.params.id,
        status: "upcoming",
        date: { $gt: now },
        registrationDeadline: { $gte: now },
        $expr: { $lt: ["$registeredCount", "$maximumCapacity"] },
      },
      { $inc: { registeredCount: 1 } },
      { returnDocument: "after" }
    );

    if (!event) {
      const existingEvent = await Event.findById(req.params.id);
      if (!existingEvent) return res.status(404).json({ message: "Event not found." });
      if (existingEvent.status === "cancelled") {
        return res.status(400).json({ message: "This event has been cancelled." });
      }
      if (existingEvent.date <= now) {
        return res.status(400).json({ message: "Registration is closed because the event has started or ended." });
      }
      if (existingEvent.registrationDeadline < now) {
        return res.status(400).json({ message: "The registration deadline has passed." });
      }
      return res.status(409).json({ message: "This event has reached its maximum capacity." });
    }

    try {
      const registration = await Registration.create({
        event: event.id,
        student: req.user.id,
      });
      return res.status(201).json({
        message: "You have registered for the event.",
        registration,
        ...eventCounts(event),
      });
    } catch (error) {
      // Release the reserved seat if inserting the registration failed.
      await Event.updateOne({ _id: event.id, registeredCount: { $gt: 0 } }, { $inc: { registeredCount: -1 } });
      if (error.code === 11000) {
        return res.status(409).json({ message: "You are already registered for this event." });
      }
      throw error;
    }
  } catch (error) {
    return next(error);
  }
}

export async function listEventRegistrations(req, res, next) {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found." });

    const isOwner = event.createdBy.toString() === req.user.id;
    if (req.user.role !== "admin" && !isOwner) {
      return res.status(403).json({ message: "Only the event organizer or an admin can view registrations." });
    }

    const { search, name, email } = req.query;
    const studentFilter = {};
    const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (name) studentFilter.name = new RegExp(escapeRegex(name), "i");
    if (email) studentFilter.email = new RegExp(escapeRegex(email), "i");
    if (search) {
      const searchRegex = new RegExp(escapeRegex(search), "i");
      studentFilter.$or = [{ name: searchRegex }, { email: searchRegex }];
    }

    let registrations = await Registration.find({ event: event.id })
      .populate({ path: "student", select: "name email", match: studentFilter })
      .sort({ registeredAt: -1 });
    registrations = registrations.filter((registration) => registration.student);

    return res.json({
      registrations,
      totalRegistrations: event.registeredCount,
      matchingRegistrations: registrations.length,
      availableSeats: Math.max(0, event.maximumCapacity - event.registeredCount),
    });
  } catch (error) {
    return next(error);
  }
}
