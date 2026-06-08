const mongoose = require('mongoose');

const PlacementSchema = new mongoose.Schema({
  placementId: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true,
  },
  companyName: {
    type: String,
    required: true,
    trim: true,
  },
  jobTitle: {
    type: String,
    required: true,
  },
  packageLPA: {
    type: Number,
    required: true,
  },
  status: {
    type: String,
    enum: ['Applied', 'Interviewing', 'Placed', 'Rejected'],
    default: 'Applied',
  },
  interviewDate: Date,
  offerLetterUrl: String,
}, {
  timestamps: true,
});

module.exports = mongoose.model('Placement', PlacementSchema);
