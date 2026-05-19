const express = require('express');
const router = express.Router();
const Nutrition = require('../models/Nutrition');
const { protect } = require('../middleware/auth');

// @GET /api/nutrition
router.get('/', protect, async (req, res) => {
  try {
    const { date, mealType } = req.query;
    let query = { user: req.user._id };

    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      query.date = { $gte: startDate, $lt: endDate };
    }

    if (mealType) query.mealType = mealType;

    const nutrition = await Nutrition.find(query).sort({ createdAt: -1 });
    res.json(nutrition);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @POST /api/nutrition
router.post('/', protect, async (req, res) => {
  try {
    const body = req.body;

    console.log('--- Backend req.body ---');
    console.log(JSON.stringify(body, null, 2));

    // 1. Sanitize food items (Force convert to Number)
    const sanitizedFoodItems = (body.foodItems || []).map(item => {
      // Force convert every field to Number
      return {
        name: item.name || 'Food',
        quantity: Number(item.quantity) || 0,
        unit: item.unit || 'g',
        calories: Number(item.calories) || 0,
        protein: Number(item.protein) || 0,
        carbs: Number(item.carbs) || 0,
        fats: Number(item.fats) || 0,
        fiber: Number(item.fiber) || 0,
      };
    });

    // 2. Calculate Totals
    let totalCalories = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFats = 0;

    sanitizedFoodItems.forEach(item => {
      totalCalories += item.calories;
      totalProtein += item.protein;
      totalCarbs += item.carbs;
      totalFats += item.fats;
    });

    // Debug: Backend Console mein check karo
    console.log('--- Backend Calculation Check ---');
    console.log('Food Items:', sanitizedFoodItems);
    console.log(`Calculated Totals -> P: ${totalProtein}, C: ${totalCarbs}, F: ${totalFats}`);

    const nutrition = await Nutrition.create({
      mealType: body.mealType,
      notes: body.notes || '',
      waterIntake: Number(body.waterIntake) || 0,
      date: body.date ? new Date(body.date) : new Date(),
      foodItems: sanitizedFoodItems,
      user: req.user._id,
      // Save calculated totals
      totalCalories,
      totalProtein,
      totalCarbs,
      totalFats,
    });

    console.log('--- Saved Entry ---');
    console.log(nutrition);

    res.status(201).json(nutrition);
  } catch (error) {
    console.error('NUTRITION ERROR:', error.message);
    res.status(500).json({ message: error.message });
  }
});

// @PUT /api/nutrition/:id
router.put('/:id', protect, async (req, res) => {
  try {
    const body = req.body;

    const nutrition = await Nutrition.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!nutrition) {
      return res.status(404).json({ message: 'Entry nahi mili' });
    }

    if (body.foodItems) {
      nutrition.foodItems = body.foodItems.map(item => ({
        name: item.name,
        quantity: Number(item.quantity) || 0,
        unit: item.unit || 'g',
        calories: Number(item.calories) || 0,
        protein: Number(item.protein) || 0,
        carbs: Number(item.carbs) || 0,
        fats: Number(item.fats) || 0,
        fiber: Number(item.fiber) || 0,
      }));

      // Recalculate totals on update
      nutrition.totalCalories = nutrition.foodItems.reduce((sum, i) => sum + i.calories, 0);
      nutrition.totalProtein = nutrition.foodItems.reduce((sum, i) => sum + i.protein, 0);
      nutrition.totalCarbs = nutrition.foodItems.reduce((sum, i) => sum + i.carbs, 0);
      nutrition.totalFats = nutrition.foodItems.reduce((sum, i) => sum + i.fats, 0);
    }

    if (body.mealType) nutrition.mealType = body.mealType;
    if (body.notes !== undefined) nutrition.notes = body.notes;
    if (body.waterIntake !== undefined) {
      nutrition.waterIntake = Number(body.waterIntake) || 0;
    }
    if (body.date) nutrition.date = new Date(body.date);

    await nutrition.save();

    res.json(nutrition);
  } catch (error) {
    console.error('PUT ERROR:', error.message);
    res.status(500).json({ message: error.message });
  }
});

// @DELETE /api/nutrition/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    await Nutrition.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    res.json({ message: 'Entry delete ho gayi' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @GET /api/nutrition/analytics
router.get('/analytics', protect, async (req, res) => {
  try {
    const last7Days = new Date();
    last7Days.setDate(last7Days.getDate() - 7);

    const nutrition = await Nutrition.find({
      user: req.user._id,
      date: { $gte: last7Days },
    });

    const analytics = {
      totalCalories: nutrition.reduce((sum, n) => sum + (n.totalCalories || 0), 0),
      totalProtein: nutrition.reduce((sum, n) => sum + (n.totalProtein || 0), 0),
      totalCarbs: nutrition.reduce((sum, n) => sum + (n.totalCarbs || 0), 0),
      totalFats: nutrition.reduce((sum, n) => sum + (n.totalFats || 0), 0),
      avgDailyCalories: 0,
      dailyData: [],
    };

    analytics.avgDailyCalories = Math.round(analytics.totalCalories / 7);
    res.json(analytics);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;