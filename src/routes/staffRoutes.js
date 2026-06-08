const express = require('express');
const router = express.Router();
const { getStaff, applyLeave, getLeaveRequests, approveLeaveRequest, processPayroll } = require('../controllers/staffController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// Protected endpoints
router.use(protect);

// Apply for leave (accessible by any staff member)
router.post('/leaves', applyLeave);
router.get('/leaves', getLeaveRequests);

// Directory, leave approvals, and payroll processing (restricted roles)
router.get('/', authorizeRoles('HR', 'Admin', 'Super Admin'), getStaff);
router.put('/leaves/:id', authorizeRoles('HR', 'Admin', 'Super Admin'), approveLeaveRequest);
router.post('/:id/payroll', authorizeRoles('HR', 'Accountant', 'Admin', 'Super Admin'), processPayroll);

module.exports = router;
