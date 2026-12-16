import { Router } from "express";
import {
  createEvent,
  getEvent,
  listEventRegistrations,
  listEvents,
  registerForEvent,
  updateEvent,
} from "../controllers/eventController.js";
import { allowRoles, protect } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", listEvents);
router.post("/", protect, allowRoles("organizer", "admin"), createEvent);
router.get("/:id", getEvent);
router.put("/:id", protect, allowRoles("organizer", "admin"), updateEvent);
router.post("/:id/register", protect, allowRoles("student"), registerForEvent);
router.get("/:id/registrations", protect, allowRoles("organizer", "admin"), listEventRegistrations);

export default router;
