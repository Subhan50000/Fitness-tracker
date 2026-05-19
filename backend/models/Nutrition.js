const mongoose = require('mongoose');

const foodItemSchema = new mongoose.Schema({
  name:     { type: String, required: true },
  quantity: { type: Number, required: true, default: 0 },
  unit:     { type: String, default: 'g' },
  calories: { type: Number, default: 0 },
  protein:  { type: Number, default: 0 },
  carbs:    { type: Number, default: 0 },
  fats:     { type: Number, default: 0 },
  fiber:    { type: Number, default: 0 },
});

const nutritionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  date:          { type: Date, default: Date.now },
  mealType:      { type: String, enum: ['breakfast', 'lunch', 'dinner', 'snacks'], required: true },
  foodItems:     [foodItemSchema],
  totalCalories: { type: Number, default: 0 },
  totalProtein:  { type: Number, default: 0 },
  totalCarbs:    { type: Number, default: 0 },
  totalFats:     { type: Number, default: 0 },
  waterIntake:   { type: Number, default: 0 },
  notes:         { type: String, default: '' },
}, { timestamps: true });

// ✅ Koi hook nahi - route mein calculate hoga
module.exports = mongoose.model('Nutrition', nutritionSchema);