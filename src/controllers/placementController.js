const Placement = require('../models/Placement');
const Student = require('../models/Student');
const { v4: uuidv4 } = require('uuid');

// @desc    Add a placement entry
// @route   POST /api/placements
const createPlacement = async (req, res, next) => {
  const { studentId, companyName, jobTitle, packageLPA, interviewDate, status } = req.body;
  try {
    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const placementId = `PLM-${uuidv4().substring(0, 5).toUpperCase()}`;
    const placement = await Placement.create({
      placementId,
      student: studentId,
      companyName,
      jobTitle,
      packageLPA,
      interviewDate: interviewDate || Date.now(),
      status: status || 'Applied',
    });

    res.status(201).json({ success: true, data: placement });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all placement records
// @route   GET /api/placements
const getPlacements = async (req, res, next) => {
  const { status, studentId } = req.query;
  try {
    const filter = {};
    if (status) filter.status = status;
    if (studentId) filter.student = studentId;

    const placements = await Placement.find(filter)
      .populate('student', 'name studentId contactDetails course');

    res.json({ success: true, count: placements.length, data: placements });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a placement entry status
// @route   PUT /api/placements/:id
const updatePlacement = async (req, res, next) => {
  const { status, packageLPA, offerLetterUrl, interviewDate } = req.body;
  try {
    const placement = await Placement.findById(req.params.id);
    if (!placement) {
      return res.status(404).json({ success: false, message: 'Placement record not found' });
    }

    if (status) placement.status = status;
    if (packageLPA) placement.packageLPA = packageLPA;
    if (interviewDate) placement.interviewDate = interviewDate;
    if (offerLetterUrl) placement.offerLetterUrl = offerLetterUrl;

    await placement.save();
    res.json({ success: true, message: 'Placement record updated successfully', data: placement });
  } catch (error) {
    next(error);
  }
};

// @desc    Get placement statistics (Highest package, average, placement rate)
// @route   GET /api/placements/stats
const getPlacementStats = async (req, res, next) => {
  try {
    const totalStudents = await Student.countDocuments({ status: 'Active' });
    const placedList = await Placement.find({ status: 'Placed' });

    let highestPackage = 0;
    let sumPackage = 0;

    placedList.forEach(p => {
      if (p.packageLPA > highestPackage) highestPackage = p.packageLPA;
      sumPackage += p.packageLPA;
    });

    const totalPlaced = placedList.length;
    const averagePackage = totalPlaced > 0 ? parseFloat((sumPackage / totalPlaced).toFixed(2)) : 0;
    const placementRate = totalStudents > 0 ? Math.round((totalPlaced / totalStudents) * 100) : 0;

    res.json({
      success: true,
      data: {
        totalPlaced,
        highestPackage,
        averagePackage,
        placementRatePercentage: placementRate,
        placementsList: placedList
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createPlacement,
  getPlacements,
  updatePlacement,
  getPlacementStats,
};
