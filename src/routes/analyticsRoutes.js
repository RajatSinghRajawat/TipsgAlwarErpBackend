const express = require('express');
const router = express.Router();
const { getDashboardStats, getActivityLogs } = require('../controllers/analyticsController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// Protected endpoints
router.use(protect);

// Dashboard data (accessible by Counselor/Admin/Super Admin)
router.get('/dashboard', authorizeRoles('Counselor', 'Admin', 'Super Admin'), getDashboardStats);

// Audit logs (restricted strictly to Admin and Super Admin)
router.get('/logs', authorizeRoles('Admin', 'Super Admin'), getActivityLogs);

module.exports = router;
