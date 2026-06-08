const express = require('express');
const router = express.Router();
const { createInquiry, getInquiries, addFollowUp, convertInquiryToStudent } = require('../controllers/admissionController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// Public or protected inquiry submission (Online/Offline entry)
router.post('/inquiry', createInquiry);

// Counselor/Admin restricted inquiry actions
router.get('/inquiries', protect, authorizeRoles('Counselor', 'Admin', 'Super Admin'), getInquiries);
router.post('/inquiries/:id/followup', protect, authorizeRoles('Counselor', 'Admin', 'Super Admin'), addFollowUp);
router.post('/inquiries/:id/convert', protect, authorizeRoles('Counselor', 'Admin', 'Super Admin'), convertInquiryToStudent);

module.exports = router;
