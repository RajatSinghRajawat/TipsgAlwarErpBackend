const express = require('express');
const router = express.Router();
const { getTemplates, sendMessage } = require('../controllers/communicationController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// Protected endpoints
router.use(protect);

// Template lists and broadcast sending (restricted to Counselor, HR, Admin, Super Admin)
router.get('/templates', authorizeRoles('Counselor', 'HR', 'Admin', 'Super Admin'), getTemplates);
router.post('/send', authorizeRoles('Counselor', 'HR', 'Admin', 'Super Admin'), sendMessage);

module.exports = router;
