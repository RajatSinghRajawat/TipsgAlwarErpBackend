const ActivityLog = require('../models/ActivityLog');
const { v4: uuidv4 } = require('uuid');

const logActivity = async (userId, action, details, req = null) => {
  try {
    let ipAddress = '0.0.0.0';
    if (req) {
      ipAddress = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress || '0.0.0.0';
    }
    
    await ActivityLog.create({
      logId: `LOG-${uuidv4().substring(0, 8).toUpperCase()}`,
      user: userId,
      action,
      ipAddress,
      details
    });
  } catch (error) {
    console.error('Error creating activity log:', error.message);
  }
};

const activityLogger = (action) => {
  return async (req, res, next) => {
    // We will hook this to execute after the response finishes
    res.on('finish', async () => {
      if (req.user && res.statusCode >= 200 && res.statusCode < 300) {
        let details = `${req.method} ${req.originalUrl} - Status: ${res.statusCode}`;
        if (req.body && Object.keys(req.body).length > 0) {
          // Exclude sensitive fields from logs
          const logBody = { ...req.body };
          delete logBody.password;
          delete logBody.token;
          details += ` - Data: ${JSON.stringify(logBody)}`;
        }
        await logActivity(req.user._id, action, details, req);
      }
    });
    next();
  };
};

module.exports = { logActivity, activityLogger };
