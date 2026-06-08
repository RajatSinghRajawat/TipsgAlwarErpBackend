const express = require('express');
const router = express.Router();
const { registerUser, loginUser, getCurrentUser, seedMockData } = require('../controllers/authController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { authLimiter } = require('../middleware/rateLimiter');

// Public seeding endpoint for developer/testing
router.post('/seed', seedMockData);

// Login and Auth status
router.post('/login', authLimiter, loginUser);
router.get('/me', protect, getCurrentUser);

// Register user - Restricted to Admins & Super Admins
router.post('/register', registerUser);

module.exports = router;
