const Student = require('../models/Student');
const User = require('../models/User');

// @desc    Get all students with search & filter parameters
// @route   GET /api/students
const getStudents = async (req, res, next) => {
  try {
    const { search, course, batch, status } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (course) filter.course = course;
    if (batch) filter.batch = batch;

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { studentId: { $regex: search, $options: 'i' } },
        { 'contactDetails.phone': { $regex: search, $options: 'i' } }
      ];
    }

    const students = await Student.find(filter)
      .populate('course', 'title courseId totalFee')
      .populate('batch', 'name batchId schedule');

    res.json({ success: true, count: students.length, data: students });
  } catch (error) {
    next(error);
  }
};

// @desc    Get student profile details by ID
// @route   GET /api/students/:id
const getStudentById = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate('course')
      .populate('batch')
      .populate({
        path: 'userId',
        select: 'email role isActive'
      });

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    res.json({ success: true, data: student });
  } catch (error) {
    next(error);
  }
};

// @desc    Update student profile details
// @route   PUT /api/students/:id
const updateStudentProfile = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    // Role safety checks: Students can only update their own contact info
    if (req.user.role === 'Student' && req.user.profileRef.toString() !== req.params.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this profile' });
    }

    const { personalDetails, parentDetails, contactDetails, feeStructure, status, batch } = req.body;

    if (personalDetails) student.dob = personalDetails.dob || student.dob;
    if (personalDetails) student.gender = personalDetails.gender || student.gender;
    if (personalDetails) student.bloodGroup = personalDetails.bloodGroup || student.bloodGroup;

    if (parentDetails) student.parentDetails = { ...student.parentDetails, ...parentDetails };
    if (contactDetails) student.contactDetails = { ...student.contactDetails, ...contactDetails };

    // Academics and fees can only be updated by admins, HR, or counselors
    if (req.user.role !== 'Student') {
      if (status) student.status = status;
      if (batch !== undefined) student.batch = batch || null;
      if (feeStructure) student.feeStructure = { ...student.feeStructure, ...feeStructure };
    }

    await student.save();
    res.json({ success: true, message: 'Profile updated successfully', data: student });
  } catch (error) {
    next(error);
  }
};

// @desc    Simulate/Handle document upload
// @route   POST /api/students/:id/documents
const uploadStudentDocument = async (req, res, next) => {
  const { docType, fileName, fileUrl } = req.body;
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    // Push standard record
    student.documents.push({
      docType,
      fileName: fileName || `${docType}.pdf`,
      fileUrl: fileUrl || 'https://assets.tipsg.edu/mock-docs/verification.pdf',
    });

    await student.save();
    res.json({ success: true, message: 'Document uploaded successfully', documents: student.documents });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStudents,
  getStudentById,
  updateStudentProfile,
  uploadStudentDocument,
};
