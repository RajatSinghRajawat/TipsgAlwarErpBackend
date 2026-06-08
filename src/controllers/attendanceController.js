const Attendance = require('../models/Attendance');
const Batch = require('../models/Batch');
const Student = require('../models/Student');

// @desc    Submit/Mark class attendance sheet (Trainer/Admin)
// @route   POST /api/attendance
const markAttendance = async (req, res, next) => {
  const { batchId, date, attendanceType, records } = req.body;
  try {
    const batch = await Batch.findById(batchId);
    if (!batch) {
      return res.status(404).json({ success: false, message: 'Batch not found' });
    }

    // Check if attendance already marked for this batch on this day (ignoring hours/minutes)
    const checkDate = new Date(date || Date.now());
    const startOfDay = new Date(checkDate.setHours(0,0,0,0));
    const endOfDay = new Date(checkDate.setHours(23,59,59,999));

    let attendance = await Attendance.findOne({
      batch: batchId,
      date: { $gte: startOfDay, $lte: endOfDay }
    });

    if (attendance) {
      // Overwrite/Update existing sheet
      attendance.attendanceType = attendanceType || 'Manual';
      attendance.records = records;
      await attendance.save();
    } else {
      // Create new sheet
      attendance = await Attendance.create({
        batch: batchId,
        date: startOfDay,
        attendanceType: attendanceType || 'Manual',
        records,
      });
    }

    // Update cumulative student attendance count
    for (const r of records) {
      const student = await Student.findById(r.student);
      if (student) {
        // Recalculate based on historical logs
        const history = await Attendance.find({
          'records.student': r.student
        });
        
        let total = 0;
        let attended = 0;
        
        history.forEach(sheet => {
          const rec = sheet.records.find(item => item.student.toString() === r.student.toString());
          if (rec) {
            total += 1;
            if (rec.status === 'Present' || rec.status === 'Late') {
              attended += 1;
            }
          }
        });

        student.attendanceSummary = {
          totalClasses: total,
          attendedClasses: attended
        };
        await student.save();
      }
    }

    res.json({ success: true, message: 'Attendance recorded successfully', data: attendance });
  } catch (error) {
    next(error);
  }
};

// @desc    Query attendance records for a batch or a student
// @route   GET /api/attendance/logs
const getAttendanceLogs = async (req, res, next) => {
  const { batchId, studentId } = req.query;
  try {
    const filter = {};
    if (batchId) filter.batch = batchId;

    let logs = [];
    if (studentId) {
      // Find logs containing this student
      logs = await Attendance.find({ 'records.student': studentId })
        .populate('batch', 'name batchId course')
        .sort({ date: -1 });
    } else {
      logs = await Attendance.find(filter)
        .populate('batch', 'name batchId course')
        .sort({ date: -1 });
    }

    res.json({ success: true, count: logs.length, data: logs });
  } catch (error) {
    next(error);
  }
};

// @desc    Simulate scanning QR code to register present (Student only)
// @route   POST /api/attendance/scan-qr
const simulateQrAttendance = async (req, res, next) => {
  const { batchId } = req.body;
  try {
    const student = await Student.findOne({ userId: req.user.id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found for current user' });
    }

    const startOfDay = new Date();
    startOfDay.setHours(0,0,0,0);
    const endOfDay = new Date();
    endOfDay.setHours(23,59,59,999);

    let attendance = await Attendance.findOne({
      batch: batchId,
      date: { $gte: startOfDay, $lte: endOfDay }
    });

    if (!attendance) {
      // Automatically initialize sheet if trainer has not started it
      attendance = await Attendance.create({
        batch: batchId,
        date: startOfDay,
        attendanceType: 'QR',
        records: []
      });
    }

    // Check if student already in records
    const idx = attendance.records.findIndex(rec => rec.student.toString() === student._id.toString());
    if (idx !== -1) {
      attendance.records[idx].status = 'Present';
      attendance.records[idx].lateEntryMinutes = 0;
    } else {
      attendance.records.push({
        student: student._id,
        status: 'Present',
        lateEntryMinutes: 0
      });
    }

    await attendance.save();

    // Recalculate student sum
    const history = await Attendance.find({ 'records.student': student._id });
    let total = 0;
    let attended = 0;
    
    history.forEach(sheet => {
      const rec = sheet.records.find(item => item.student.toString() === student._id.toString());
      if (rec) {
        total += 1;
        if (rec.status === 'Present' || rec.status === 'Late') {
          attended += 1;
        }
      }
    });

    student.attendanceSummary = {
      totalClasses: total,
      attendedClasses: attended
    };
    await student.save();

    res.json({
      success: true,
      message: 'QR Attendance registered successfully. Check-in status: Present.',
      data: attendance
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  markAttendance,
  getAttendanceLogs,
  simulateQrAttendance,
};
