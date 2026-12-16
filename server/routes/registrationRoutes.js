import { Router } from "express";
import { cancelRegistration, getMyRegistrations } from "../controllers/registrationController.js";
import { allowRoles, protect } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/my", protect, allowRoles("student"), getMyRegistrations);
router.delete("/:id", protect, allowRoles("student"), cancelRegistration);

export default router;
