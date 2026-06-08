const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema({
  batch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Batch',
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  attendanceType: {
    type: String,
    enum: ['Manual', 'QR', 'Biometric'],
    default: 'Manual',
  },
  records: [{
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    status: {
      type: String,
      enum: ['Present', 'Absent', 'Late'],
      default: 'Present',
    },
    lateEntryMinutes: {
      type: Number,
      default: 0,
    },
    remarks: String,
  }],
}, {
  timestamps: true,
});

module.exports = mongoose.model('Attendance', AttendanceSchema);
