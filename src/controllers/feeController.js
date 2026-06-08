const FeePayment = require('../models/FeePayment');
const Student = require('../models/Student');
const PDFDocument = require('pdfkit');
const { v4: uuidv4 } = require('uuid');

// @desc    Record a new fee payment
// @route   POST /api/fees/payments
const recordPayment = async (req, res, next) => {
  const { studentId, installmentIndex, amountPaid, paymentMode, transactionId, remarks } = req.body;
  try {
    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    // Generate unique payment identifiers
    const paymentId = `PAY-${uuidv4().substring(0, 6).toUpperCase()}`;
    const receiptNumber = `RCPT-${Date.now().toString().substring(5)}`;

    // Create payment entry
    const payment = await FeePayment.create({
      paymentId,
      studentId,
      installmentIndex,
      amountPaid,
      paymentMode,
      transactionId: transactionId || `TXN-${uuidv4().substring(0, 8).toUpperCase()}`,
      receiptNumber,
      remarks,
      status: 'Completed',
    });

    // Update the corresponding installment in the Student's profile
    const instIdx = student.feeStructure.installments.findIndex(
      inst => inst.installmentIndex === Number(installmentIndex)
    );

    if (instIdx !== -1) {
      student.feeStructure.installments[instIdx].status = 'Paid';
      await student.save();
    }

    res.status(201).json({
      success: true,
      message: 'Fee payment recorded successfully',
      data: payment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get fee payments logs (Filters: studentId, date ranges)
// @route   GET /api/fees/history
const getFeeHistory = async (req, res, next) => {
  const { studentId } = req.query;
  try {
    const filter = {};
    if (studentId) filter.studentId = studentId;

    const payments = await FeePayment.find(filter)
      .populate('studentId', 'name studentId contactDetails')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: payments.length, data: payments });
  } catch (error) {
    next(error);
  }
};

// @desc    Generate PDF receipt for download
// @route   GET /api/fees/receipts/:receiptNumber/pdf
const generateReceiptPDF = async (req, res, next) => {
  try {
    const payment = await FeePayment.findOne({ receiptNumber: req.params.receiptNumber })
      .populate({
        path: 'studentId',
        populate: { path: 'course', select: 'title courseId' }
      });

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Receipt not found' });
    }

    const doc = new PDFDocument({ margin: 50 });

    // Stream PDF directly to client response
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Receipt_${payment.receiptNumber}.pdf`);
    doc.pipe(res);

    // Styling & Layout
    // Title
    doc.fontSize(20).text('TIPS-G ALWAR ERP SYSTEM', { align: 'center' });
    doc.fontSize(10).text('Approved by AICTE & Affiliated to University of Rajasthan', { align: 'center' });
    doc.text('Scheme 10, Alwar, Rajasthan - 301001 | Phone: +91 144 2345678', { align: 'center' });
    doc.moveDown();
    doc.strokeColor('#e2e8f0').lineWidth(1).moveTo(50, 100).lineTo(562, 100).stroke();
    doc.moveDown();

    // Receipt header
    doc.fontSize(14).fillColor('#1e1b4b').text('FEES ACKNOWLEDGEMENT RECEIPT', { align: 'center', underline: true });
    doc.moveDown();

    // Details Grid
    doc.fontSize(11).fillColor('#334155');
    
    // Column 1
    doc.text(`Receipt No: ${payment.receiptNumber}`, 50, 150);
    doc.text(`Date of Issue: ${new Date(payment.paymentDate).toLocaleDateString()}`, 50, 170);
    doc.text(`Student ID: ${payment.studentId.studentId}`, 50, 190);
    doc.text(`Student Name: ${payment.studentId.name}`, 50, 210);

    // Column 2
    doc.text(`Course: ${payment.studentId.course ? payment.studentId.course.title : 'N/A'}`, 330, 150);
    doc.text(`Payment Mode: ${payment.paymentMode}`, 330, 170);
    doc.text(`Transaction ID: ${payment.transactionId}`, 330, 190);
    doc.text(`Installment: Installment #${payment.installmentIndex}`, 330, 210);

    doc.moveDown();
    doc.strokeColor('#e2e8f0').lineWidth(1).moveTo(50, 240).lineTo(562, 240).stroke();
    
    // Amount Table Layout
    doc.fontSize(12).fillColor('#0f172a');
    doc.text('Description', 50, 260);
    doc.text('Amount (INR)', 450, 260);
    doc.strokeColor('#94a3b8').lineWidth(1.5).moveTo(50, 280).lineTo(562, 280).stroke();

    doc.fontSize(11).fillColor('#475569');
    doc.text(`Tuition Fee - Installment Index ${payment.installmentIndex}`, 50, 305);
    doc.text(`Rs. ${payment.amountPaid.toLocaleString('en-IN')}.00`, 450, 305);
    
    doc.strokeColor('#e2e8f0').lineWidth(1).moveTo(50, 330).lineTo(562, 330).stroke();
    
    // Totals
    doc.fontSize(12).fillColor('#0f172a');
    doc.text('Net Total Received:', 280, 350);
    doc.fontSize(14).fillColor('#4f46e5').text(`Rs. ${payment.amountPaid.toLocaleString('en-IN')}.00`, 450, 350);

    doc.moveDown();
    doc.fontSize(9).fillColor('#64748b');
    doc.text('Remarks: ' + (payment.remarks || 'Fees collected towards tuition schedule.'), 50, 400);

    // Signatures
    doc.moveDown(4);
    doc.fontSize(10).fillColor('#334155');
    doc.text('Authorized Signatory', 420, 500, { align: 'right' });
    doc.text('TIPS-G Alwar Accounts Department', 420, 515, { align: 'right' });

    // Footer note
    doc.text('This is a computer-generated receipt, physical signature is not mandatory.', 50, 600, { align: 'center' });

    // End stream
    doc.end();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  recordPayment,
  getFeeHistory,
  generateReceiptPDF,
};
