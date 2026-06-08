const Assignment = require('../models/Assignment');
const Student = require('../models/Student');
const Batch = require('../models/Batch');
const { v4: uuidv4 } = require('uuid');

// @desc    Create a new assignment task
// @route   POST /api/assignments
const createAssignment = async (req, res, next) => {
  const { title, description, batchId, dueDate, fileUrl } = req.body;
  try {
    const batch = await Batch.findById(batchId);
    if (!batch) {
      return res.status(404).json({ success: false, message: 'Associated Batch not found' });
    }

    const assignmentId = `ASM-${uuidv4().substring(0, 5).toUpperCase()}`;
    const assignment = await Assignment.create({
      assignmentId,
      title,
      description,
      batch: batchId,
      dueDate,
      fileUrl: fileUrl || 'https://assets.tipsg.edu/mock-docs/assignment-spec.pdf',
      submissions: [],
    });

    res.status(201).json({ success: true, data: assignment });
  } catch (error) {
    next(error);
  }
};

// @desc    Get assignments list
// @route   GET /api/assignments
const getAssignments = async (req, res, next) => {
  const { batchId } = req.query;
  try {
    const filter = {};
    if (batchId) {
      filter.batch = batchId;
    } else if (req.user.role === 'Student') {
      // Find current student's batch
      const student = await Student.findOne({ userId: req.user.id });
      if (!student || !student.batch) {
        return res.json({ success: true, data: [] });
      }
      filter.batch = student.batch;
    }

    const assignments = await Assignment.find(filter)
      .populate('batch', 'name batchId')
      .populate('submissions.student', 'name studentId');

    res.json({ success: true, count: assignments.length, data: assignments });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit an assignment file (Student only)
// @route   POST /api/assignments/:id/submit
const submitAssignment = async (req, res, next) => {
  const { submittedFileUrl } = req.body;
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Assignment task not found' });
    }

    const student = await Student.findOne({ userId: req.user.id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const isLate = new Date() > new Date(assignment.dueDate);
    const submissionRecord = {
      student: student._id,
      submittedFileUrl: submittedFileUrl || 'https://assets.tipsg.edu/mock-submissions/student-response.pdf',
      submittedAt: Date.now(),
      status: isLate ? 'Late' : 'Submitted',
    };

    // Update existing submission or create new
    const existingIdx = assignment.submissions.findIndex(sub => sub.student.toString() === student._id.toString());
    if (existingIdx !== -1) {
      assignment.submissions[existingIdx] = submissionRecord;
    } else {
      assignment.submissions.push(submissionRecord);
    }

    await assignment.save();
    res.json({ success: true, message: 'Assignment submitted successfully', data: assignment });
  } catch (error) {
    next(error);
  }
};

// @desc    Grade a student assignment submission
// @route   POST /api/assignments/:id/grade
const gradeAssignment = async (req, res, next) => {
  const { studentId, grade, feedback } = req.body;
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Assignment not found' });
    }

    const subIdx = assignment.submissions.findIndex(sub => sub.student.toString() === studentId);
    if (subIdx === -1) {
      return res.status(400).json({ success: false, message: 'Submission from this student not found' });
    }

    assignment.submissions[subIdx].grade = grade;
    assignment.submissions[subIdx].feedback = feedback || '';
    assignment.submissions[subIdx].status = 'Graded';

    await assignment.save();
    res.json({ success: true, message: 'Submission graded successfully', data: assignment });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createAssignment,
  getAssignments,
  submitAssignment,
  gradeAssignment,
};
