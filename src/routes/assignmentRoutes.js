const express = require('express');
const router = express.Router();
const { createAssignment, getAssignments, submitAssignment, gradeAssignment } = require('../controllers/assignmentController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// Protected endpoints
router.use(protect);

// Global lists
router.get('/', getAssignments);

// Actions (Trainer, Admin, Super Admin)
router.post('/', authorizeRoles('Trainer', 'Admin', 'Super Admin'), createAssignment);
router.post('/:id/grade', authorizeRoles('Trainer', 'Admin', 'Super Admin'), gradeAssignment);

// Student actions
router.post('/:id/submit', authorizeRoles('Student'), submitAssignment);

module.exports = router;
