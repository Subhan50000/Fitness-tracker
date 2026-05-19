const express = require('express');
const router = express.Router();
const Workout = require('../models/Workout');
const { protect } = require('../middleware/auth');

// @GET /api/workouts - Saare workouts lao
router.get('/', protect, async (req, res) => {
  try {
    const { category, search, page = 1, limit = 10 } = req.query;
    let query = { user: req.user._id };

    if (category) query.category = category;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } },
      ];
    }

    const workouts = await Workout.find(query)
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Workout.countDocuments(query);

    res.json({
      workouts,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @POST /api/workouts - Naya workout banao
router.post('/', protect, async (req, res) => {
  try {
    const workout = await Workout.create({
      ...req.body,
      user: req.user._id,
    });
    res.status(201).json(workout);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @PUT /api/workouts/:id - Workout update karo
router.put('/:id', protect, async (req, res) => {
  try {
    const workout = await Workout.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!workout) {
      return res.status(404).json({ message: 'Workout nahi mila' });
    }

    const updatedWorkout = await Workout.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(updatedWorkout);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @DELETE /api/workouts/:id - Workout delete karo
router.delete('/:id', protect, async (req, res) => {
  try {
    const workout = await Workout.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!workout) {
      return res.status(404).json({ message: 'Workout nahi mila' });
    }

    res.json({ message: 'Workout delete ho gaya' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @GET /api/workouts/analytics - Workout analytics
router.get('/analytics', protect, async (req, res) => {
  try {
    const workouts = await Workout.find({ user: req.user._id });
    
    const analytics = {
      totalWorkouts: workouts.length,
      completedWorkouts: workouts.filter(w => w.completed).length,
      totalCaloriesBurned: workouts.reduce((sum, w) => sum + w.caloriesBurned, 0),
      totalDuration: workouts.reduce((sum, w) => sum + w.duration, 0),
      categoryBreakdown: {},
      weeklyData: [],
    };

    // Category breakdown
    workouts.forEach(w => {
      analytics.categoryBreakdown[w.category] = 
        (analytics.categoryBreakdown[w.category] || 0) + 1;
    });

    res.json(analytics);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;