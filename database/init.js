const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '../backend/.env' });

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/gym_management', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// User Schema
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'customer'], required: true },
  membershipId: { type: String, unique: true, sparse: true },
  phone: String,
  membershipType: { type: String, enum: ['basic', 'premium', 'vip'] },
  joinDate: { type: Date, default: Date.now },
  isActive: { type: Boolean, default: true }
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function(password) {
  return await bcrypt.compare(password, this.password);
};

const User = mongoose.model('User', userSchema);

// Workout Schema
const workoutSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  exercises: [{
    name: String,
    sets: Number,
    reps: Number,
    weight: Number
  }],
  duration: { type: Number, required: true },
  caloriesBurned: { type: Number, required: true },
  date: { type: Date, default: Date.now },
  notes: String
});

const Workout = mongoose.model('Workout', workoutSchema);

// Attendance Schema
const attendanceSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, default: Date.now },
  checkIn: { type: Date, required: true },
  checkOut: Date,
  duration: Number
});

const Attendance = mongoose.model('Attendance', attendanceSchema);

async function initializeDatabase() {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Workout.deleteMany({});
    await Attendance.deleteMany({});
    
    // Create admin user (password will be hashed by model)
    const admin = new User({
      name: 'Admin User',
      email: 'admin@gym.com',
      password: 'admin123',
      role: 'admin'
    });
    await admin.save();
    
    // Create sample customers (password will be hashed by model)
    const customer1 = new User({
      name: 'John Doe',
      email: 'customer@gym.com',
      password: 'customer123',
      role: 'customer',
      membershipId: 'GYM001',
      phone: '123-456-7890',
      membershipType: 'premium'
    });
    await customer1.save();
    
    const customer2 = new User({
      name: 'Sarah Wilson',
      email: 'sarah@gym.com',
      password: 'customer123',
      role: 'customer',
      membershipId: 'GYM002',
      phone: '123-456-7891',
      membershipType: 'vip'
    });
    await customer2.save();
    
    const customer3 = new User({
      name: 'Mike Johnson',
      email: 'mike@gym.com',
      password: 'customer123',
      role: 'customer',
      membershipId: 'GYM003',
      phone: '123-456-7892',
      membershipType: 'basic'
    });
    await customer3.save();
    
    // Create sample workouts for this month
    const currentDate = new Date();
    const thisMonth = currentDate.getMonth();
    const thisYear = currentDate.getFullYear();
    
    // John's workouts
    await new Workout({
      userId: customer1._id,
      exercises: [
        { name: 'Push-ups', sets: 3, reps: 15, weight: 0 },
        { name: 'Bench Press', sets: 4, reps: 10, weight: 80 }
      ],
      duration: 45,
      caloriesBurned: 320,
      date: new Date(thisYear, thisMonth, 5),
      notes: 'Good chest workout'
    }).save();
    
    await new Workout({
      userId: customer1._id,
      exercises: [
        { name: 'Squats', sets: 4, reps: 12, weight: 100 },
        { name: 'Deadlifts', sets: 3, reps: 8, weight: 120 }
      ],
      duration: 50,
      caloriesBurned: 380,
      date: new Date(thisYear, thisMonth, 8),
      notes: 'Leg day'
    }).save();
    
    // Sarah's workouts
    await new Workout({
      userId: customer2._id,
      exercises: [
        { name: 'Treadmill Running', sets: 1, reps: 1, weight: 0 },
        { name: 'Burpees', sets: 3, reps: 10, weight: 0 }
      ],
      duration: 35,
      caloriesBurned: 420,
      date: new Date(thisYear, thisMonth, 6),
      notes: 'Cardio session'
    }).save();
    
    await new Workout({
      userId: customer2._id,
      exercises: [
        { name: 'Yoga', sets: 1, reps: 1, weight: 0 },
        { name: 'Plank', sets: 3, reps: 1, weight: 0 }
      ],
      duration: 60,
      caloriesBurned: 180,
      date: new Date(thisYear, thisMonth, 10),
      notes: 'Flexibility and core'
    }).save();
    
    // Mike's workouts
    await new Workout({
      userId: customer3._id,
      exercises: [
        { name: 'Pull-ups', sets: 3, reps: 8, weight: 0 },
        { name: 'Bicep Curls', sets: 3, reps: 12, weight: 25 }
      ],
      duration: 30,
      caloriesBurned: 240,
      date: new Date(thisYear, thisMonth, 7),
      notes: 'Upper body focus'
    }).save();
    
    // Create sample attendance records
    await new Attendance({
      userId: customer1._id,
      date: new Date(thisYear, thisMonth, 5),
      checkIn: new Date(thisYear, thisMonth, 5, 9, 0),
      checkOut: new Date(thisYear, thisMonth, 5, 10, 30),
      duration: 90
    }).save();
    
    await new Attendance({
      userId: customer1._id,
      date: new Date(thisYear, thisMonth, 8),
      checkIn: new Date(thisYear, thisMonth, 8, 18, 0),
      checkOut: new Date(thisYear, thisMonth, 8, 19, 15),
      duration: 75
    }).save();
    
    await new Attendance({
      userId: customer2._id,
      date: new Date(thisYear, thisMonth, 6),
      checkIn: new Date(thisYear, thisMonth, 6, 7, 30),
      checkOut: new Date(thisYear, thisMonth, 6, 8, 45),
      duration: 75
    }).save();
    
    await new Attendance({
      userId: customer2._id,
      date: new Date(thisYear, thisMonth, 10),
      checkIn: new Date(thisYear, thisMonth, 10, 17, 0),
      checkOut: new Date(thisYear, thisMonth, 10, 18, 30),
      duration: 90
    }).save();
    
    await new Attendance({
      userId: customer3._id,
      date: new Date(thisYear, thisMonth, 7),
      checkIn: new Date(thisYear, thisMonth, 7, 12, 0),
      checkOut: new Date(thisYear, thisMonth, 7, 13, 0),
      duration: 60
    }).save();
    
    console.log('Database initialized successfully!');
    console.log('Admin: admin@gym.com / admin123');
    console.log('Customers:');
    console.log('- John Doe: customer@gym.com / customer123');
    console.log('- Sarah Wilson: sarah@gym.com / customer123');
    console.log('- Mike Johnson: mike@gym.com / customer123');
    console.log('Sample workout and attendance data created for current month!');
    
    process.exit(0);
  } catch (error) {
    console.error('Error initializing database:', error);
    process.exit(1);
  }
}

initializeDatabase();