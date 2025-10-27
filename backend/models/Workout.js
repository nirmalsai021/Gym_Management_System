const mongoose = require('mongoose');

const workoutSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  exercises: [{
    name: String,
    sets: Number,
    reps: Number,
    weight: Number
  }],
  duration: { type: Number, required: true }, // in minutes
  caloriesBurned: { type: Number, required: true },
  notes: String
});

module.exports = mongoose.model('Workout', workoutSchema);