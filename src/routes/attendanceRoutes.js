const express = require('express');
const router = express.Router();
const { markAttendance, getAttendanceLogs, simulateQrAttendance } = require('../controllers/attendanceController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// Protected endpoints
router.use(protect);

// Logs access (general)
router.get('/logs', getAttendanceLogs);

// Submit sheet (Trainer, Admin, Super Admin)
router.post('/', authorizeRoles('Trainer', 'Admin', 'Super Admin'), markAttendance);

// QR scan (Student only)
router.post('/scan-qr', authorizeRoles('Student'), simulateQrAttendance);

module.exports = router;
