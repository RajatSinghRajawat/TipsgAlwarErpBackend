const mongoose = require('mongoose');

const StudentSchema = new mongoose.Schema({
  studentId: {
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
  dob: Date,
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other'],
  },
  bloodGroup: String,
  parentDetails: {
    fatherName: String,
    motherName: String,
    guardianContact: String,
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
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
  },
  batch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Batch',
  },
  feeStructure: {
    totalFee: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    scholarship: { type: Number, default: 0 },
    installments: [{
      installmentIndex: Number,
      dueDate: Date,
      amount: Number,
      status: {
        type: String,
        enum: ['Pending', 'Paid'],
        default: 'Pending',
      },
    }],
  },
  attendanceSummary: {
    totalClasses: { type: Number, default: 0 },
    attendedClasses: { type: Number, default: 0 },
  },
  documents: [{
    docType: {
      type: String,
      enum: ['Aadhaar Card', 'Photo', 'Address Proof', 'Marksheet', 'Certificate'],
    },
    fileName: String,
    fileUrl: String,
    uploadedAt: { type: Date, default: Date.now },
  }],
  status: {
    type: String,
    enum: ['Active', 'Incomplete', 'OnHold', 'Graduated'],
    default: 'Active',
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Student', StudentSchema);
