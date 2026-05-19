const express = require("express");
const router = express.Router();
const { Parser } = require("json2csv");
const PDFDocument = require("pdfkit");
const Progress = require("../models/Progress");
const Nutrition = require("../models/Nutrition");
const { protect } = require("../middleware/auth");

/* =====================================================
   ✅ PROGRESS REPORT
===================================================== */
router.get("/progress", protect, async (req, res) => {
  try {
    const { startDate, endDate, format } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ message: "Date range required" });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start) || isNaN(end)) {
      return res.status(400).json({ message: "Invalid date format" });
    }

    const data = await Progress.find({
      user: req.user._id,
      date: { $gte: start, $lte: end }
    });

    if (format === "csv") {
      const parser = new Parser();
      const csv = parser.parse(data);

      res.header("Content-Type", "text/csv");
      res.attachment("progress-report.csv");
      return res.send(csv);
    }

    if (format === "pdf") {
      const doc = new PDFDocument();
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", "attachment; filename=progress-report.pdf");

      doc.pipe(res);

      doc.fontSize(18).text("Fitness Progress Report", { align: "center" });
      doc.moveDown();

      data.forEach(item => {
        doc.text(`Date: ${new Date(item.date).toDateString()}`);
        doc.text(`Weight: ${item.weight || "-"}`);
        doc.text(`Body Fat: ${item.bodyFat || "-"}`);
        doc.moveDown();
      });

      doc.end();
      return;
    }

    res.json(data);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error generating report" });
  }
});

/* =====================================================
   ✅ NUTRITION REPORT
===================================================== */
router.get("/nutrition", protect, async (req, res) => {
  try {
    const { startDate, endDate, format } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ message: "Date range required" });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start) || isNaN(end)) {
      return res.status(400).json({ message: "Invalid date format" });
    }

    const data = await Nutrition.find({
      user: req.user._id,
      date: { $gte: start, $lte: end }
    });

    if (format === "csv") {
      const parser = new Parser();
      const csv = parser.parse(data);

      res.header("Content-Type", "text/csv");
      res.attachment("nutrition-report.csv");
      return res.send(csv);
    }

    if (format === "pdf") {
      const doc = new PDFDocument();
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", "attachment; filename=nutrition-report.pdf");

      doc.pipe(res);

      doc.fontSize(18).text("Nutrition Report", { align: "center" });
      doc.moveDown();

      data.forEach(item => {
        doc.text(`Date: ${new Date(item.date).toDateString()}`);
        doc.text(`Calories: ${item.totalCalories || 0}`);
        doc.moveDown();
      });

      doc.end();
      return;
    }

    res.json(data);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error generating report" });
  }
});

module.exports = router;