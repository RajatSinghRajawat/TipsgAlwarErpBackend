const express = require('express');
const router = express.Router();
const { getCourses, createCourse, getBatches, createBatch, addStudentToBatch } = require('../controllers/courseController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// Protected endpoints
router.use(protect);

// Courses catalog
router.get('/', getCourses);
router.post('/', authorizeRoles('Super Admin', 'Admin'), createCourse);

// Batches management
router.get('/batches', getBatches);
router.post('/batches', authorizeRoles('Super Admin', 'Admin'), createBatch);
router.post('/batches/:id/students', authorizeRoles('Super Admin', 'Admin'), addStudentToBatch);

module.exports = router;
