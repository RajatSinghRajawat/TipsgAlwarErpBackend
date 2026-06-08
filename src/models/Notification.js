const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
  notificationId: {
    type: String,
    required: true,
    unique: true,
  },
  recipientRole: {
    type: String,
    enum: ['All', 'Student', 'Staff', 'Super Admin', 'Admin', 'Counselor', 'Trainer', 'Accountant', 'HR'],
    default: 'All',
  },
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  title: {
    type: String,
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  channel: {
    type: String,
    enum: ['In-App', 'Email', 'WhatsApp', 'SMS'],
    default: 'In-App',
  },
  status: {
    type: String,
    enum: ['Unread', 'Read', 'Sent', 'Failed'],
    default: 'Unread',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Notification', NotificationSchema);
