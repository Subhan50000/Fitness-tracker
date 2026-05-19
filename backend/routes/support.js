const express = require("express");
const router = express.Router();
const nodemailer = require("nodemailer");
const { protect } = require("../middleware/auth");

// ✅ SEND SUPPORT MESSAGE
router.post("/", protect, async (req, res) => {
  try {
    const { subject, message } = req.body;

    if (!subject || !message) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // ✅ Email transporter (Gmail)
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER, // ✅ Admin email receive karega
      subject: `New Support Ticket: ${subject}`,
      html: `
        <h2>New Support Request</h2>
        <p><strong>From:</strong> ${req.user.email}</p>
        <p><strong>User ID:</strong> ${req.user._id}</p>
        <p><strong>Subject:</strong> ${subject}</p>
        <p><strong>Message:</strong></p>
        <p>${message}</p>
      `,
    });

    res.json({ message: "Support request sent successfully ✅" });

  } catch (error) {
    console.error("Support Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;