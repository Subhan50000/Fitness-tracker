const mongoose = require("mongoose");

const reminderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    type: {
      type: String,
      enum: ["workout", "meal", "goal"],
      required: true
    },
    title: String,
    time: String,   // "18:30"
    repeat: {
      type: String,
      enum: ["daily", "weekly", "once"],
      default: "daily"
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Reminder", reminderSchema);