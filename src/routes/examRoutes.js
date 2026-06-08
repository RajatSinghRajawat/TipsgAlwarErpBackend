const express = require('express');
const router = express.Router();
const { createExam, getExams, submitExamMarks, getPerformanceMetrics } = require('../controllers/examController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// Protected endpoints
router.use(protect);

// Global exam list and analytics
router.get('/', getExams);
router.get('/performance/:batchId', getPerformanceMetrics);

// Marks entry and test creation (restricted to Trainer, Admin, Super Admin)
router.post('/', authorizeRoles('Trainer', 'Admin', 'Super Admin'), createExam);
router.post('/:id/marks', authorizeRoles('Trainer', 'Admin', 'Super Admin'), submitExamMarks);

module.exports = router;
