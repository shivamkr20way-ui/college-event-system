import { randomBytes } from "node:crypto";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import Event from "./models/Event.js";
import User from "./models/User.js";

dotenv.config({ path: resolve(dirname(fileURLToPath(import.meta.url)), ".env") });

const organizerEmail = "demo-organizer@campusly.example";

function daysFromNow(days, hour) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  date.setUTCHours(hour, 0, 0, 0);
  return date;
}

const sampleEvents = [
  {
    title: "Campus Kickoff: Welcome Night",
    description: "Meet new people, enjoy live music, and start the semester with an evening of food and campus fun.",
    category: "Social",
    venue: "Student Union Courtyard",
    days: 5,
    hour: 17,
    maximumCapacity: 120,
  },
  {
    title: "Build Your First Full-Stack App",
    description: "A hands-on workshop introducing APIs, databases, and frontend development. Bring a laptop; beginners are welcome.",
    category: "Technology",
    venue: "Engineering Lab 204",
    days: 8,
    hour: 14,
    maximumCapacity: 36,
  },
  {
    title: "Campus Founders Meetup",
    description: "Share ideas with student founders, hear short startup stories, and find teammates for your next project.",
    category: "Networking",
    venue: "Innovation Hub",
    days: 12,
    hour: 18,
    maximumCapacity: 60,
  },
  {
    title: "Inter-College Debate Showcase",
    description: "Watch student teams debate big ideas in a friendly showcase followed by an audience Q&A.",
    category: "Competition",
    venue: "Main Auditorium",
    days: 17,
    hour: 15,
    maximumCapacity: 180,
  },
  {
    title: "Acoustic Evening on the Quad",
    description: "Enjoy an outdoor set from student musicians. Bring a blanket and invite a friend.",
    category: "Music",
    venue: "North Quad",
    days: 21,
    hour: 19,
    maximumCapacity: 150,
  },
];

async function seed() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is required. Add it to server/.env or the environment.");
  }

  await mongoose.connect(process.env.MONGODB_URI);
  try {
    let organizer = await User.findOne({ email: organizerEmail });
    if (!organizer) {
      organizer = await User.create({
        name: "Campusly Demo Organizer",
        email: organizerEmail,
        password: randomBytes(32).toString("hex"),
        role: "organizer",
      });
    }

    let insertedCount = 0;
    for (const sample of sampleEvents) {
      const date = daysFromNow(sample.days, sample.hour);
      const result = await Event.updateOne(
        { title: sample.title, createdBy: organizer.id },
        {
          $setOnInsert: {
            title: sample.title,
            description: sample.description,
            category: sample.category,
            venue: sample.venue,
            date,
            registrationDeadline: new Date(date.getTime() - 24 * 60 * 60 * 1000),
            maximumCapacity: sample.maximumCapacity,
            status: "upcoming",
            registeredCount: 0,
            createdBy: organizer.id,
          },
        },
        { upsert: true },
      );
      insertedCount += result.upsertedCount;
    }

    console.info(
      `Sample event seed complete: ${insertedCount} added, ${sampleEvents.length - insertedCount} already present.`,
    );
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((error) => {
  console.error("Could not seed sample events:", error);
  process.exitCode = 1;
});
