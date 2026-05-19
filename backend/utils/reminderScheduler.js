const cron = require("node-cron");
const Reminder = require("../models/Reminder");

const startReminderScheduler = (io) => {

  // ✅ Every minute
  cron.schedule("* * * * *", async () => {

    try {
      const now = new Date();

      // ✅ Proper HH:MM format (safe)
      const currentTime = now.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      });

      // ✅ Find matching reminders
      const reminders = await Reminder.find({
        time: currentTime,
        isActive: true
      });

      if (reminders.length === 0) return;

      reminders.forEach(async (reminder) => {

        // ✅ Emit notification
        io.emit("newNotification", {
          type: "reminder",
          title: "⏰ Reminder",
          message: reminder.title,
        });

        // ✅ If reminder is once → disable it
        if (reminder.repeat === "once") {
          reminder.isActive = false;
          await reminder.save();
        }

      });

    } catch (err) {
      console.error("Reminder Scheduler Error:", err);
    }

  });

};

module.exports = startReminderScheduler;