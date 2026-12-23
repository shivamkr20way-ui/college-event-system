import cors from "cors";
import express from "express";
import authRoutes from "./routes/authRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import registrationRoutes from "./routes/registrationRoutes.js";
import { errorHandler, notFound } from "./middleware/errorMiddleware.js";

const app = express();

app.use(
  cors({
    origin: (origin, callback) => {
      const allowedOrigins = (
        process.env.CORS_ORIGIN ||
        "https://college-event-system-coral.vercel.app,https://event-management-systems-ten.vercel.app"
      )
        .split(",")
        .map((allowedOrigin) => allowedOrigin.trim())
        .filter(Boolean);
      callback(null, !origin || allowedOrigins.includes(origin));
    },
  }),
);
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "College Event Management API is running." });
});

app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/registrations", registrationRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
