const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '../backend/.env' });

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/gym_management');

const User = require('../backend/models/User');

async function addUser() {
  try {
    const newUser = new User({
      name: 'Charan',
      email: '1043aslfj@gmail.com',
      password: 'customer123',
      role: 'customer',
      membershipId: 'GYM004',
      phone: '123-456-7893',
      membershipType: 'premium'
    });

    await newUser.save();
    console.log('User added successfully!');
    console.log('Login: 1043aslfj@gmail.com / customer123');
    
    process.exit(0);
  } catch (error) {
    console.error('Error adding user:', error);
    process.exit(1);
  }
}

addUser();