const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const { sequelize, testConnection } = require('./config/database');
const logger = require('./config/logger');

// ✅ CRITICAL: Load all models and associations FIRST
require('./models'); // This initializes all associations defined in models/index.js

const { errorHandler, notFoundHandler } = require('./middlewares/error.middleware');
const { swaggerUi, swaggerSpec } = require('./config/swagger');

// Create Express app
const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware - Allow loading images from uploads
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// CORS configuration
const corsOptions = {
  origin: process.env.CORS_ORIGIN || 'http://localhost:4200',
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};
app.use(cors(corsOptions));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 60000, // 1 minute
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests, please try again later'
    }
  },
  standardHeaders: true,
  legacyHeaders: false
});
app.use('/api/', limiter);

// Body parser middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static files - Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// HTTP request logger
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined', {
    stream: {
      write: (message) => logger.info(message.trim())
    }
  }));
}

// Serve static files (uploaded avatars)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'NTT Student Support Backend is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV
  });
});

// API Documentation (Swagger UI)
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'NTT Student Support API Docs'
}));

// API Routes
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/public', require('./routes/public.routes')); // Public APIs (no auth required)

// ⚠️ IMPORTANT: Register specific student routes BEFORE general /api/students route
// This prevents route conflicts where /api/students/* would catch all requests
app.use('/api/students/schedule', require('./routes/schedule.routes')); // Student Schedule/Timetable (NEW!)

// 🔍 DEBUG: Log grades routes loading
const gradesRouter = require('./routes/grades.routes');
console.log('📊 [DEBUG] Grades routes loaded, registering at /api/students/grades');
app.use('/api/students/grades', gradesRouter); // Student Grades/Transcript (NEW!)

app.use('/api/students/attendance', require('./routes/attendance.routes')); // Student Attendance Tracking (NEW!)
app.use('/api/students/tuition', require('./routes/tuition.routes')); // Student Tuition/Payment (NEW!)
app.use('/api/students/exams', require('./routes/exam.routes')); // Student Exam Schedule (NEW!)
app.use('/api/students/scholarships', require('./routes/scholarship.routes')); // Student Scholarships (NEW!)
app.use('/api/students/events', require('./routes/event.routes')); // Student Events (NEW!)

// General student routes (must be AFTER specific routes)
app.use('/api/students', require('./routes/student.routes'));
app.use('/api/student/schedule', require('./routes/student-schedule.routes')); // Student Schedule API (Task 4)
app.use('/api/student/attendance', require('./routes/student-attendance.routes')); // Student Attendance Stats (Task 4)
app.use('/api/student/academic', require('./routes/student-academic.routes')); // Student Academic Stats (Task 4)
app.use('/api/student/tuition', require('./routes/student-tuition.routes')); // Student Tuition Info (Task 4)
app.use('/api/student/profile', require('./routes/student-profile.routes')); // Student Profile Management (Task 5)
app.use('/api/student', require('./routes/student-api.routes')); // Student API (authenticated)
app.use('/api/student/dashboard', require('./routes/student-dashboard.routes')); // Student Dashboard (NEW - Real Data)
app.use('/api/student/library', require('./routes/student-library.routes')); // Student Library Resources (NEW!)
app.use('/api/student-home', require('./routes/student-home.routes')); // Student Home Dashboard APIs (NEW!)
app.use('/api/majors', require('./routes/major.routes'));
app.use('/api/chat', require('./routes/chat.routes'));
app.use('/api/news', require('./routes/news.routes'));
app.use('/api/upload', require('./routes/upload.routes'));

// Instructor Routes (NEW!)
app.use('/api/instructor', require('./routes/instructor.routes')); // All instructor routes (dashboard, classes, attendance, grades)
app.use('/api/instructors/attendance', require('./routes/instructor-attendance.routes')); // Instructor Attendance Management
app.use('/api/instructors/grades', require('./routes/instructor-grades.routes')); // Instructor Grades Management

// ⚡ Attendance V2 Routes (Unified Logic - Instructor, Student, Admin)
app.use('/api/v2/instructors', require('./routes/instructor-attendance-v2.routes')); // Instructor Attendance V2
app.use('/api/v2/students/attendance', require('./routes/student-attendance-v2.routes')); // Student Attendance V2
app.use('/api/v2/admin/attendance', require('./routes/admin-attendance-v2.routes')); // Admin Attendance V2

// Admin Routes
app.use('/api/admin', require('./routes/admin.routes'));
app.use('/api/admin/students', require('./routes/admin/students.routes')); // Admin Students Management
app.use('/api/admin/grades', require('./routes/admin-grades.routes')); // Admin Grades Management (NEW!)
app.use('/api/admin/faculties', require('./routes/admin/faculties.routes')); // Admin Faculties Management
app.use('/api/admin/majors', require('./routes/admin/majors.routes')); // Admin Majors Management
app.use('/api/admin/instructors', require('./routes/admin/instructors.routes')); // Admin Instructors Management
app.use('/api/admin/schedules', require('./routes/admin/schedules.routes')); // Admin Schedules Management
app.use('/api/admin/attendance', require('./routes/admin/attendance.routes')); // Admin Attendance Tracking
app.use('/api/admin/reports', require('./routes/admin/reports.routes')); // Admin Reports & Analytics
app.use('/api/admin/export', require('./routes/admin/export.routes')); // Admin Export Reports (NEW!)
app.use('/api/admin/scholarships', require('./routes/admin/scholarships.routes')); // Admin Scholarships Management
app.use('/api/admin/events', require('./routes/admin/events.routes')); // Admin Events Management
app.use('/api/ai', require('./routes/ai.routes')); // AI Chat APIs

// Public/Authenticated routes for dropdown data
app.use('/api/courses', require('./routes/courses.routes')); // Courses lookup (for schedules)
app.use('/api/instructors', require('./routes/instructors.routes')); // Instructors lookup (for schedules)

// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

// Start server
const startServer = async () => {
  try {
    // Test database connection
    await testConnection();

    // Sync database models (in development only)
    if (process.env.NODE_ENV === 'development') {
      await sequelize.sync({ alter: false });
      logger.info('Database models synchronized');
    }

    // Start listening
    app.listen(PORT, () => {
      logger.info(`🚀 Server is running on port ${PORT}`);
      logger.info(`📡 Environment: ${process.env.NODE_ENV}`);
      logger.info(`🔗 Health check: http://localhost:${PORT}/health`);
      logger.info(`📚 API Documentation: http://localhost:${PORT}/api-docs`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM signal received: closing HTTP server');
  await sequelize.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  logger.info('SIGINT signal received: closing HTTP server');
  await sequelize.close();
  process.exit(0);
});

// Start the server (only if not in test mode)
if (process.env.NODE_ENV !== 'test') {
  startServer();
}

module.exports = app;

