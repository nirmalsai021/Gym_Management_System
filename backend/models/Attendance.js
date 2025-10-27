const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  checkIn: { type: Date, required: true },
  checkOut: Date,
  duration: Number // in minutes
});

attendanceSchema.pre('save', function(next) {
  if (this.checkOut && this.checkIn) {
    this.duration = Math.round((this.checkOut - this.checkIn) / (1000 * 60));
  }
  next();
});

module.exports = mongoose.model('Attendance', attendanceSchema);