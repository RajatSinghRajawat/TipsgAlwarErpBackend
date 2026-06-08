const Exam = require('../models/Exam');
const Batch = require('../models/Batch');
const Student = require('../models/Student');
const { v4: uuidv4 } = require('uuid');

// @desc    Create a new exam/test setup
// @route   POST /api/exams
const createExam = async (req, res, next) => {
  const { title, courseId, batchId, date, type, maxMarks } = req.body;
  try {
    const batch = await Batch.findById(batchId);
    if (!batch) {
      return res.status(404).json({ success: false, message: 'Batch not found' });
    }

    const examId = `EXM-${uuidv4().substring(0, 5).toUpperCase()}`;
    const exam = await Exam.create({
      examId,
      title,
      course: courseId,
      batch: batchId,
      date: date || Date.now(),
      type: type || 'Offline Written',
      maxMarks: maxMarks || 100,
      records: [],
    });

    res.status(201).json({ success: true, data: exam });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all exams list
// @route   GET /api/exams
const getExams = async (req, res, next) => {
  const { batchId } = req.query;
  try {
    const filter = {};
    if (batchId) filter.batch = batchId;

    const exams = await Exam.find(filter)
      .populate('course', 'title courseId')
      .populate('batch', 'name batchId')
      .populate('records.student', 'name studentId');

    res.json({ success: true, count: exams.length, data: exams });
  } catch (error) {
    next(error);
  }
};

// @desc    Enter/Submit grades and score cards for an exam
// @route   POST /api/exams/:id/marks
const submitExamMarks = async (req, res, next) => {
  const { records } = req.body; // Array of { studentId, marksObtained, remarks }
  try {
    const exam = await Exam.findById(req.params.id);
    if (!exam) {
      return res.status(404).json({ success: false, message: 'Exam paper not found' });
    }

    const compiledRecords = records.map(rec => ({
      student: rec.studentId,
      marksObtained: rec.marksObtained,
      passed: rec.marksObtained >= Math.round(exam.maxMarks * 0.4),
      remarks: rec.remarks || '',
    }));

    exam.records = compiledRecords;
    await exam.save();

    res.json({ success: true, message: 'Grades submitted successfully', data: exam });
  } catch (error) {
    next(error);
  }
};

// @desc    Evaluate ranking and get analytics for a batch
// @route   GET /api/exams/performance/:batchId
const getPerformanceMetrics = async (req, res, next) => {
  try {
    const exams = await Exam.find({ batch: req.params.batchId }).populate('records.student', 'name studentId');
    if (exams.length === 0) {
      return res.json({ success: true, topPerformers: [], weakStudents: [], averageScore: 0 });
    }

    // Accumulate aggregate scores for each student
    const studentAggregates = {};
    let totalMaxMarks = 0;

    exams.forEach(exam => {
      totalMaxMarks += exam.maxMarks;
      exam.records.forEach(rec => {
        const sid = rec.student._id.toString();
        if (!studentAggregates[sid]) {
          studentAggregates[sid] = {
            id: sid,
            name: rec.student.name,
            studentId: rec.student.studentId,
            score: 0,
            examsCount: 0,
          };
        }
        studentAggregates[sid].score += rec.marksObtained;
        studentAggregates[sid].examsCount += 1;
      });
    });

    const studentsList = Object.values(studentAggregates).map(s => {
      const percentage = totalMaxMarks > 0 ? Math.round((s.score / totalMaxMarks) * 100) : 0;
      return {
        ...s,
        percentage,
      };
    });

    // Sort descending by percentage
    studentsList.sort((a, b) => b.percentage - a.percentage);

    // Calculate ranks
    const rankedList = studentsList.map((s, idx) => ({ ...s, rank: idx + 1 }));

    const topPerformers = rankedList.filter(s => s.percentage >= 80);
    const weakStudents = rankedList.filter(s => s.percentage < 45);

    const sumPercentage = rankedList.reduce((acc, curr) => acc + curr.percentage, 0);
    const averageScore = rankedList.length > 0 ? Math.round(sumPercentage / rankedList.length) : 0;

    res.json({
      success: true,
      data: {
        leaderboard: rankedList,
        topPerformers,
        weakStudents,
        classAveragePercentage: averageScore,
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createExam,
  getExams,
  submitExamMarks,
  getPerformanceMetrics,
};
