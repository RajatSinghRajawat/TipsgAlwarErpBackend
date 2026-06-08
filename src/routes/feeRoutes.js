const express = require('express');
const router = express.Router();
const { recordPayment, getFeeHistory, generateReceiptPDF } = require('../controllers/feeController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// Route to download PDF (accessible via browser download link)
router.get('/receipts/:receiptNumber/pdf', generateReceiptPDF);

// Protected endpoints
router.use(protect);

// Fee history log
router.get('/history', getFeeHistory);

// Record payment (Accountant/Admin/Super Admin only)
router.post('/payments', authorizeRoles('Accountant', 'Admin', 'Super Admin'), recordPayment);

module.exports = router;
