const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Student = require('../models/Student');
const Staff = require('../models/Staff');
const Course = require('../models/Course');
const Batch = require('../models/Batch');
const { v4: uuidv4 } = require('uuid');

// Helper to sign JWT
const getSignedToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role, name: user.name },
    process.env.JWT_SECRET || 'tipsg_jwt_secret_key_2026',
    { expiresIn: '30d' }
  );
};

// @desc    Register a new user (Admin/Super Admin only, or initial setup)
// @route   POST /api/auth/register
const registerUser = async (req, res, next) => {
  const { name, email, password, role, department, designation } = req.body;
  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
    });

    // Automatically create Student or Staff sub-profile
    if (role === 'Student') {
      const studentId = `TIPSG-STU-${uuidv4().substring(0, 5).toUpperCase()}`;
      const student = await Student.create({
        studentId,
        userId: user._id,
        name,
        contactDetails: { email, phone: req.body.phone || '9999999999' },
        status: 'Active',
      });
      user.profileRef = student._id;
      user.roleRefModel = 'Student';
      await user.save();
    } else {
      const staffId = `TIPSG-STF-${uuidv4().substring(0, 5).toUpperCase()}`;
      const staff = await Staff.create({
        staffId,
        userId: user._id,
        name,
        department: department || 'Academic',
        designation: designation || role,
        contactDetails: { email, phone: req.body.phone || '8888888888' },
        status: 'Active',
      });
      user.profileRef = staff._id;
      user.roleRefModel = 'Staff';
      await user.save();
    }

    res.status(201).json({
      success: true,
      token: getSignedToken(user),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
const loginUser = async (req, res, next) => {
  const { email, password } = req.body;
  try {
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (!user.isActive) {
      return res.status(401).json({ success: false, message: 'User account is deactivated' });
    }

    const token = getSignedToken(user);
    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getCurrentUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).populate('profileRef');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Seed mock data for demonstration
// @route   POST /api/auth/seed
const seedMockData = async (req, res, next) => {
  try {
    // 1. Clear existing collections
    await User.deleteMany({});
    await Student.deleteMany({});
    await Staff.deleteMany({});
    await Course.deleteMany({});
    await Batch.deleteMany({});

    console.log('Collections cleared.');

    // 2. Create standard course catalog
    const courseSD = await Course.create({
      courseId: 'SD-FSD',
      title: 'Full Stack Software Development',
      description: 'Comprehensive software development track specializing in MERN stack.',
      duration: '1 Year',
      totalFee: 85000,
      modules: [
        { title: 'Frontend Basics', topics: ['HTML5', 'CSS3', 'Modern JS', 'Tailwind'] },
        { title: 'React Framework', topics: ['Components', 'Hooks', 'Redux', 'MUI'] },
        { title: 'Backend APIs', topics: ['Node.js', 'Express', 'JWT Auth', 'MongoDB'] },
      ]
    });

    const courseCS = await Course.create({
      courseId: 'CS-ETH',
      title: 'Cyber Security & Ethical Hacking',
      description: 'Defensive and offensive security engineering training.',
      duration: '6 Months',
      totalFee: 60000,
      modules: [
        { title: 'Networking & Linux', topics: ['TCP/IP', 'Linux Administration', 'Wireshark'] },
        { title: 'Ethical Hacking', topics: ['Metasploit', 'Nmap', 'Penetration Testing'] },
      ]
    });

    const courseDS = await Course.create({
      courseId: 'DS-ML',
      title: 'Data Science & Machine Learning',
      description: 'Artificial intelligence and predictive analytics methodologies.',
      duration: '1 Year',
      totalFee: 95000,
      modules: [
        { title: 'Python Foundation', topics: ['Numpy', 'Pandas', 'Matplotlib'] },
        { title: 'Machine Learning', topics: ['Regression', 'Classification', 'Clustering'] },
      ]
    });

    // 3. Create pre-seeded accounts for each role
    const rolesList = [
      { name: 'Super Admin User', email: 'superadmin@tipsg.com', role: 'Super Admin', pass: 'Admin@123', dept: 'Administration', desig: 'Director' },
      { name: 'Admin Clerk', email: 'admin@tipsg.com', role: 'Admin', pass: 'Admin@123', dept: 'Administration', desig: 'Registrar' },
      { name: 'Admissions Counselor', email: 'counselor@tipsg.com', role: 'Counselor', pass: 'Counselor@123', dept: 'Counseling', desig: 'Senior Counselor' },
      { name: 'Lead Trainer', email: 'trainer@tipsg.com', role: 'Trainer', pass: 'Trainer@123', dept: 'Academic', desig: 'Head Instructor' },
      { name: 'Accounts Officer', email: 'accountant@tipsg.com', role: 'Accountant', pass: 'Account@123', dept: 'Accounts', desig: 'Bursar' },
      { name: 'HR Executive', email: 'hr@tipsg.com', role: 'HR', pass: 'HR@123', dept: 'HR', desig: 'HR Manager' },
      { name: 'Rahul Sharma', email: 'student@tipsg.com', role: 'Student', pass: 'Student@123', phone: '9876543210' },
      { name: 'Staff Assistant', email: 'staff@tipsg.com', role: 'Staff', pass: 'Staff@123', dept: 'Support', desig: 'Lab Assistant' },
    ];

    let trainerUser = null;
    let studentDetails = null;

    for (const r of rolesList) {
      const user = await User.create({
        name: r.name,
        email: r.email,
        password: r.pass,
        role: r.role,
      });

      if (r.role === 'Student') {
        const student = await Student.create({
          studentId: 'TIPSG-STU-10001',
          userId: user._id,
          name: r.name,
          dob: new Date('2004-05-15'),
          gender: 'Male',
          bloodGroup: 'O+',
          parentDetails: {
            fatherName: 'Rajesh Sharma',
            motherName: 'Sunita Sharma',
            guardianContact: '9888888888'
          },
          contactDetails: {
            email: r.email,
            phone: r.phone,
            address: {
              line1: '12, Manu Marg, Alwar',
              city: 'Alwar',
              state: 'Rajasthan',
              pinCode: '301001'
            }
          },
          course: courseSD._id,
          feeStructure: {
            totalFee: 85000,
            discount: 5000,
            scholarship: 10000,
            installments: [
              { installmentIndex: 1, dueDate: new Date('2026-07-01'), amount: 25000, status: 'Paid' },
              { installmentIndex: 2, dueDate: new Date('2026-10-01'), amount: 25000, status: 'Pending' },
              { installmentIndex: 3, dueDate: new Date('2027-01-01'), amount: 20000, status: 'Pending' },
            ]
          },
          attendanceSummary: { totalClasses: 48, attendedClasses: 42 }
        });
        user.profileRef = student._id;
        user.roleRefModel = 'Student';
        await user.save();
        studentDetails = student;
      } else {
        const staff = await Staff.create({
          staffId: `TIPSG-STF-${uuidv4().substring(0, 5).toUpperCase()}`,
          userId: user._id,
          name: r.name,
          department: r.dept,
          designation: r.desig,
          contactDetails: {
            email: r.email,
            phone: '8234567890',
            address: {
              line1: 'TIPS-G Campus, Scheme 10, Alwar',
              city: 'Alwar',
              state: 'Rajasthan',
              pinCode: '301001'
            }
          },
          qualifications: r.role === 'Trainer' ? ['B.Tech CSE', 'M.Tech IT', '5 Years Industry Exp'] : ['Graduate'],
          salaryStructure: {
            basic: r.role === 'Trainer' ? 40000 : 25000,
            hra: r.role === 'Trainer' ? 10000 : 5000,
            da: 2000,
            allowances: 3000,
            deductions: r.role === 'Trainer' ? 1500 : 800
          },
          attendanceSummary: { totalDays: 24, presentDays: 23 }
        });
        user.profileRef = staff._id;
        user.roleRefModel = 'Staff';
        await user.save();

        if (r.role === 'Trainer') {
          trainerUser = user;
        }
      }
    }

    // 4. Create standard active Batch and link Student/Trainer
    if (trainerUser && studentDetails) {
      const batch = await Batch.create({
        batchId: 'BATCH-2026-FSD-A',
        name: 'Full Stack Web Dev - Morning A',
        course: courseSD._id,
        trainer: trainerUser._id,
        schedule: {
          days: ['Mon', 'Wed', 'Fri'],
          time: '09:00 AM - 11:30 AM',
          startDate: new Date('2026-06-01'),
          endDate: new Date('2027-05-30')
        },
        students: [studentDetails._id]
      });

      // Link student to the batch
      studentDetails.batch = batch._id;
      await studentDetails.save();
    }

    res.json({
      success: true,
      message: 'Demo database seeded successfully. You can now login with superadmin@tipsg.com, trainer@tipsg.com, accountant@tipsg.com, counselor@tipsg.com, student@tipsg.com etc., using passwords matching the email handles (Admin@123, Trainer@123, Account@123, Counselor@123, Student@123).'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  loginUser,
  getCurrentUser,
  seedMockData,
};
