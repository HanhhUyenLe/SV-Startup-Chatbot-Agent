const { sequelize } = require('../config/database');

const User = require('./user.model');
const Student = require('./student.model');
const News = require('./news.model');
const Major = require('./major.model');
const Faculty = require('./faculty.model');
const Course = require('./course.model');
const Program = require('./program.model');
const FAQ = require('./faq.model');
const Instructor = require('./instructor.model');
const Schedule = require('./schedule.model');
const CourseSchedule = require('./courseSchedule.model');
const Attendance = require('./attendance.model');
const AttendanceRecord = require('./attendanceRecord.model'); // NEW: For attendance_records table
const ProgramDetail = require('./programDetail.model');
const Enrollment = require('./enrollment.model');
const Tuition = require('./tuition.model');
const TuitionPayment = require('./tuition-payment.model');
const Exam = require('./exam.model');
const StudentGrade = require('./student-grade.model'); // NEW: For student_grades table
const Scholarship = require('./scholarship.model');
const ScholarshipApplication = require('./scholarship-application.model');
const Event = require('./event.model');
const EventRegistration = require('./event-registration.model');
const PasswordResetOTP = require('./password-reset-otp.model'); // NEW: For password reset OTP
const PageConfig = require('./page-config.model'); // NEW: For page configuration

// Define additional associations that are not in individual model files
// Note: User<->Student and Student<->Major associations are in student.model.js

// Major <-> Faculty (Many-to-One)
Major.belongsTo(Faculty, { foreignKey: 'faculty_id', as: 'faculty' });
Faculty.hasMany(Major, { foreignKey: 'faculty_id', as: 'majors' });

// Program <-> Faculty (Many-to-One) 
Program.belongsTo(Faculty, { foreignKey: 'faculty_id', as: 'faculty' });
Faculty.hasMany(Program, { foreignKey: 'faculty_id', as: 'programs' });

// Course <-> Program (Many-to-One)
Course.belongsTo(Program, { foreignKey: 'program_id', as: 'program' });
Program.hasMany(Course, { foreignKey: 'program_id', as: 'courses' });

// Instructor <-> User (One-to-One)
Instructor.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
User.hasOne(Instructor, { foreignKey: 'user_id', as: 'instructor' });

// Schedule <-> Course (Many-to-One)
Schedule.belongsTo(Course, { foreignKey: 'course_id', as: 'course' });
Course.hasMany(Schedule, { foreignKey: 'course_id', as: 'schedules' });

// Schedule <-> Instructor (Many-to-One)
Schedule.belongsTo(Instructor, { foreignKey: 'instructor_id', as: 'instructor' });
Instructor.hasMany(Schedule, { foreignKey: 'instructor_id', as: 'schedules' });

// CourseSchedule <-> Student (Many-to-One)
CourseSchedule.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });
Student.hasMany(CourseSchedule, { foreignKey: 'student_id', as: 'course_schedules' });

// CourseSchedule <-> Course (Many-to-One)
CourseSchedule.belongsTo(Course, { foreignKey: 'course_id', as: 'course' });
Course.hasMany(CourseSchedule, { foreignKey: 'course_id', as: 'student_schedules' });

// Attendance <-> Schedule (Many-to-One)
Attendance.belongsTo(Schedule, { foreignKey: 'schedule_id', as: 'schedule' });
Schedule.hasMany(Attendance, { foreignKey: 'schedule_id', as: 'attendance_records' });

// Attendance <-> CourseSchedule (Many-to-One) - for student-specific attendance
Attendance.belongsTo(CourseSchedule, { foreignKey: 'schedule_id', as: 'course_schedule' });
CourseSchedule.hasMany(Attendance, { foreignKey: 'schedule_id', as: 'attendances' });

// Attendance <-> Student (Many-to-One)
Attendance.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });
Student.hasMany(Attendance, { foreignKey: 'student_id', as: 'attendance_records' });

// Attendance <-> User (for recorded_by)
Attendance.belongsTo(User, { foreignKey: 'recorded_by', as: 'recorder' });
User.hasMany(Attendance, { foreignKey: 'recorded_by', as: 'recorded_attendance' });

// AttendanceRecord <-> Student (Many-to-One)
AttendanceRecord.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });
Student.hasMany(AttendanceRecord, { foreignKey: 'student_id', as: 'attendance_records_new' });

// AttendanceRecord <-> Course (Many-to-One)
AttendanceRecord.belongsTo(Course, { foreignKey: 'course_id', as: 'course' });
Course.hasMany(AttendanceRecord, { foreignKey: 'course_id', as: 'attendance_records' });

// AttendanceRecord <-> CourseSchedule (Many-to-One, optional)
AttendanceRecord.belongsTo(CourseSchedule, { foreignKey: 'schedule_id', as: 'course_schedule' });
CourseSchedule.hasMany(AttendanceRecord, { foreignKey: 'schedule_id', as: 'attendance_records' });

Major.hasOne(ProgramDetail, { foreignKey: 'major_id', as: 'detail' });
ProgramDetail.belongsTo(Major, { foreignKey: 'major_id', as: 'major' });

// Enrollment associations
Enrollment.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });
Student.hasMany(Enrollment, { foreignKey: 'student_id', as: 'enrollments' });

Enrollment.belongsTo(Course, { foreignKey: 'course_id', as: 'course' });
Course.hasMany(Enrollment, { foreignKey: 'course_id', as: 'enrollments' });

// Tuition associations
Tuition.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });
Student.hasMany(Tuition, { foreignKey: 'student_id', as: 'tuitions' });

TuitionPayment.belongsTo(Tuition, { foreignKey: 'tuition_id', as: 'tuition' });
Tuition.hasMany(TuitionPayment, { foreignKey: 'tuition_id', as: 'payments' });

// StudentGrade associations (NEW: For student_grades table)
StudentGrade.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });
Student.hasMany(StudentGrade, { foreignKey: 'student_id', as: 'grades' });

StudentGrade.belongsTo(Course, { foreignKey: 'course_id', as: 'course' });
Course.hasMany(StudentGrade, { foreignKey: 'course_id', as: 'grade_records' });

// Exam associations
Exam.belongsTo(Course, { foreignKey: 'course_id', as: 'course' });
Course.hasMany(Exam, { foreignKey: 'course_id', as: 'exams' });

// Scholarship Application associations
ScholarshipApplication.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });
Student.hasMany(ScholarshipApplication, { foreignKey: 'student_id', as: 'scholarship_applications' });

ScholarshipApplication.belongsTo(Scholarship, { foreignKey: 'scholarship_id', as: 'scholarship' });
Scholarship.hasMany(ScholarshipApplication, { foreignKey: 'scholarship_id', as: 'applications' });

// Event Registration associations
EventRegistration.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });
Student.hasMany(EventRegistration, { foreignKey: 'student_id', as: 'event_registrations' });

EventRegistration.belongsTo(Event, { foreignKey: 'event_id', as: 'event' });
Event.hasMany(EventRegistration, { foreignKey: 'event_id', as: 'registrations' });

// Export all models
module.exports = {
  sequelize,
  User,
  Student,
  News,
  Major,
  Faculty,
  Course,
  Program,
  FAQ,
  Instructor,
  Schedule,
  CourseSchedule,
  Attendance,
  AttendanceRecord, // NEW: For attendance_records table
  ProgramDetail,
  Enrollment,
  Tuition,
  TuitionPayment,
  Exam,
  StudentGrade, // NEW: For student_grades table
  Scholarship,
  ScholarshipApplication,
  Event,
  EventRegistration,
  PasswordResetOTP, // NEW: For password reset OTP
  PageConfig // NEW: For page configuration
};

