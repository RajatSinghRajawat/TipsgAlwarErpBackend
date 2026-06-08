const mongoose = require('mongoose');

const ExamSchema = new mongoose.Schema({
  examId: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true,
  },
  batch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Batch',
    required: true,
  },
  date: Date,
  type: {
    type: String,
    enum: ['Online Quiz', 'Offline Written', 'Practical Exam'],
    default: 'Offline Written',
  },
  maxMarks: {
    type: Number,
    required: true,
    default: 100,
  },
  records: [{
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    marksObtained: { type: Number, default: 0 },
    passed: { type: Boolean, default: true },
    remarks: String,
  }],
}, {
  timestamps: true,
});

module.exports = mongoose.model('Exam', ExamSchema);
