const mongoose = require('mongoose');
require('dotenv').config({ path: '../backend/.env' });

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/gym_management');

const User = require('../backend/models/User');
const Workout = require('../backend/models/Workout');
const Attendance = require('../backend/models/Attendance');

async function clearData() {
  try {
    await Workout.deleteMany({});
    await Attendance.deleteMany({});
    
    console.log('All workout and attendance data cleared!');
    console.log('Users remain intact - only data set to zero');
    
    process.exit(0);
  } catch (error) {
    console.error('Error clearing data:', error);
    process.exit(1);
  }
}

clearData();