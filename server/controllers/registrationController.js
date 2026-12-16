import Event from "../models/Event.js";
import Registration from "../models/Registration.js";

export async function getMyRegistrations(req, res, next) {
  try {
    const registrations = await Registration.find({ student: req.user.id })
      .populate("event")
      .sort({ registeredAt: -1 });
    return res.json({ registrations });
  } catch (error) {
    return next(error);
  }
}

export async function cancelRegistration(req, res, next) {
  try {
    const registration = await Registration.findById(req.params.id);
    if (!registration) return res.status(404).json({ message: "Registration not found." });
    if (registration.student.toString() !== req.user.id) {
      return res.status(403).json({ message: "You can only cancel your own registration." });
    }

    const event = await Event.findById(registration.event);
    if (!event) return res.status(404).json({ message: "The event for this registration no longer exists." });

    const now = new Date();
    if (now >= event.date || now > event.registrationDeadline) {
      return res.status(400).json({
        message: "Registration can only be cancelled before the event and its registration deadline.",
      });
    }

    const result = await Registration.deleteOne({
      _id: registration.id,
      student: req.user.id,
    });
    if (result.deletedCount === 0) {
      return res.status(404).json({ message: "Registration was already cancelled." });
    }

    await Event.updateOne(
      { _id: event.id, registeredCount: { $gt: 0 } },
      { $inc: { registeredCount: -1 } }
    );
    return res.json({ message: "Registration cancelled successfully." });
  } catch (error) {
    return next(error);
  }
}
