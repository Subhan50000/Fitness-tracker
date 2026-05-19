const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  date: { type: Date, default: Date.now },
  weight: { type: Number },
  bodyFat: { type: Number },
  muscleMass: { type: Number },
  measurements: {
    chest: { type: Number },
    waist: { type: Number },
    hips: { type: Number },
    arms: { type: Number },
    thighs: { type: Number },
  },
  performanceMetrics: {
    runTime: { type: Number }, // seconds mein
    runDistance: { type: Number }, // km mein
    maxBenchPress: { type: Number },
    maxSquat: { type: Number },
    maxDeadlift: { type: Number },
  },
  mood: {
    type: String,
    enum: ['excellent', 'good', 'neutral', 'tired', 'poor'],
    default: 'good',
  },
  energyLevel: { type: Number, min: 1, max: 10, default: 5 },
  notes: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Progress', progressSchema);