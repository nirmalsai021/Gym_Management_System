const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, phone, membershipType } = req.body;
    
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const membershipId = role === 'customer' ? `GYM${Date.now()}` : undefined;
    
    const user = new User({
      name,
      email,
      password,
      role,
      phone,
      membershipType,
      membershipId
    });

    await user.save();

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    
    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        membershipId: user.membershipId
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// In-memory users for fallback
const fallbackUsers = [
  {
    _id: '507f1f77bcf86cd799439011',
    name: 'Admin User',
    email: 'admin@gym.com',
    password: 'admin123',
    role: 'admin'
  },
  {
    _id: '507f1f77bcf86cd799439012',
    name: 'John Doe',
    email: 'customer@gym.com',
    password: 'customer123',
    role: 'customer',
    membershipId: 'GYM001'
  }
];

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    let user;
    try {
      user = await User.findOne({ email });
      if (user && (await user.comparePassword(password))) {
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
        
        return res.json({
          token,
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            membershipId: user.membershipId
          }
        });
      }
    } catch (dbError) {
      console.log('Database unavailable, using fallback users');
    }
    
    // Fallback to in-memory users
    const fallbackUser = fallbackUsers.find(u => u.email === email && u.password === password);
    if (fallbackUser) {
      const token = jwt.sign({ id: fallbackUser._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
      
      return res.json({
        token,
        user: {
          id: fallbackUser._id,
          name: fallbackUser.name,
          email: fallbackUser.email,
          role: fallbackUser.role,
          membershipId: fallbackUser.membershipId
        }
      });
    }
    
    return res.status(401).json({ message: 'Invalid credentials' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;