const Admission = require('../models/Admission');
const Student = require('../models/Student');
const User = require('../models/User');
const Course = require('../models/Course');
const { v4: uuidv4 } = require('uuid');

// @desc    Create an admission inquiry (Online/Offline)
// @route   POST /api/admissions/inquiry
const createInquiry = async (req, res, next) => {
  const { name, phone, email, courseInterestId, source, scholarshipDetails } = req.body;
  try {
    const inquiryId = `INQ-${uuidv4().substring(0, 5).toUpperCase()}`;
    const course = await Course.findById(courseInterestId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Interested course not found' });
    }

    const admission = await Admission.create({
      inquiryId,
      name,
      contactDetails: { phone, email },
      courseInterest: courseInterestId,
      source: source || 'Offline Walk-in',
      scholarshipDetails: scholarshipDetails || { discountPercent: 0, reason: '' },
      counselor: req.user ? req.user._id : null,
      status: 'Inquiry',
    });

    res.status(201).json({ success: true, data: admission });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all inquiries / pipeline list
// @route   GET /api/admissions/inquiries
const getInquiries = async (req, res, next) => {
  try {
    const inquiries = await Admission.find()
      .populate('courseInterest')
      .populate('counselor', 'name email');
    res.json({ success: true, count: inquiries.length, data: inquiries });
  } catch (error) {
    next(error);
  }
};

// @desc    Add a follow-up remark
// @route   POST /api/admissions/inquiries/:id/followup
const addFollowUp = async (req, res, next) => {
  const { remarks, nextFollowUpDate } = req.body;
  try {
    const admission = await Admission.findById(req.params.id);
    if (!admission) {
      return res.status(404).json({ success: false, message: 'Inquiry not found' });
    }

    admission.followUps.push({
      remarks,
      nextFollowUpDate,
    });
    admission.status = 'Follow-up';
    await admission.save();

    res.json({ success: true, data: admission });
  } catch (error) {
    next(error);
  }
};

// @desc    Convert Inquiry to Registered Student
// @route   POST /api/admissions/inquiries/:id/convert
const convertInquiryToStudent = async (req, res, next) => {
  const { batchId } = req.body;
  try {
    const admission = await Admission.findById(req.params.id).populate('courseInterest');
    if (!admission) {
      return res.status(404).json({ success: false, message: 'Inquiry not found' });
    }

    if (admission.status === 'Registered') {
      return res.status(400).json({ success: false, message: 'Lead already converted to student' });
    }

    // 1. Create matching auth credentials (random default password or email-based)
    const email = admission.contactDetails.email || `stu_${admission.inquiryId.toLowerCase()}@tipsg.com`;
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: `A user account with email ${email} already exists` });
    }

    const defaultPassword = 'Student@123'; // Seed default password
    const user = await User.create({
      name: admission.name,
      email,
      password: defaultPassword,
      role: 'Student',
    });

    // 2. Generate Student ID
    const studentId = `TIPSG-STU-${uuidv4().substring(0, 5).toUpperCase()}`;

    // Calculate fees (standard course fee minus discount)
    const standardFee = admission.courseInterest.totalFee;
    const discount = Math.round(standardFee * (admission.scholarshipDetails.discountPercent / 100));
    const netFee = standardFee - discount;

    // Create 3 installments automatically
    const installments = [
      { installmentIndex: 1, dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), amount: Math.round(netFee * 0.4), status: 'Pending' },
      { installmentIndex: 2, dueDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), amount: Math.round(netFee * 0.3), status: 'Pending' },
      { installmentIndex: 3, dueDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000), amount: Math.round(netFee * 0.3), status: 'Pending' },
    ];

    // 3. Create Student profile
    const student = await Student.create({
      studentId,
      userId: user._id,
      name: admission.name,
      contactDetails: {
        phone: admission.contactDetails.phone,
        email: email,
        address: { line1: '', city: 'Alwar', state: 'Rajasthan', pinCode: '301001' }
      },
      course: admission.courseInterest._id,
      batch: batchId || null,
      feeStructure: {
        totalFee: netFee,
        discount: discount,
        scholarship: 0,
        installments,
      },
      status: 'Active',
    });

    // 4. Link User profileRef
    user.profileRef = student._id;
    user.roleRefModel = 'Student';
    await user.save();

    // 5. Update Admission status
    admission.status = 'Registered';
    admission.convertedStudentId = student._id;
    await admission.save();

    res.json({
      success: true,
      message: 'Admission lead converted to registered student successfully',
      student,
      loginCredentials: { email, password: defaultPassword }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createInquiry,
  getInquiries,
  addFollowUp,
  convertInquiryToStudent,
};
