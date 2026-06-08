const Student = require('../models/Student');
const Staff = require('../models/Staff');
const Admission = require('../models/Admission');
const FeePayment = require('../models/FeePayment');
const Placement = require('../models/Placement');
const ActivityLog = require('../models/ActivityLog');
const Course = require('../models/Course');

// @desc    Get dashboard metrics card and chart summary datasets
// @route   GET /api/analytics/dashboard
const getDashboardStats = async (req, res, next) => {
  try {
    // 1. Core Card Counters
    const totalStudents = await Student.countDocuments();
    const activeStudents = await Student.countDocuments({ status: 'Active' });
    const admissionsCount = await Admission.countDocuments({ status: 'Registered' });
    const staffCount = await Staff.countDocuments({ status: 'Active' });
    
    // Revenue calculations (Sum of all completed FeePayment receipts)
    const payments = await FeePayment.find({ status: 'Completed' });
    const totalRevenue = payments.reduce((sum, p) => sum + p.amountPaid, 0);

    // Pending fee calculations
    const studentsList = await Student.find();
    let totalPendingFee = 0;
    studentsList.forEach(s => {
      if (s.feeStructure && s.feeStructure.installments) {
        s.feeStructure.installments.forEach(inst => {
          if (inst.status === 'Pending') {
            totalPendingFee += inst.amount;
          }
        });
      }
    });

    const placementsCount = await Placement.countDocuments({ status: 'Placed' });

    // 2. Chart: Admissions Pipeline Status
    const pipelineInquiry = await Admission.countDocuments({ status: 'Inquiry' });
    const pipelineFollowup = await Admission.countDocuments({ status: 'Follow-up' });
    const pipelineSelected = await Admission.countDocuments({ status: 'Selected' });
    const pipelineRegistered = await Admission.countDocuments({ status: 'Registered' });
    const pipelineRejected = await Admission.countDocuments({ status: 'Rejected' });

    const pipelineChart = [
      { name: 'Inquiry', value: pipelineInquiry },
      { name: 'Follow-up', value: pipelineFollowup },
      { name: 'Selected', value: pipelineSelected },
      { name: 'Registered', value: pipelineRegistered },
      { name: 'Rejected', value: pipelineRejected },
    ];

    // 3. Chart: Student Enrollment per Course
    const courses = await Course.find();
    const courseEnrollmentChart = [];
    for (const c of courses) {
      const count = await Student.countDocuments({ course: c._id });
      courseEnrollmentChart.push({
        name: c.title,
        studentsCount: count,
        feeRevenue: count * c.totalFee
      });
    }

    // 4. Chart: Monthly Collections (Mock values with actual collection base)
    const monthlyRevenueChart = [
      { name: 'Jan', collections: Math.round(totalRevenue * 0.15) || 50000 },
      { name: 'Feb', collections: Math.round(totalRevenue * 0.1) || 35000 },
      { name: 'Mar', collections: Math.round(totalRevenue * 0.12) || 45000 },
      { name: 'Apr', collections: Math.round(totalRevenue * 0.18) || 60000 },
      { name: 'May', collections: Math.round(totalRevenue * 0.25) || 75000 },
      { name: 'Jun', collections: Math.round(totalRevenue * 0.2) || totalRevenue || 90000 },
    ];

    res.json({
      success: true,
      data: {
        cards: {
          totalStudents,
          activeStudents,
          admissionsCount,
          staffCount,
          totalRevenue,
          totalPendingFee,
          placementsCount,
        },
        charts: {
          pipelineChart,
          courseEnrollmentChart,
          monthlyRevenueChart
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get activity audit logs
// @route   GET /api/analytics/logs
const getActivityLogs = async (req, res, next) => {
  try {
    const logs = await ActivityLog.find()
      .populate('user', 'name email role')
      .sort({ timestamp: -1 })
      .limit(50);
      
    res.json({ success: true, count: logs.length, data: logs });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getActivityLogs,
};
