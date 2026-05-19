const express = require('express');
const router = express.Router();
const Progress = require('../models/Progress');
const { protect } = require('../middleware/auth');

// @GET /api/progress
router.get('/', protect, async (req, res) => {
  try {
    const progress = await Progress.find({ user: req.user._id })
      .sort({ date: -1 })
      .limit(30);
    res.json(progress);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @POST /api/progress
router.post('/', protect, async (req, res) => {
  try {
    const progress = await Progress.create({
      ...req.body,
      user: req.user._id,
    });
    res.status(201).json(progress);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @DELETE /api/progress/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    await Progress.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    res.json({ message: 'Progress record delete ho gaya' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;