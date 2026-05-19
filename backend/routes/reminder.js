const express = require("express");
const router = express.Router();
const Reminder = require("../models/Reminder");
const { protect } = require("../middleware/auth");

// ✅ Get reminders
router.get("/", protect, async (req, res) => {
  const reminders = await Reminder.find({ user: req.user._id });
  res.json(reminders);
});

// ✅ Create reminder
router.post("/", protect, async (req, res) => {
  const reminder = await Reminder.create({
    ...req.body,
    user: req.user._id
  });

  // ✅ SOCKET EMIT
  const io = req.app.get("io");
  io.emit("newNotification", {
    title: "New Reminder Added",
    message: reminder.title,
  });

  res.json(reminder);
});

// ✅ Delete reminder
router.delete("/:id", protect, async (req, res) => {
  await Reminder.findByIdAndDelete(req.params.id);
  res.json({ message: "Reminder deleted" });
});

module.exports = router;