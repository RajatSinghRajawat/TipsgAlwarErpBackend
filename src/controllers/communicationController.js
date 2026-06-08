const Notification = require('../models/Notification');
const User = require('../models/User');
const { v4: uuidv4 } = require('uuid');

// @desc    Get template messages list
// @route   GET /api/communications/templates
const getTemplates = async (req, res, next) => {
  const templates = [
    { id: 'fee_reminder', type: 'WhatsApp', title: 'Fee Reminder Alert', body: 'Dear Parents, this is a reminder that the installment for course {{courseName}} is due on {{dueDate}}. Net amount is {{amount}} INR. Kindly pay via the portal. - TIPS-G Alwar' },
    { id: 'exam_alert', type: 'SMS', title: 'Test Schedule Alert', body: 'Dear Student, your upcoming exam {{examTitle}} has been scheduled on {{examDate}}. Maximum marks: {{maxMarks}}. Be prepared. - TIPS-G Academic' },
    { id: 'attendance_alert', type: 'WhatsApp', title: 'Absent Alert Notice', body: 'Dear Parents, your ward {{studentName}} was marked ABSENT for today\'s classes ({{date}}). Please contact the administration for details. - TIPS-G Registrar' },
    { id: 'course_announcement', type: 'Email', title: 'New Course Batch Announcement', body: 'Greetings! A new batch for {{courseName}} has been scheduled starting {{startDate}} on schedule {{schedule}}. Contact counselor for seat allocations. - TIPS-G Admin' }
  ];
  
  res.json({ success: true, count: templates.length, data: templates });
};

// @desc    Simulate sending bulk messages to students or staff
// @route   POST /api/communications/send
const sendMessage = async (req, res, next) => {
  const { recipientRole, templateId, channel, title, message } = req.body;
  try {
    // 1. Fetch matching users
    const filter = {};
    if (recipientRole && recipientRole !== 'All') {
      filter.role = recipientRole;
    }
    const users = await User.find(filter).select('name email');

    // 2. Generate simulated notifications
    const sentLogs = [];
    for (const u of users) {
      const notificationId = `NOT-${uuidv4().substring(0, 5).toUpperCase()}`;
      
      // Personalize message body
      const personalizedMsg = message.replace('{{studentName}}', u.name).replace('{{userName}}', u.name);

      const notif = await Notification.create({
        notificationId,
        recipientRole: recipientRole || 'All',
        recipient: u._id,
        title: title || 'Notice from TIPS-G Institute',
        message: personalizedMsg,
        channel: channel || 'In-App',
        status: 'Sent'
      });

      console.log(`[SIMULATED ${channel.toUpperCase()} SEND] To: ${u.email} | Title: ${title} | Body: ${personalizedMsg}`);
      sentLogs.push(notif);
    }

    res.json({
      success: true,
      message: `Simulated broadcast of ${sentLogs.length} messages sent successfully via ${channel}. Check backend server logs for details.`,
      count: sentLogs.length,
      data: sentLogs
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTemplates,
  sendMessage,
};
