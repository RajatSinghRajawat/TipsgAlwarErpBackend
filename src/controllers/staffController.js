const Staff = require('../models/Staff');
const LeaveRequest = require('../models/LeaveRequest');
const User = require('../models/User');
const { v4: uuidv4 } = require('uuid');

// @desc    Get all staff list
// @route   GET /api/staff
const getStaff = async (req, res, next) => {
  try {
    const staff = await Staff.find()
      .populate('userId', 'email role isActive');
    res.json({ success: true, count: staff.length, data: staff });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit a leave request
// @route   POST /api/staff/leaves
const applyLeave = async (req, res, next) => {
  const { startDate, endDate, reason } = req.body;
  try {
    const staff = await Staff.findOne({ userId: req.user.id });
    if (!staff) {
      return res.status(404).json({ success: false, message: 'Staff profile not found for current user' });
    }

    const leaveId = `LEV-${uuidv4().substring(0, 5).toUpperCase()}`;
    const leave = await LeaveRequest.create({
      leaveId,
      staff: staff._id,
      startDate,
      endDate,
      reason,
      status: 'Pending',
    });

    res.status(201).json({ success: true, data: leave });
  } catch (error) {
    next(error);
  }
};

// @desc    Get leave requests list (HR/Admin gets all, staff gets their own)
// @route   GET /api/staff/leaves
const getLeaveRequests = async (req, res, next) => {
  try {
    let filter = {};
    if (req.user.role !== 'HR' && req.user.role !== 'Admin' && req.user.role !== 'Super Admin') {
      const staff = await Staff.findOne({ userId: req.user.id });
      if (!staff) {
        return res.json({ success: true, count: 0, data: [] });
      }
      filter.staff = staff._id;
    }

    const leaves = await LeaveRequest.find(filter)
      .populate('staff', 'name staffId department designation')
      .populate('approvedBy', 'name email');

    res.json({ success: true, count: leaves.length, data: leaves });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve/Reject leave requests (HR/Admin/Super Admin only)
// @route   PUT /api/staff/leaves/:id
const approveLeaveRequest = async (req, res, next) => {
  const { status } = req.body;
  try {
    const leave = await LeaveRequest.findById(req.params.id);
    if (!leave) {
      return res.status(404).json({ success: false, message: 'Leave request not found' });
    }

    leave.status = status; // Approved or Rejected
    leave.approvedBy = req.user.id;
    await leave.save();

    // If approved, update staff profile status
    if (status === 'Approved') {
      const staff = await Staff.findById(leave.staff);
      if (staff) {
        staff.status = 'OnLeave';
        await staff.save();
      }
    }

    res.json({ success: true, message: `Leave status updated to ${status}`, data: leave });
  } catch (error) {
    next(error);
  }
};

// @desc    Calculate and generate salary record/payslip (Accountant/HR/Super Admin only)
// @route   POST /api/staff/:id/payroll
const processPayroll = async (req, res, next) => {
  const { month, year, bonus, leaveDeduction } = req.body;
  try {
    const staff = await Staff.findById(req.params.id);
    if (!staff) {
      return res.status(404).json({ success: false, message: 'Staff profile not found' });
    }

    const basic = staff.salaryStructure.basic || 0;
    const hra = staff.salaryStructure.hra || 0;
    const da = staff.salaryStructure.da || 0;
    const allowances = staff.salaryStructure.allowances || 0;
    const deductions = staff.salaryStructure.deductions || 0;

    const netPay = (basic + hra + da + allowances + (bonus || 0)) - (deductions + (leaveDeduction || 0));

    // Simulate database record returning calculated slips
    const payslip = {
      payslipId: `PSL-${uuidv4().substring(0, 5).toUpperCase()}`,
      staffId: staff.staffId,
      name: staff.name,
      department: staff.department,
      designation: staff.designation,
      month,
      year,
      earnings: { basic, hra, da, allowances, bonus: bonus || 0 },
      deductions: { taxAndPF: deductions, leaveDeduction: leaveDeduction || 0 },
      netPay,
      status: 'Paid',
      paymentDate: Date.now()
    };

    res.json({
      success: true,
      message: 'Payslip processed and salary credited successfully',
      data: payslip
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStaff,
  applyLeave,
  getLeaveRequests,
  approveLeaveRequest,
  processPayroll,
};
