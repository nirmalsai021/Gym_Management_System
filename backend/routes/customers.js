const express = require('express');
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const Workout = require('../models/Workout');
const { auth, adminAuth } = require('../middleware/auth');
const router = express.Router();

// Get customer count (Public endpoint for login page)
router.get('/count', async (req, res) => {
  try {
    const count = await User.countDocuments({ role: 'customer' });
    res.json({ count });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all customers (Admin only)
router.get('/', auth, adminAuth, async (req, res) => {
  try {
    const customers = await User.find({ role: 'customer' }).select('-password');
    res.json(customers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get customer profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get monthly report for customer
router.get('/monthly-report/:month/:year', auth, async (req, res) => {
  try {
    const { month, year } = req.params;
    const userId = req.user.role === 'admin' ? req.query.userId : req.user._id;
    
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    const [attendance, workouts] = await Promise.all([
      Attendance.find({
        userId,
        date: { $gte: startDate, $lte: endDate }
      }),
      Workout.find({
        userId,
        date: { $gte: startDate, $lte: endDate }
      })
    ]);

    const totalWorkouts = workouts.length;
    const totalCalories = workouts.reduce((sum, w) => sum + w.caloriesBurned, 0);
    const totalDuration = workouts.reduce((sum, w) => sum + w.duration, 0);
    const attendanceDays = attendance.length;

    res.json({
      totalWorkouts,
      totalCalories,
      totalDuration,
      attendanceDays,
      workouts,
      attendance
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;