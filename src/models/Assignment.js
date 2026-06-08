const mongoose = require('mongoose');

const AssignmentSchema = new mongoose.Schema({
  assignmentId: {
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
  description: String,
  batch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Batch',
    required: true,
  },
  dueDate: Date,
  fileUrl: String, // Question paper/instructions template
  submissions: [{
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    submittedFileUrl: String,
    submittedAt: { type: Date, default: Date.now },
    status: {
      type: String,
      enum: ['Submitted', 'Graded', 'Late'],
      default: 'Submitted',
    },
    grade: String,
    feedback: String,
  }],
}, {
  timestamps: true,
});

module.exports = mongoose.model('Assignment', AssignmentSchema);
