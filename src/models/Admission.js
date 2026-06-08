const mongoose = require('mongoose');

const AdmissionSchema = new mongoose.Schema({
  inquiryId: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  contactDetails: {
    phone: { type: String, required: true },
    email: String,
  },
  courseInterest: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true,
  },
  source: {
    type: String,
    enum: ['Online Form', 'Offline Walk-in', 'Phone Inquiry', 'Social Media', 'Referral'],
    default: 'Offline Walk-in',
  },
  status: {
    type: String,
    enum: ['Inquiry', 'Follow-up', 'Selected', 'Registered', 'Rejected'],
    default: 'Inquiry',
  },
  counselor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  followUps: [{
    date: { type: Date, default: Date.now },
    remarks: String,
    nextFollowUpDate: Date,
  }],
  scholarshipDetails: {
    discountPercent: { type: Number, default: 0 },
    reason: String,
  },
  documents: [{
    docType: String,
    fileUrl: String,
    uploadedAt: { type: Date, default: Date.now },
  }],
  convertedStudentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
  },
  receiptUrl: String,
}, {
  timestamps: true,
});

module.exports = mongoose.model('Admission', AdmissionSchema);
