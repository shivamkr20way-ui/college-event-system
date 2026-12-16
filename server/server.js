import dotenv from "dotenv";
import mongoose from "mongoose";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import app from "./app.js";

// Resolve .env beside this file so startup works from the server folder or project root.
dotenv.config({ path: resolve(dirname(fileURLToPath(import.meta.url)), ".env") });

const port = process.env.PORT || 5000;

async function startServer() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is required. Add it to server/.env.");
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is required. Add it to server/.env.");
    }

    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB.");

    app.listen(port, () => {
      console.log(`API server is listening on port ${port}.`);
    });
  } catch (error) {
    console.error("Could not start the API server:", error.message);
    process.exitCode = 1;
  }
}

startServer();
