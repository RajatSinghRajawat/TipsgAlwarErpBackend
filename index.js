require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./src/config/db');
const errorHandler = require('./src/middleware/errorHandler');

// Route imports
const authRoutes = require('./src/routes/authRoutes');
const admissionRoutes = require('./src/routes/admissionRoutes');
const studentRoutes = require('./src/routes/studentRoutes');
const feeRoutes = require('./src/routes/feeRoutes');
const courseRoutes = require('./src/routes/courseRoutes');
const attendanceRoutes = require('./src/routes/attendanceRoutes');
const examRoutes = require('./src/routes/examRoutes');
const assignmentRoutes = require('./src/routes/assignmentRoutes');
const placementRoutes = require('./src/routes/placementRoutes');
const staffRoutes = require('./src/routes/staffRoutes');
const communicationRoutes = require('./src/routes/communicationRoutes');
const analyticsRoutes = require('./src/routes/analyticsRoutes');

// Initialize app
const app = express();

// Connect to MongoDB
connectDB()

// Middlewares
app.use(cors());
app.use(express.json());

// Mount routers
app.use('/api/auth', authRoutes);
app.use('/api/admissions', admissionRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/fees', feeRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/exams', examRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/placements', placementRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/communications', communicationRoutes);
app.use('/api/analytics', analyticsRoutes);

// Health check endpoint
app.get('/', (req, res) => {
  res.json({
    status: 'success',
    message: 'TIPS-G Alwar ERP System Backend is running.',
    time: new Date()
  });
});

// Centralized error handling
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode.`);
});
