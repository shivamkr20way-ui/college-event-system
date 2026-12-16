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
      const allowedOrigin =
        process.env.CORS_ORIGIN || "https://event-management-systems-ten.vercel.app";
      callback(null, !origin || origin === allowedOrigin);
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
