const express = require('express');
const Attendance = require('../models/Attendance');
const { auth, adminAuth } = require('../middleware/auth');
const router = express.Router();

// Check in
router.post('/checkin', auth, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const existingAttendance = await Attendance.findOne({
      userId: req.user._id,
      date: { $gte: today }
    });

    if (existingAttendance) {
      return res.status(400).json({ message: 'Already checked in today' });
    }

    const attendance = new Attendance({
      userId: req.user._id,
      date: new Date(),
      checkIn: new Date()
    });

    await attendance.save();
    res.status(201).json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Check out
router.put('/checkout', auth, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const attendance = await Attendance.findOne({
      userId: req.user._id,
      date: { $gte: today },
      checkOut: { $exists: false }
    });

    if (!attendance) {
      return res.status(400).json({ message: 'No active check-in found' });
    }

    attendance.checkOut = new Date();
    await attendance.save();
    
    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all attendance records (Admin only)
router.get('/all', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    
    const attendance = await Attendance.find({})
      .populate('userId', 'name email membershipId')
      .sort({ date: -1 });
    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get attendance records (Admin can see all, customers see their own)
router.get('/', auth, async (req, res) => {
  try {
    const query = req.user.role === 'admin' ? {} : { userId: req.user._id };
    const attendance = await Attendance.find(query).populate('userId', 'name membershipId');
    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;