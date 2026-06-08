const mongoose = require('mongoose');

const StaffSchema = new mongoose.Schema({
  staffId: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  department: {
    type: String,
    required: true,
    enum: ['Academic', 'Counseling', 'Accounts', 'HR', 'Administration', 'Support'],
  },
  designation: {
    type: String,
    required: true,
  },
  contactDetails: {
    phone: String,
    email: String,
    address: {
      line1: String,
      city: String,
      state: String,
      pinCode: String,
    },
  },
  qualifications: [String],
  salaryStructure: {
    basic: { type: Number, default: 0 },
    hra: { type: Number, default: 0 },
    da: { type: Number, default: 0 },
    allowances: { type: Number, default: 0 },
    deductions: { type: Number, default: 0 },
  },
  attendanceSummary: {
    totalDays: { type: Number, default: 0 },
    presentDays: { type: Number, default: 0 },
  },
  documents: [{
    docType: {
      type: String,
      enum: ['Aadhaar Card', 'Photo', 'Address Proof', 'Contract', 'Offer Letter', 'Resume'],
    },
    fileName: String,
    fileUrl: String,
    uploadedAt: { type: Date, default: Date.now },
  }],
  status: {
    type: String,
    enum: ['Active', 'OnLeave', 'Suspended', 'Resigned'],
    default: 'Active',
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Staff', StaffSchema);
