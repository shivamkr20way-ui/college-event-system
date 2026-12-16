import mongoose from "mongoose";

const registrationSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    registeredAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// The database constraint also protects against two simultaneous requests.
registrationSchema.index({ event: 1, student: 1 }, { unique: true });

const Registration = mongoose.model("Registration", registrationSchema);

export default Registration;
