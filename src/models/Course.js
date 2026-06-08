const mongoose = require('mongoose');

const CourseSchema = new mongoose.Schema({
  courseId: {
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
  duration: {
    type: String,
    required: true,
  },
  totalFee: {
    type: Number,
    required: true,
  },
  modules: [{
    title: String,
    topics: [String],
  }],
}, {
  timestamps: true,
});

module.exports = mongoose.model('Course', CourseSchema);
