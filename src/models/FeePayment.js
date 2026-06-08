const mongoose = require('mongoose');

const FeePaymentSchema = new mongoose.Schema({
  paymentId: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true,
  },
  installmentIndex: {
    type: Number,
    required: true,
  },
  amountPaid: {
    type: Number,
    required: true,
  },
  paymentDate: {
    type: Date,
    default: Date.now,
  },
  paymentMode: {
    type: String,
    required: true,
    enum: ['Cash', 'Bank Transfer', 'Online Gateway', 'Cheque'],
  },
  transactionId: String,
  status: {
    type: String,
    enum: ['Pending', 'Completed', 'Failed'],
    default: 'Completed',
  },
  receiptNumber: {
    type: String,
    required: true,
    unique: true,
  },
  remarks: String,
}, {
  timestamps: true,
});

module.exports = mongoose.model('FeePayment', FeePaymentSchema);
