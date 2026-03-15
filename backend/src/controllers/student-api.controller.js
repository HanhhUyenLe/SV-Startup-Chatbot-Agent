/**
 * Student Controller - API endpoints for authenticated students
 * Các endpoint dành cho sinh viên đã đăng nhập
 */

const { Op } = require('sequelize');
const { Student, User, Major, Faculty, Schedule, Course, Instructor, Attendance, Enrollment, Tuition, TuitionPayment, Exam, CourseSchedule } = require('../models');
const StudentGrade = require('../models/student-grade.model'); // NEW: Import StudentGrade model
const logger = require('../config/logger');
const { groupByWeek, groupByMonth, getAttendanceTrend } = require('../utils/attendance-helpers');

/**
 * Get current student's profile
 * GET /api/student/profile
 */
exports.getProfile = async (req, res) => {
  try {
    const userId = req.user.id; // From auth middleware

    const student = await Student.findOne({
      where: { user_id: userId },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'email', 'full_name', 'role', 'status'] // User model doesn't have 'phone'
        },
        {
          model: Major,
          as: 'major',
          attributes: ['id', 'code', 'name', 'degree_type', 'duration'], // Use 'code' and 'name'
          include: [
            {
              model: Faculty,
              as: 'faculty',
              attributes: ['id', 'name', 'code'] // Only basic fields that definitely exist
            }
          ]
        }
      ]
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thông tin sinh viên',
        data: null
      });
    }

    res.json({
      success: true,
      message: 'Lấy thông tin hồ sơ thành công',
      data: student
    });
  } catch (error) {
    logger.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy thông tin hồ sơ',
      error: error.message
    });
  }
};

/**
 * Update current student's profile
 * PUT /api/student/profile
 */
exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { phone, address, date_of_birth, gender } = req.body;

    // Check if at least one field is provided
    if (!phone && !address && !date_of_birth && !gender) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp ít nhất một trường để cập nhật'
      });
    }

    const student = await Student.findOne({ 
      where: { user_id: userId },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'email', 'full_name']
        }
      ]
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thông tin sinh viên'
      });
    }

    // Track what fields are being updated
    const updates = {};
    const updatedFields = [];

    if (phone && phone !== student.phone) {
      updates.phone = phone;
      updatedFields.push('số điện thoại');
    }

    if (address && address !== student.address) {
      updates.address = address;
      updatedFields.push('địa chỉ');
    }

    if (date_of_birth && date_of_birth !== student.date_of_birth) {
      updates.date_of_birth = date_of_birth;
      updatedFields.push('ngày sinh');
    }

    if (gender && gender !== student.gender) {
      updates.gender = gender;
      updatedFields.push('giới tính');
    }

    // Check if there are actual changes
    if (Object.keys(updates).length === 0) {
      return res.json({
        success: true,
        message: 'Không có thay đổi nào được thực hiện',
        data: student
      });
    }

    // Update student info
    await student.update(updates);

    // Fetch updated student with user info
    const updatedStudent = await Student.findOne({
      where: { id: student.id },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'email', 'full_name']
        },
        {
          model: Major,
          as: 'major',
          attributes: ['id', 'name', 'code'],
          include: [
            {
              model: Faculty,
              as: 'faculty',
              attributes: ['id', 'name']
            }
          ]
        }
      ]
    });

    logger.info(`Profile updated for student ${student.id}: ${updatedFields.join(', ')}`);

    res.json({
      success: true,
      message: `Cập nhật thành công: ${updatedFields.join(', ')}`,
      data: updatedStudent
    });
  } catch (error) {
    logger.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi cập nhật hồ sơ',
      error: error.message
    });
  }
};

/**
 * Upload profile photo
 * POST /api/student/profile/photo
 */
exports.uploadProfilePhoto = async (req, res) => {
  try {
    const userId = req.user.id;

    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng chọn file ảnh để tải lên'
      });
    }

    const student = await Student.findOne({ where: { user_id: userId } });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thông tin sinh viên'
      });
    }

    // Delete old photo if exists
    if (student.photo_url) {
      const fs = require('fs');
      const path = require('path');
      const oldPhotoPath = path.join(__dirname, '../../', student.photo_url);
      
      if (fs.existsSync(oldPhotoPath)) {
        try {
          fs.unlinkSync(oldPhotoPath);
          logger.info(`Deleted old photo: ${student.photo_url}`);
        } catch (error) {
          logger.warn(`Could not delete old photo: ${error.message}`);
        }
      }
    }

    // Save new photo path (relative to project root)
    const photoUrl = `uploads/students/${req.file.filename}`;
    await student.update({ photo_url: photoUrl });

    // Get full URL for response
    const fullUrl = `${req.protocol}://${req.get('host')}/${photoUrl}`;

    logger.info(`Profile photo uploaded for student ${student.id}: ${photoUrl}`);

    res.json({
      success: true,
      message: 'Tải ảnh đại diện thành công',
      data: {
        photo_url: photoUrl,
        full_url: fullUrl,
        filename: req.file.filename,
        size: req.file.size,
        mimetype: req.file.mimetype
      }
    });
  } catch (error) {
    logger.error('Upload profile photo error:', error);
    
    // Delete uploaded file if database update failed
    if (req.file) {
      const fs = require('fs');
      try {
        fs.unlinkSync(req.file.path);
      } catch (err) {
        logger.warn(`Could not delete uploaded file: ${err.message}`);
      }
    }

    res.status(500).json({
      success: false,
      message: 'Lỗi khi tải ảnh đại diện',
      error: error.message
    });
  }
};

/**
 * Delete profile photo
 * DELETE /api/student/profile/photo
 */
exports.deleteProfilePhoto = async (req, res) => {
  try {
    const userId = req.user.id;

    const student = await Student.findOne({ where: { user_id: userId } });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thông tin sinh viên'
      });
    }

    if (!student.photo_url) {
      return res.status(400).json({
        success: false,
        message: 'Không có ảnh đại diện để xóa'
      });
    }

    // Delete photo file
    const fs = require('fs');
    const path = require('path');
    const photoPath = path.join(__dirname, '../../', student.photo_url);
    
    if (fs.existsSync(photoPath)) {
      try {
        fs.unlinkSync(photoPath);
        logger.info(`Deleted photo: ${student.photo_url}`);
      } catch (error) {
        logger.warn(`Could not delete photo file: ${error.message}`);
      }
    }

    // Update student record
    await student.update({ photo_url: null });

    logger.info(`Profile photo deleted for student ${student.id}`);

    res.json({
      success: true,
      message: 'Đã xóa ảnh đại diện thành công',
      data: null
    });
  } catch (error) {
    logger.error('Delete profile photo error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi xóa ảnh đại diện',
      error: error.message
    });
  }
};

/**
 * Change password
 * PUT /api/student/profile/password
 */
exports.changePassword = async (req, res) => {
  try {
    const userId = req.user.id;
    const { current_password, new_password } = req.body;

    // Validate input
    if (!current_password || !new_password) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp mật khẩu hiện tại và mật khẩu mới'
      });
    }

    if (new_password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Mật khẩu mới phải có ít nhất 6 ký tự'
      });
    }

    // Get user
    const user = await User.findOne({ where: { id: userId } });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy người dùng'
      });
    }

    // Verify current password
    const bcrypt = require('bcryptjs');
    const isPasswordValid = await bcrypt.compare(current_password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Mật khẩu hiện tại không đúng'
      });
    }

    // Check if new password is different
    const isSamePassword = await bcrypt.compare(new_password, user.password);
    if (isSamePassword) {
      return res.status(400).json({
        success: false,
        message: 'Mật khẩu mới không được trùng với mật khẩu hiện tại'
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(new_password, 10);

    // Update password
    await user.update({ password: hashedPassword });

    logger.info(`Password changed for user ${user.id}`);

    res.json({
      success: true,
      message: 'Đổi mật khẩu thành công',
      data: null
    });
  } catch (error) {
    logger.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi đổi mật khẩu',
      error: error.message
    });
  }
};

/**
 * Get student's schedule (today or by date)
 * GET /api/student/schedule
 */
exports.getSchedule = async (req, res) => {
  try {
    console.log('=== GET SCHEDULE REQUEST ===');
    console.log('User ID:', req.user?.id);
    console.log('Query params:', req.query);
    
    const userId = req.user.id;
    const { date, week, semester, year, day_of_week } = req.query;

    const student = await Student.findOne({ where: { user_id: userId } });
    console.log('Student found:', student?.id);

    if (!student) {
      console.log('❌ Student not found for user_id:', userId);
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thông tin sinh viên',
        data: null
      });
    }

    // Lấy enrollments của sinh viên
    const enrollments = await Enrollment.findAll({
      where: {
        student_id: student.id,
        status: { [Op.in]: ['enrolled', 'completed'] }
      },
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'code', 'name', 'credits']
        }
      ]
    });
    console.log('Enrollments found:', enrollments.length);

    // Lấy lịch theo bảng schedules
    const targetSemester = semester || '1';
    const targetYear = year || new Date().getFullYear();
    console.log('Target semester:', targetSemester, 'year:', targetYear);

    const scheduleWhere = {};
    
    if (day_of_week) {
      scheduleWhere.day_of_week = day_of_week;
    }
    
    // date -> map ra day_of_week
    if (date) {
      const dateObj = new Date(date);
      const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
      scheduleWhere.day_of_week = days[dateObj.getDay()];
    }

    // Lấy danh sách course_id từ enrollments
    const enrolledCourseIds = enrollments.map(e => e.course_id);
    console.log('Enrolled course IDs:', enrolledCourseIds);
    
    if (enrolledCourseIds.length > 0) {
      scheduleWhere.course_id = { [Op.in]: enrolledCourseIds };
    }
    
    // Status can be 'scheduled', 'ongoing', or 'completed' (not 'active')
    scheduleWhere.status = { [Op.in]: ['scheduled', 'ongoing'] };
    console.log('Schedule WHERE:', JSON.stringify(scheduleWhere, null, 2));

    const schedules = await Schedule.findAll({
      where: scheduleWhere,
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'code', 'name', 'credits']
        }
      ],
      order: [
        ['day_of_week', 'ASC'],
        ['start_time', 'ASC']
      ]
    });
    console.log('Schedules found:', schedules.length);

    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const targetDate = date ? new Date(date) : new Date();
    const targetDayOfWeek = scheduleWhere.day_of_week || days[targetDate.getDay()];

    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    const isToday = targetDate.toDateString() === now.toDateString();

    const formattedSchedules = schedules.map(schedule => {
      const [startHour, startMin] = schedule.start_time.split(':').map(Number);
      const [endHour, endMin] = schedule.end_time.split(':').map(Number);
      const startMinutes = startHour * 60 + startMin;
      const endMinutes = endHour * 60 + endMin;

      let status = 'upcoming';
      if (isToday && schedule.day_of_week === targetDayOfWeek) {
        if (currentTime >= startMinutes && currentTime < endMinutes) {
          status = 'ongoing';
        } else if (currentTime >= endMinutes) {
          status = 'completed';
        }
      }

      return {
        id: schedule.id,
        course_id: schedule.course_id,
        course_code: schedule.course?.code || 'N/A',
        course_name: schedule.course?.name || 'Unknown',
        credits: schedule.course?.credits || 3,
        room: schedule.room || 'TBA',
        building: schedule.room ? (schedule.room.startsWith('Lab') ? 'Phòng Lab' : 'Tòa ' + schedule.room.charAt(0)) : 'TBA',
        instructor: 'Chưa phân công',
        day_of_week: schedule.day_of_week,
        start_time: schedule.start_time,
        end_time: schedule.end_time,
        status,
        semester: targetSemester
      };
    });

    const retakeCount = enrollments.filter(e => e.is_retake).length;

    res.json({
      success: true,
      message: 'Lấy lịch học thành công',
      data: {
        schedules: formattedSchedules,
        enrollments_info: {
          total: enrollments.length,
          retakes: retakeCount,
          courses: enrollments.map(e => ({
            code: e.course?.code || 'N/A',
            name: e.course?.name || 'Unknown',
            is_retake: e.is_retake || false,
            attempts: e.attempts || 1
          }))
        },
        date: targetDate.toISOString().split('T')[0],
        day_of_week: targetDayOfWeek,
        semester: targetSemester,
        total_classes: formattedSchedules.length
      }
    });
    console.log('✅ Response sent successfully');
  } catch (error) {
    console.error('❌ ERROR in getSchedule:');
    console.error('Message:', error.message);
    console.error('Stack:', error.stack);
    console.error('Full error:', error);
    logger.error('Get schedule error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy lịch học',
      data: null,
      error: {
        code: 'SCHEDULE_FETCH_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * Get student's attendance records
 * GET /api/student/attendance
 */
exports.getAttendance = async (req, res) => {
  try {
    const userId = req.user.id;
    const { semester, course_id } = req.query;

    const student = await Student.findOne({ where: { user_id: userId } });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thông tin sinh viên'
      });
    }

    const whereClause = {
      student_id: student.id
    };

    // Filter by semester or course if provided
    const includeSchedule = {
      model: Schedule,
      as: 'schedule',
      attributes: ['id', 'course_id', 'semester', 'room'],
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'code', 'name'] // Use 'code' and 'name'
        }
      ]
    };

    if (semester) {
      includeSchedule.where = { semester };
    }

    if (course_id) {
      includeSchedule.where = { ...includeSchedule.where, course_id: parseInt(course_id) };
    }

    const attendanceRecords = await Attendance.findAll({
      where: whereClause,
      include: [includeSchedule],
      order: [['date', 'DESC']]
    });

    // Calculate overall statistics
    const total = attendanceRecords.length;
    const present = attendanceRecords.filter(a => a.status === 'present').length;
    const absent = attendanceRecords.filter(a => a.status === 'absent').length;
    const late = attendanceRecords.filter(a => a.status === 'late').length;
    const excused = attendanceRecords.filter(a => a.status === 'excused').length;

    const attendanceRate = total > 0 ? ((present / total) * 100).toFixed(2) : 0;

    // Get weekly and monthly breakdown
    const weeklyStats = groupByWeek(attendanceRecords);
    const monthlyStats = groupByMonth(attendanceRecords);
    const trend = getAttendanceTrend(attendanceRecords);

    // Group by course
    const byCourse = {};
    attendanceRecords.forEach(record => {
      if (record.schedule && record.schedule.course) {
        const courseId = record.schedule.course_id;
        const courseName = record.schedule.course.name;
        
        if (!byCourse[courseId]) {
          byCourse[courseId] = {
            course_id: courseId,
            course_name: courseName,
            total: 0,
            present: 0,
            absent: 0,
            late: 0,
            excused: 0
          };
        }
        
        byCourse[courseId].total++;
        byCourse[courseId][record.status]++;
      }
    });

    // Calculate rate for each course
    Object.keys(byCourse).forEach(courseId => {
      const course = byCourse[courseId];
      course.attendance_rate = course.total > 0 
        ? parseFloat(((course.present / course.total) * 100).toFixed(2))
        : 0;
    });

    res.json({
      success: true,
      message: 'Lấy thông tin điểm danh thành công',
      data: {
        records: attendanceRecords,
        statistics: {
          total,
          present,
          absent,
          late,
          excused,
          attendance_rate: parseFloat(attendanceRate)
        },
        weekly_stats: Object.values(weeklyStats).sort((a, b) => 
          new Date(b.week_start) - new Date(a.week_start)
        ).slice(0, 4), // Last 4 weeks
        monthly_stats: Object.values(monthlyStats).sort((a, b) => 
          b.month.localeCompare(a.month)
        ).slice(0, 3), // Last 3 months
        by_course: Object.values(byCourse),
        trend
      }
    });
  } catch (error) {
    logger.error('Get attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy thông tin điểm danh',
      error: error.message
    });
  }
};

/**
 * Get student's academic stats (GPA, credits, semester)
 * GET /api/student/academic-stats
 */
exports.getAcademicStats = async (req, res) => {
  try {
    const userId = req.user.id;

    const student = await Student.findOne({
      where: { user_id: userId },
      attributes: ['id', 'student_code', 'gpa', 'enrollment_year', 'status', 'major_id'],
      include: [
        {
          model: Major,
          as: 'major',
          attributes: ['id', 'name', 'code'],
          include: [
            {
              model: Faculty,
              as: 'faculty',
              attributes: ['name', 'code']
            }
          ]
        }
      ]
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thông tin sinh viên',
        data: null
      });
    }

    // Get all enrollments (enrolled + completed)
    const enrollments = await Enrollment.findAll({
      where: {
        student_id: student.id
      },
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'code', 'name', 'credits']
        }
      ],
      order: [
        ['academic_year', 'DESC'],
        ['semester', 'DESC']
      ]
    });

    // Calculate credits
    const completedEnrollments = enrollments.filter(e => e.status === 'completed');
    const enrolledEnrollments = enrollments.filter(e => e.status === 'enrolled');
    const failedEnrollments = enrollments.filter(e => e.status === 'failed');
    
    const completedCredits = completedEnrollments.reduce((sum, e) => 
      sum + (e.course ? e.course.credits : 0), 0
    );
    
    const enrolledCredits = enrolledEnrollments.reduce((sum, e) => 
      sum + (e.course ? e.course.credits : 0), 0
    );

    const totalCredits = completedCredits + enrolledCredits;
    const requiredCredits = 150; // Standard for bachelor degree

    // Calculate semester GPA (current enrolled courses)
    let semesterGPA = 0;
    if (enrolledEnrollments.length > 0) {
      const enrolledWithScores = enrolledEnrollments.filter(e => e.total_score != null);
      if (enrolledWithScores.length > 0) {
        const totalScore = enrolledWithScores.reduce((sum, e) => sum + parseFloat(e.total_score), 0);
        semesterGPA = totalScore / enrolledWithScores.length;
      }
    }

    // Calculate current semester
    const currentYear = new Date().getFullYear();
    const yearsStudied = currentYear - student.enrollment_year;
    const currentSemester = Math.min(yearsStudied * 2 + 1, 8);

    // GPA classification
    const gpa = parseFloat(student.gpa) || 0;
    let classification = 'Yếu';
    if (gpa >= 3.6) classification = 'Giỏi';
    else if (gpa >= 3.2) classification = 'Khá';
    else if (gpa >= 2.5) classification = 'Trung bình khá';
    else if (gpa >= 2.0) classification = 'Trung bình';

    // Course statistics
    const courseStats = {
      total: enrollments.length,
      completed: completedEnrollments.length,
      enrolled: enrolledEnrollments.length,
      failed: failedEnrollments.length,
      retakes: enrollments.filter(e => e.is_retake).length
    };

    // Group by semester for history
    const semesterHistory = {};
    enrollments.forEach(e => {
      const key = `${e.semester}-${e.academic_year}`;
      if (!semesterHistory[key]) {
        semesterHistory[key] = {
          semester: e.semester,
          year: e.academic_year,
          courses: [],
          total_credits: 0,
          avg_score: 0
        };
      }
      
      if (e.course) {
        semesterHistory[key].courses.push({
          code: e.course.code,
          name: e.course.name,
          credits: e.course.credits,
          score: e.total_score,
          grade: e.grade,
          status: e.status
        });
        semesterHistory[key].total_credits += e.course.credits;
      }
    });

    // Calculate avg score for each semester
    Object.keys(semesterHistory).forEach(key => {
      const sem = semesterHistory[key];
      const withScores = sem.courses.filter(c => c.score != null);
      if (withScores.length > 0) {
        sem.avg_score = parseFloat(
          (withScores.reduce((sum, c) => sum + parseFloat(c.score), 0) / withScores.length).toFixed(2)
        );
      }
    });

    const stats = {
      gpa,
      gpa_semester: parseFloat(semesterGPA.toFixed(2)),
      total_credits: totalCredits,
      completed_credits: completedCredits,
      enrolled_credits: enrolledCredits,
      required_credits: requiredCredits,
      credits_progress: parseFloat(((totalCredits / requiredCredits) * 100).toFixed(1)),
      current_semester: currentSemester,
      total_semesters: 8,
      enrollment_year: student.enrollment_year,
      classification,
      status: student.status,
      course_stats: courseStats,
      major: student.major ? {
        id: student.major.id,
        name: student.major.name,
        code: student.major.code,
        faculty: student.major.faculty ? student.major.faculty.name : null
      } : null,
      semester_history: Object.values(semesterHistory).sort((a, b) => {
        if (a.year !== b.year) return b.year - a.year;
        return b.semester.localeCompare(a.semester);
      })
    };

    res.json({
      success: true,
      message: 'Lấy thông tin học tập thành công',
      data: stats
    });
  } catch (error) {
    logger.error('Get academic stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy thông tin học tập',
      data: null,
      error: {
        code: 'ACADEMIC_STATS_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * Get notifications/alerts for student
 * GET /api/student/notifications
 */
exports.getNotifications = async (req, res) => {
  try {
    // TODO: Implement real notifications from database
    // For now, return mock data for UI

    const notifications = [
      {
        id: 1,
        type: 'deadline',
        title: 'Deadline nộp bài Assignment 5',
        message: 'Bài tập lớn môn Lập trình Web cần nộp trước 23:59 hôm nay',
        priority: 'high',
        timestamp: new Date().toISOString(),
        read: false
      },
      {
        id: 2,
        type: 'grade',
        title: 'Điểm mới được cập nhật',
        message: 'GV Nguyễn Văn A đã chấm điểm Bài kiểm tra 2 - Môn Cơ sở dữ liệu',
        priority: 'medium',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        read: false
      },
      {
        id: 3,
        type: 'announcement',
        title: 'Thông báo học bổng',
        message: 'Thông báo học bổng khuyến khích học tập HK1/2024-2025. Sinh viên có GPA >= 3.5 có thể nộp hồ sơ',
        priority: 'medium',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        read: true
      }
    ];

    res.json({
      success: true,
      message: 'Lấy thông báo thành công',
      data: {
        notifications,
        unread_count: notifications.filter(n => !n.read).length
      }
    });
  } catch (error) {
    logger.error('Get notifications error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy thông báo',
      error: error.message
    });
  }
};

/**
 * Get tuition fee info for student
 * GET /api/student/tuition
 */
exports.getTuition = async (req, res) => {
  try {
    const userId = req.user.id;

    const student = await Student.findOne({
      where: { user_id: userId },
      include: [
        {
          model: Major,
          as: 'major',
          attributes: ['name']
        }
      ]
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thông tin sinh viên',
        data: null
      });
    }

    // Get all tuition records for student
    const tuitions = await Tuition.findAll({
      where: {
        student_id: student.id
      },
      include: [
        {
          model: TuitionPayment,
          as: 'payments',
          attributes: ['id', 'amount', 'payment_date', 'payment_method', 'transaction_code']
        }
      ],
      order: [
        ['academic_year', 'DESC'],
        ['semester', 'DESC']
      ]
    });

    // Get current semester tuition (most recent)
    const currentTuition = tuitions.length > 0 ? tuitions[0] : null;

    // Calculate totals
    const totalAmount = tuitions.reduce((sum, t) => 
      sum + parseFloat(t.total_amount), 0
    );
    const totalPaid = tuitions.reduce((sum, t) => 
      sum + parseFloat(t.paid_amount), 0
    );
    const totalRemaining = totalAmount - totalPaid;

    // Calculate days until current deadline
    let daysLeft = null;
    let isOverdue = false;
    if (currentTuition && currentTuition.status !== 'paid') {
      const today = new Date();
      const dueDate = new Date(currentTuition.due_date);
      daysLeft = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
      isOverdue = daysLeft < 0;
    }

    // Format current tuition info
    let currentInfo = null;
    if (currentTuition) {
      const total = parseFloat(currentTuition.total_amount);
      const paid = parseFloat(currentTuition.paid_amount);
      const discount = parseFloat(currentTuition.discount) || 0;
      const remaining = total - paid;
      
      currentInfo = {
        id: currentTuition.id,
        semester: `${currentTuition.semester}-${currentTuition.academic_year}`,
        total_amount: total,
        paid_amount: paid,
        remaining_amount: remaining,
        discount,
        due_date: currentTuition.due_date,
        days_left: daysLeft,
        is_overdue: isOverdue,
        status: currentTuition.status,
        notes: currentTuition.notes,
        payment_count: currentTuition.payments ? currentTuition.payments.length : 0
      };
    }

    // Format payment history
    const history = tuitions.map(tuition => {
      const total = parseFloat(tuition.total_amount);
      const paid = parseFloat(tuition.paid_amount);
      const discount = parseFloat(tuition.discount) || 0;
      
      return {
        id: tuition.id,
        semester: `${tuition.semester}-${tuition.academic_year}`,
        total_amount: total,
        paid_amount: paid,
        remaining_amount: total - paid,
        discount,
        due_date: tuition.due_date,
        status: tuition.status,
        payments: tuition.payments ? tuition.payments.map(p => ({
          id: p.id,
          amount: parseFloat(p.amount),
          payment_date: p.payment_date,
          payment_method: p.payment_method,
          transaction_code: p.transaction_code
        })) : []
      };
    });

    // Payment methods (static info)
    const paymentMethods = [
      { 
        id: 1, 
        name: 'Chuyển khoản ngân hàng', 
        account: 'Trường ĐH Nguyễn Tất Thành',
        bank: 'Vietcombank',
        account_number: '0123456789'
      },
      { 
        id: 2, 
        name: 'Thanh toán tại phòng Tài chính', 
        location: 'Tòa A, Tầng 1',
        hours: 'Thứ 2 - Thứ 6: 8:00 - 17:00'
      },
      { 
        id: 3, 
        name: 'Thanh toán online qua VNPay', 
        url: 'https://payment.ntt.edu.vn'
      },
      {
        id: 4,
        name: 'Thanh toán qua Momo',
        qr_code: 'https://ntt.edu.vn/qr/momo'
      }
    ];

    // Summary statistics
    const summary = {
      total_semesters: tuitions.length,
      total_amount: parseFloat(totalAmount.toFixed(2)),
      total_paid: parseFloat(totalPaid.toFixed(2)),
      total_remaining: parseFloat(totalRemaining.toFixed(2)),
      paid_semesters: tuitions.filter(t => t.status === 'paid').length,
      unpaid_semesters: tuitions.filter(t => t.status !== 'paid').length,
      total_discount: tuitions.reduce((sum, t) => 
        sum + parseFloat(t.discount || 0), 0
      )
    };

    res.json({
      success: true,
      message: 'Lấy thông tin học phí thành công',
      data: {
        current: currentInfo,
        history,
        payment_methods: paymentMethods,
        summary
      }
    });
  } catch (error) {
    logger.error('Get tuition error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy thông tin học phí',
      data: null,
      error: {
        code: 'TUITION_FETCH_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * Get exam schedule for student
 * GET /api/student/exam-schedule
 */
exports.getExamSchedule = async (req, res) => {
  try {
    const userId = req.user.id;

    const student = await Student.findOne({ where: { user_id: userId } });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thông tin sinh viên'
      });
    }

    // Get student's current enrollments (enrolled status only)
    const enrollments = await Enrollment.findAll({
      where: {
        student_id: student.id,
        status: 'enrolled'
      },
      attributes: ['course_id', 'semester', 'academic_year']
    });

    if (enrollments.length === 0) {
      return res.json({
        success: true,
        message: 'Không có lịch thi',
        data: {
          exams: [],
          total: 0,
          upcoming: 0,
          this_week: 0,
          next_week: 0
        }
      });
    }

    // Get course IDs from enrollments
    const courseIds = enrollments.map(e => e.course_id);
    const currentSemester = enrollments[0].semester;
    const currentYear = enrollments[0].academic_year;

    // Get all exams for enrolled courses in current semester
    const exams = await Exam.findAll({
      where: {
        course_id: {
          [Op.in]: courseIds
        },
        semester: currentSemester,
        academic_year: currentYear,
        status: {
          [Op.in]: ['scheduled', 'postponed']
        }
      },
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'code', 'name', 'credits']
        }
      ],
      order: [['exam_date', 'ASC'], ['exam_time', 'ASC']]
    });

    // Calculate days left and format exams
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const formattedExams = exams.map(exam => {
      const examDate = new Date(exam.exam_date);
      examDate.setHours(0, 0, 0, 0);
      
      const daysLeft = Math.ceil((examDate - today) / (1000 * 60 * 60 * 24));
      const isPast = daysLeft < 0;
      const isToday = daysLeft === 0;
      const isThisWeek = daysLeft >= 0 && daysLeft <= 7;
      const isNextWeek = daysLeft > 7 && daysLeft <= 14;

      // Calculate end time
      const [hours, minutes] = exam.exam_time.split(':');
      const startTime = `${hours}:${minutes}`;
      const endHour = parseInt(hours) + Math.floor(exam.duration / 60);
      const endMinute = parseInt(minutes) + (exam.duration % 60);
      const endTime = `${String(endHour).padStart(2, '0')}:${String(endMinute).padStart(2, '0')}`;

      return {
        id: exam.id,
        course_code: exam.course.code,
        course_name: exam.course.name,
        course_credits: exam.course.credits,
        exam_type: exam.exam_type,
        exam_type_text: getExamTypeText(exam.exam_type),
        exam_date: exam.exam_date,
        start_time: startTime,
        end_time: endTime,
        duration: exam.duration,
        room: exam.room,
        building: exam.building,
        max_students: exam.max_students,
        notes: exam.notes,
        status: exam.status,
        days_left: daysLeft,
        is_past: isPast,
        is_today: isToday,
        is_this_week: isThisWeek,
        is_next_week: isNextWeek,
        urgency: getExamUrgency(daysLeft)
      };
    });

    // Statistics
    const upcomingExams = formattedExams.filter(e => e.days_left >= 0);
    const thisWeekExams = formattedExams.filter(e => e.is_this_week);
    const nextWeekExams = formattedExams.filter(e => e.is_next_week);
    const todayExams = formattedExams.filter(e => e.is_today);

    res.json({
      success: true,
      message: 'Lấy lịch thi thành công',
      data: {
        exams: formattedExams,
        total: formattedExams.length,
        upcoming: upcomingExams.length,
        this_week: thisWeekExams.length,
        next_week: nextWeekExams.length,
        today: todayExams.length,
        semester: `${currentSemester}-${currentYear}`
      }
    });
  } catch (error) {
    logger.error('Get exam schedule error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy lịch thi',
      error: error.message
    });
  }
};

/**
 * Helper: Get exam type text in Vietnamese
 */
function getExamTypeText(examType) {
  const types = {
    'midterm': 'Thi giữa kỳ',
    'final': 'Thi cuối kỳ',
    'practical': 'Thi thực hành',
    'quiz': 'Kiểm tra',
    'makeup': 'Thi lại'
  };
  return types[examType] || examType;
}

/**
 * Helper: Get exam urgency level
 */
function getExamUrgency(daysLeft) {
  if (daysLeft < 0) return 'past';
  if (daysLeft === 0) return 'today';
  if (daysLeft <= 3) return 'urgent';
  if (daysLeft <= 7) return 'soon';
  if (daysLeft <= 14) return 'normal';
  return 'far';
}

/**
 * Get student grades from student_grades table (NEW - REAL DATA)
 * GET /api/student/grades-v2
 * 
 * This endpoint uses the NEW student_grades table for real Admin-Student sync
 */
exports.getStudentGrades = async (req, res) => {
  try {
    const userId = req.user.id;
    const { semester } = req.query;

    // Get student
    const student = await Student.findOne({
      where: { user_id: userId },
      attributes: ['id', 'student_code', 'enrollment_year']
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thông tin sinh viên'
      });
    }

    // Get grades from student_grades table
    const where = { student_id: student.id };
    if (semester) where.semester = semester;

    const grades = await StudentGrade.findAll({
      where,
      order: [['semester', 'DESC'], ['course_code', 'ASC']]
    });

    // Calculate statistics by semester
    const semesterStats = {};
    grades.forEach(grade => {
      if (!semesterStats[grade.semester]) {
        semesterStats[grade.semester] = {
          semester: grade.semester,
          total_credits: 0,
          completed_credits: 0,
          total_grade_points: 0,
          avg_score: 0,
          gpa: 0,
          courses: []
        };
      }

      const stats = semesterStats[grade.semester];
      stats.total_credits += grade.credits;
      
      if (grade.total_score !== null) {
        stats.completed_credits += grade.credits;
        
        if (grade.gpa_score !== null) {
          stats.total_grade_points += grade.gpa_score * grade.credits;
        }
      }

      stats.courses.push({
        code: grade.course_code,
        name: grade.course_name,
        credits: grade.credits,
        attendance_score: grade.attendance_score,
        midterm_score: grade.midterm_score,
        final_score: grade.final_score,
        total_score: grade.total_score,
        grade: grade.grade,
        gpa_score: grade.gpa_score,
        status: grade.status
      });
    });

    // Calculate GPA for each semester
    Object.keys(semesterStats).forEach(sem => {
      const stats = semesterStats[sem];
      
      // Calculate average score
      const withScores = stats.courses.filter(c => c.total_score !== null);
      if (withScores.length > 0) {
        stats.avg_score = parseFloat(
          (withScores.reduce((sum, c) => sum + parseFloat(c.total_score), 0) / withScores.length).toFixed(2)
        );
      }

      // Calculate GPA
      if (stats.completed_credits > 0) {
        stats.gpa = parseFloat((stats.total_grade_points / stats.completed_credits).toFixed(2));
      }
    });

    // Calculate overall statistics
    const allGrades = grades.filter(g => g.total_score !== null);
    const totalCredits = grades.reduce((sum, g) => sum + g.credits, 0);
    const completedCredits = allGrades.reduce((sum, g) => sum + g.credits, 0);
    const totalGradePoints = allGrades.reduce((sum, g) => (g.gpa_score || 0) * g.credits, 0);
    
    const overallGPA = completedCredits > 0 
      ? parseFloat((totalGradePoints / completedCredits).toFixed(2))
      : 0;

    const avgScore = allGrades.length > 0
      ? parseFloat((allGrades.reduce((sum, g) => sum + parseFloat(g.total_score), 0) / allGrades.length).toFixed(2))
      : 0;

    // GPA classification
    let classification = 'Yếu';
    if (overallGPA >= 3.6) classification = 'Xuất sắc';
    else if (overallGPA >= 3.2) classification = 'Giỏi';
    else if (overallGPA >= 2.5) classification = 'Khá';
    else if (overallGPA >= 2.0) classification = 'Trung bình';

    res.json({
      success: true,
      message: 'Lấy thông tin điểm thành công',
      data: {
        overall_stats: {
          gpa: overallGPA,
          avg_score: avgScore,
          total_credits: totalCredits,
          completed_credits: completedCredits,
          required_credits: 150,
          credits_progress: parseFloat(((completedCredits / 150) * 100).toFixed(1)),
          classification,
          total_courses: grades.length,
          passed_courses: grades.filter(g => g.status === 'passed').length,
          failed_courses: grades.filter(g => g.status === 'failed').length,
          in_progress_courses: grades.filter(g => g.status === 'in_progress').length
        },
        semester_history: Object.values(semesterStats).sort((a, b) => 
          b.semester.localeCompare(a.semester)
        ),
        all_grades: grades
      }
    });
  } catch (error) {
    logger.error('Get student grades error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy thông tin điểm',
      error: error.message
    });
  }
};

module.exports = exports;
