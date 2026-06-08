const express = require('express');
const router = express.Router();
const { getStudents, getStudentById, updateStudentProfile, uploadStudentDocument } = require('../controllers/studentController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// Protected routes
router.use(protect);

// Allow staff/admins to list students; block individual students
router.get('/', authorizeRoles('Super Admin', 'Admin', 'Counselor', 'Trainer', 'Accountant', 'HR'), getStudents);

// Specific student details, updates, and uploads
router.get('/:id', getStudentById);
router.put('/:id', updateStudentProfile);
router.post('/:id/documents', uploadStudentDocument);

module.exports = router;
