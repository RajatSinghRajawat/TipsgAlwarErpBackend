const express = require('express');
const router = express.Router();
const { createPlacement, getPlacements, updatePlacement, getPlacementStats } = require('../controllers/placementController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// Protected endpoints
router.use(protect);

// Global histories and metrics
router.get('/', getPlacements);
router.get('/stats', getPlacementStats);

// Write/Edit operations (Admin, HR, Super Admin)
router.post('/', authorizeRoles('Admin', 'HR', 'Super Admin'), createPlacement);
router.put('/:id', authorizeRoles('Admin', 'HR', 'Super Admin'), updatePlacement);

module.exports = router;
