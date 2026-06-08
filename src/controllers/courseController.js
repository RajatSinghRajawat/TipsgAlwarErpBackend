const Course = require('../models/Course');
const Batch = require('../models/Batch');
const Student = require('../models/Student');

// @desc    Get all courses
// @route   GET /api/courses
const getCourses = async (req, res, next) => {
  try {
    const courses = await Course.find();
    res.json({ success: true, count: courses.length, data: courses });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new course in the catalog
// @route   POST /api/courses
const createCourse = async (req, res, next) => {
  const { courseId, title, description, duration, totalFee, modules } = req.body;
  try {
    const courseExists = await Course.findOne({ courseId });
    if (courseExists) {
      return res.status(400).json({ success: false, message: 'Course ID already exists' });
    }

    const course = await Course.create({
      courseId,
      title,
      description,
      duration,
      totalFee,
      modules: modules || [],
    });

    res.status(201).json({ success: true, data: course });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all batches
// @route   GET /api/courses/batches
const getBatches = async (req, res, next) => {
  try {
    // If trainer role, only return batches assigned to that trainer
    const filter = {};
    if (req.user.role === 'Trainer') {
      filter.trainer = req.user._id;
    }

    const batches = await Batch.find(filter)
      .populate('course', 'title courseId')
      .populate('trainer', 'name email')
      .populate('students', 'name studentId contactDetails');

    res.json({ success: true, count: batches.length, data: batches });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new batch
// @route   POST /api/courses/batches
const createBatch = async (req, res, next) => {
  const { batchId, name, courseId, trainerId, schedule } = req.body;
  try {
    const batchExists = await Batch.findOne({ batchId });
    if (batchExists) {
      return res.status(400).json({ success: false, message: 'Batch ID already exists' });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Associated Course not found' });
    }

    const batch = await Batch.create({
      batchId,
      name,
      course: courseId,
      trainer: trainerId,
      schedule: schedule || { days: ['Mon', 'Wed', 'Fri'], time: '10:00 AM - 12:00 PM' },
    });

    res.status(201).json({ success: true, data: batch });
  } catch (error) {
    next(error);
  }
};

// @desc    Add a student to a batch
// @route   POST /api/courses/batches/:id/students
const addStudentToBatch = async (req, res, next) => {
  const { studentId } = req.body;
  try {
    const batch = await Batch.findById(req.params.id);
    if (!batch) {
      return res.status(404).json({ success: false, message: 'Batch not found' });
    }

    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    // Add student reference to batch
    if (!batch.students.includes(studentId)) {
      batch.students.push(studentId);
      await batch.save();
    }

    // Link batch reference inside student profile
    student.batch = batch._id;
    await student.save();

    res.json({ success: true, message: 'Student allocated to batch successfully', data: batch });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCourses,
  createCourse,
  getBatches,
  createBatch,
  addStudentToBatch,
};
