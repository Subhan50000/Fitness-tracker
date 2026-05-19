const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Workout = require("../models/Workout");
const Nutrition = require("../models/Nutrition");
const Progress = require("../models/Progress");
const Notification = require("../models/Notification");
const ActivityLog = require("../models/ActivityLog");

const { protect, adminOnly } = require("../middleware/adminMiddleware");


// ✅ Dashboard Analytics
router.get("/dashboard", protect, adminOnly, async (req, res) => {
  const totalUsers = await User.countDocuments();
  const activeUsers = await User.countDocuments({ isBlocked: false });
  const totalWorkouts = await Workout.countDocuments();
  const totalNutrition = await Nutrition.countDocuments();
  const totalProgress = await Progress.countDocuments();

  res.json({
    totalUsers,
    activeUsers,
    totalWorkouts,
    totalNutrition,
    totalProgress
  });
});


// ✅ Get All Users
router.get("/users", protect, adminOnly, async (req, res) => {
  const users = await User.find().select("-password");
  res.json(users);
});


// ✅ Block / Unblock User
router.put("/users/toggle/:id", protect, adminOnly, async (req, res) => {
  const user = await User.findById(req.params.id);
  user.isBlocked = !user.isBlocked;
  await user.save();

  await ActivityLog.create({
    action: user.isBlocked ? "User Blocked" : "User Unblocked",
    performedBy: req.user._id,
    targetUser: user._id
  });

  res.json({ message: "User status updated" });
});


// ✅ Broadcast Notification
router.post("/broadcast", protect, adminOnly, async (req, res) => {
  const { title, message } = req.body;

  const notification = await Notification.create({
    title,
    message,
    createdBy: req.user._id
  });

  const io = req.app.get("io");

  io.emit("newNotification", notification);

  res.json(notification);
});


// ✅ Activity Logs
router.get("/logs", protect, adminOnly, async (req, res) => {
  const logs = await ActivityLog.find()
    .populate("performedBy", "name")
    .populate("targetUser", "name")
    .sort({ createdAt: -1 });

  res.json(logs);
});

module.exports = router;