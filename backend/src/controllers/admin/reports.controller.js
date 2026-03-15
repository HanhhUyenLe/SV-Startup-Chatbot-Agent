const { Op, fn, col, literal } = require('sequelize');
const { 
  Student, 
  Course, 
  Instructor, 
  Schedule, 
  Attendance, 
  Faculty, 
  Major,
  Program,
  User 
} = require('../../models');
const logger = require('../../config/logger');
const { sequelize } = require('../../config/database');

/**
 * Get admin dashboard summary
 * GET /api/admin/reports/dashboard
 */
exports.getDashboard = async (req, res) => {
  try {
    // Get total counts
    const totalStudents = await Student.count({ where: { status: 'active' } });
    const totalInstructors = await Instructor.count({ where: { status: 'active' } });
    const totalCourses = await Course.count({ where: { status: 'active' } });
    const totalFaculties = await Faculty.count({ where: { status: 'active' } });

    // Get recent attendance rate (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentAttendance = await Attendance.count({
      where: {
        date: { [Op.gte]: thirtyDaysAgo }
      }
    });

    const presentCount = await Attendance.count({
      where: {
        date: { [Op.gte]: thirtyDaysAgo },
        status: { [Op.in]: ['present', 'late'] }
      }
    });

    const attendanceRate = recentAttendance > 0 
      ? ((presentCount / recentAttendance) * 100).toFixed(2) 
      : 0;

    // Get enrollment by faculty
    const faculties = await Faculty.findAll({
      attributes: ['id', 'name'],
      where: { status: 'active' }
    });

    // Calculate student count for each faculty
    const enrollmentByFaculty = await Promise.all(
      faculties.map(async (faculty) => {
        const studentCount = await Student.count({
          include: [{
            model: Major,
            as: 'major',
            where: { faculty_id: faculty.id },
            required: true
          }],
          where: { status: 'active' }
        });

        return {
          id: faculty.id,
          name: faculty.name,
          student_count: studentCount
        };
      })
    );

    logger.info('Dashboard summary retrieved');

    return res.status(200).json({
      success: true,
      message: 'Dashboard summary retrieved successfully',
      data: {
        overview: {
          total_students: totalStudents,
          total_instructors: totalInstructors,
          total_courses: totalCourses,
          total_faculties: totalFaculties,
          attendance_rate_30d: parseFloat(attendanceRate)
        },
        enrollment_by_faculty: enrollmentByFaculty
      }
    });
  } catch (error) {
    logger.error('Get dashboard error:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'GET_DASHBOARD_ERROR',
        message: error.message || 'Failed to retrieve dashboard summary'
      }
    });
  }
};

/**
 * Get student performance report
 * GET /api/admin/reports/student-performance
 */
exports.getStudentPerformance = async (req, res) => {
  try {
    const { student_id, major_id, semester, status } = req.query;

    // Build where clause
    const where = {};
    if (student_id) where.id = student_id;
    if (major_id) where.major_id = major_id;
    if (status) where.status = status;

    // Get students with attendance statistics
    const students = await Student.findAll({
      where,
      attributes: [
        'id',
        'student_code',
        'major_id',
        'status'
      ],
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'full_name', 'email']
        },
        {
          model: Major,
          as: 'major',
          attributes: ['id', 'major_name']
        },
        {
          model: Attendance,
          as: 'attendance_records',
          attributes: ['status', 'date'],
          where: semester ? {
            '$attendance_records.schedule.semester$': semester
          } : {},
          required: false,
          include: [
            {
              model: Schedule,
              as: 'schedule',
              attributes: ['semester']
            }
          ]
        }
      ]
    });

    // Calculate statistics for each student
    const performanceData = students.map(student => {
      const attendanceRecords = student.attendance_records || [];
      const total = attendanceRecords.length;
      const present = attendanceRecords.filter(a => a.status === 'present').length;
      const late = attendanceRecords.filter(a => a.status === 'late').length;
      const absent = attendanceRecords.filter(a => a.status === 'absent').length;
      const excused = attendanceRecords.filter(a => a.status === 'excused').length;
      
      const attendanceRate = total > 0 
        ? parseFloat(((present + late) / total * 100).toFixed(2)) 
        : 0;

      return {
        student_id: student.id,
        student_code: student.student_code,
        full_name: student.user?.full_name,
        email: student.user?.email,
        major: student.major?.major_name,
        status: student.status,
        attendance: {
          total_sessions: total,
          present,
          late,
          absent,
          excused,
          attendance_rate: attendanceRate
        }
      };
    });

    logger.info(`Retrieved performance data for ${performanceData.length} students`);

    return res.status(200).json({
      success: true,
      message: 'Student performance report retrieved successfully',
      data: {
        students: performanceData,
        filters_applied: { student_id, major_id, semester, status }
      }
    });
  } catch (error) {
    logger.error('Get student performance error:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'GET_STUDENT_PERFORMANCE_ERROR',
        message: error.message || 'Failed to retrieve student performance report'
      }
    });
  }
};

/**
 * Get course performance report
 * GET /api/admin/reports/course-performance
 */
exports.getCoursePerformance = async (req, res) => {
  try {
    const { course_id, semester, faculty_id } = req.query;

    // Build where clause
    const courseWhere = {};
    if (course_id) courseWhere.id = course_id;

    const scheduleWhere = {};
    if (semester) scheduleWhere.semester = semester;

    // Get courses with schedules and attendance
    const courses = await Course.findAll({
      where: courseWhere,
      attributes: ['id', 'course_code', 'course_name', 'credits', 'program_id'],
      include: [
        {
          model: Schedule,
          as: 'schedules',
          where: scheduleWhere,
          attributes: ['id', 'semester', 'max_students', 'enrolled_count'],
          required: !!semester,
          include: [
            {
              model: Attendance,
              as: 'attendance_records',
              attributes: ['status', 'date']
            },
            {
              model: Instructor,
              as: 'instructor',
              attributes: ['id', 'employee_id'],
              include: [
                {
                  model: User,
                  as: 'user',
                  attributes: ['full_name']
                }
              ]
            }
          ]
        }
      ]
    });

    // Calculate performance for each course
    const performanceData = courses.map(course => {
      const schedules = course.schedules || [];
      
      let totalEnrolled = 0;
      let totalAttendance = 0;
      let totalPresent = 0;
      const instructors = new Set();

      schedules.forEach(schedule => {
        totalEnrolled += schedule.enrolled_count || 0;
        
        const attendance = schedule.attendance_records || [];
        totalAttendance += attendance.length;
        totalPresent += attendance.filter(a => a.status === 'present' || a.status === 'late').length;
        
        if (schedule.instructor?.user?.full_name) {
          instructors.add(schedule.instructor.user.full_name);
        }
      });

      const attendanceRate = totalAttendance > 0 
        ? parseFloat(((totalPresent / totalAttendance) * 100).toFixed(2)) 
        : 0;

      return {
        course_id: course.id,
        course_code: course.course_code,
        course_name: course.course_name,
        credits: course.credits,
        total_sections: schedules.length,
        total_enrolled: totalEnrolled,
        attendance_rate: attendanceRate,
        total_attendance_records: totalAttendance,
        instructors: Array.from(instructors)
      };
    });

    logger.info(`Retrieved performance data for ${performanceData.length} courses`);

    return res.status(200).json({
      success: true,
      message: 'Course performance report retrieved successfully',
      data: {
        courses: performanceData,
        filters_applied: { course_id, semester, faculty_id }
      }
    });
  } catch (error) {
    logger.error('Get course performance error:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'GET_COURSE_PERFORMANCE_ERROR',
        message: error.message || 'Failed to retrieve course performance report'
      }
    });
  }
};

/**
 * Get instructor workload report
 * GET /api/admin/reports/instructor-workload
 */
exports.getInstructorWorkload = async (req, res) => {
  try {
    const { instructor_id, semester, department } = req.query;

    // Build where clause
    const instructorWhere = { status: 'active' };
    if (instructor_id) instructorWhere.id = instructor_id;
    if (department) instructorWhere.department = department;

    const scheduleWhere = {};
    if (semester) scheduleWhere.semester = semester;

    // Get instructors with their schedules
    const instructors = await Instructor.findAll({
      where: instructorWhere,
      attributes: ['id', 'employee_id', 'department', 'position'],
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'full_name', 'email']
        },
        {
          model: Schedule,
          as: 'schedules',
          where: scheduleWhere,
          attributes: ['id', 'semester', 'day_of_week', 'start_time', 'end_time', 'room', 'enrolled_count'],
          required: false,
          include: [
            {
              model: Course,
              as: 'course',
              attributes: ['id', 'course_code', 'course_name', 'credits']
            }
          ]
        }
      ]
    });

    // Calculate workload for each instructor
    const workloadData = instructors.map(instructor => {
      const schedules = instructor.schedules || [];
      
      const courses = new Set();
      let totalCredits = 0;
      let totalStudents = 0;
      const totalSessions = schedules.length;

      schedules.forEach(schedule => {
        if (schedule.course) {
          courses.add(schedule.course.course_code);
          totalCredits += schedule.course.credits || 0;
          totalStudents += schedule.enrolled_count || 0;
        }
      });

      // Calculate teaching hours (approximate: each session is 2 hours)
      const teachingHours = totalSessions * 2;

      return {
        instructor_id: instructor.id,
        employee_id: instructor.employee_id,
        full_name: instructor.user?.full_name,
        email: instructor.user?.email,
        department: instructor.department,
        position: instructor.position,
        workload: {
          total_courses: courses.size,
          total_sections: totalSessions,
          total_credits: totalCredits,
          total_students: totalStudents,
          estimated_teaching_hours: teachingHours
        },
        courses: Array.from(courses)
      };
    });

    logger.info(`Retrieved workload data for ${workloadData.length} instructors`);

    return res.status(200).json({
      success: true,
      message: 'Instructor workload report retrieved successfully',
      data: {
        instructors: workloadData,
        filters_applied: { instructor_id, semester, department }
      }
    });
  } catch (error) {
    logger.error('Get instructor workload error:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'GET_INSTRUCTOR_WORKLOAD_ERROR',
        message: error.message || 'Failed to retrieve instructor workload report'
      }
    });
  }
};

/**
 * Get attendance summary report
 * GET /api/admin/reports/attendance-summary
 */
exports.getAttendanceSummary = async (req, res) => {
  try {
    const { date_from, date_to, semester, course_id, faculty_id } = req.query;

    // Build where clause for attendance
    const attendanceWhere = {};
    if (date_from || date_to) {
      attendanceWhere.date = {};
      if (date_from) attendanceWhere.date[Op.gte] = date_from;
      if (date_to) attendanceWhere.date[Op.lte] = date_to;
    }

    // Build where clause for schedule
    const scheduleWhere = {};
    if (semester) scheduleWhere.semester = semester;
    if (course_id) scheduleWhere.course_id = course_id;

    // Get all attendance records
    const attendanceRecords = await Attendance.findAll({
      where: attendanceWhere,
      attributes: ['status', 'date'],
      include: [
        {
          model: Schedule,
          as: 'schedule',
          where: scheduleWhere,
          attributes: ['semester', 'course_id'],
          include: [
            {
              model: Course,
              as: 'course',
              attributes: ['id', 'course_code', 'course_name']
            }
          ]
        }
      ]
    });

    // Calculate overall statistics
    const total = attendanceRecords.length;
    const present = attendanceRecords.filter(a => a.status === 'present').length;
    const late = attendanceRecords.filter(a => a.status === 'late').length;
    const absent = attendanceRecords.filter(a => a.status === 'absent').length;
    const excused = attendanceRecords.filter(a => a.status === 'excused').length;
    
    const overallRate = total > 0 
      ? parseFloat(((present + late) / total * 100).toFixed(2)) 
      : 0;

    // Group by date for trend analysis
    const byDate = {};
    attendanceRecords.forEach(record => {
      const {date} = record;
      if (!byDate[date]) {
        byDate[date] = { date, total: 0, present: 0, late: 0, absent: 0, excused: 0 };
      }
      byDate[date].total++;
      byDate[date][record.status]++;
    });

    const trendData = Object.values(byDate).map(day => ({
      ...day,
      attendance_rate: day.total > 0 
        ? parseFloat(((day.present + day.late) / day.total * 100).toFixed(2)) 
        : 0
    })).sort((a, b) => new Date(a.date) - new Date(b.date));

    // Group by course
    const byCourse = {};
    attendanceRecords.forEach(record => {
      const courseId = record.schedule?.course_id;
      if (!courseId) return;
      
      if (!byCourse[courseId]) {
        byCourse[courseId] = {
          course_id: courseId,
          course_code: record.schedule?.course?.course_code,
          course_name: record.schedule?.course?.course_name,
          total: 0,
          present: 0,
          late: 0,
          absent: 0,
          excused: 0
        };
      }
      byCourse[courseId].total++;
      byCourse[courseId][record.status]++;
    });

    const courseData = Object.values(byCourse).map(course => ({
      ...course,
      attendance_rate: course.total > 0 
        ? parseFloat(((course.present + course.late) / course.total * 100).toFixed(2)) 
        : 0
    }));

    logger.info(`Retrieved attendance summary: ${total} records`);

    return res.status(200).json({
      success: true,
      message: 'Attendance summary report retrieved successfully',
      data: {
        overall_statistics: {
          total_records: total,
          present,
          late,
          absent,
          excused,
          overall_attendance_rate: overallRate
        },
        trend_by_date: trendData,
        by_course: courseData,
        filters_applied: { date_from, date_to, semester, course_id, faculty_id }
      }
    });
  } catch (error) {
    logger.error('Get attendance summary error:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'GET_ATTENDANCE_SUMMARY_ERROR',
        message: error.message || 'Failed to retrieve attendance summary report'
      }
    });
  }
};

/**
 * Get enrollment trends report
 * GET /api/admin/reports/enrollment-trends
 */
exports.getEnrollmentTrends = async (req, res) => {
  try {
    const { year_from, year_to, major_id, faculty_id } = req.query;

    // Build where clause
    const where = { status: { [Op.in]: ['active', 'inactive', 'graduated'] } };
    
    if (major_id) where.major_id = major_id;
    
    if (year_from || year_to) {
      where.enrollment_year = {};
      if (year_from) where.enrollment_year[Op.gte] = parseInt(year_from);
      if (year_to) where.enrollment_year[Op.lte] = parseInt(year_to);
    }

    // Get students grouped by enrollment year
    const students = await Student.findAll({
      where,
      attributes: [
        'enrollment_year',
        'status',
        'major_id',
        [fn('COUNT', col('Student.id')), 'count']
      ],
      include: [
        {
          model: Major,
          as: 'major',
          attributes: ['id', 'major_name', 'faculty_id'],
          where: faculty_id ? { faculty_id } : {},
          include: [
            {
              model: Faculty,
              as: 'faculty',
              attributes: ['id', 'name']
            }
          ]
        }
      ],
      group: ['Student.enrollment_year', 'Student.status', 'Student.major_id', 'major.id', 'major.major_name', 'major.faculty_id', 'major->faculty.id', 'major->faculty.name'],
      order: [['enrollment_year', 'ASC']],
      raw: true
    });

    // Group data by year
    const byYear = {};
    students.forEach(record => {
      const year = record.enrollment_year;
      if (!byYear[year]) {
        byYear[year] = {
          year,
          total: 0,
          active: 0,
          inactive: 0,
          graduated: 0,
          suspended: 0,
          by_major: {}
        };
      }
      
      const count = parseInt(record.count);
      byYear[year].total += count;
      byYear[year][record.status] += count;
      
      const majorName = record['major.major_name'];
      if (majorName) {
        if (!byYear[year].by_major[majorName]) {
          byYear[year].by_major[majorName] = 0;
        }
        byYear[year].by_major[majorName] += count;
      }
    });

    const trendData = Object.values(byYear).sort((a, b) => a.year - b.year);

    logger.info(`Retrieved enrollment trends for ${trendData.length} years`);

    return res.status(200).json({
      success: true,
      message: 'Enrollment trends report retrieved successfully',
      data: {
        trends: trendData,
        filters_applied: { year_from, year_to, major_id, faculty_id }
      }
    });
  } catch (error) {
    logger.error('Get enrollment trends error:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'GET_ENROLLMENT_TRENDS_ERROR',
        message: error.message || 'Failed to retrieve enrollment trends report'
      }
    });
  }
};

/**
 * Get faculty statistics report
 * GET /api/admin/reports/faculty-statistics
 */
exports.getFacultyStatistics = async (req, res) => {
  try {
    const { faculty_id } = req.query;

    // Build where clause
    const where = { status: 'active' };
    if (faculty_id) where.id = faculty_id;

    // Get faculties with related data
    const faculties = await Faculty.findAll({
      where,
      attributes: ['id', 'name', 'code', 'description'],
      include: [
        {
          model: Major,
          as: 'majors',
          attributes: ['id', 'major_name'],
          include: [
            {
              model: Student,
              as: 'students',
              attributes: ['id', 'status'],
              where: { status: { [Op.in]: ['active', 'inactive'] } },
              required: false
            }
          ]
        },
        {
          model: Program,
          as: 'programs',
          attributes: ['id', 'program_name']
        }
      ]
    });

    // Calculate statistics for each faculty
    const statistics = faculties.map(faculty => {
      const majors = faculty.majors || [];
      const programs = faculty.programs || [];
      
      let totalStudents = 0;
      let activeStudents = 0;
      let inactiveStudents = 0;

      majors.forEach(major => {
        const students = major.students || [];
        totalStudents += students.length;
        activeStudents += students.filter(s => s.status === 'active').length;
        inactiveStudents += students.filter(s => s.status === 'inactive').length;
      });

      return {
        faculty_id: faculty.id,
        faculty_name: faculty.name,
        faculty_code: faculty.code,
        description: faculty.description,
        statistics: {
          total_majors: majors.length,
          total_programs: programs.length,
          total_students: totalStudents,
          active_students: activeStudents,
          inactive_students: inactiveStudents,
          average_students_per_major: majors.length > 0 
            ? parseFloat((totalStudents / majors.length).toFixed(2)) 
            : 0
        },
        majors: majors.map(m => ({
          major_id: m.id,
          major_name: m.major_name,
          student_count: m.students?.length || 0
        }))
      };
    });

    logger.info(`Retrieved statistics for ${statistics.length} faculties`);

    return res.status(200).json({
      success: true,
      message: 'Faculty statistics report retrieved successfully',
      data: {
        faculties: statistics,
        filters_applied: { faculty_id }
      }
    });
  } catch (error) {
    logger.error('Get faculty statistics error:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'GET_FACULTY_STATISTICS_ERROR',
        message: error.message || 'Failed to retrieve faculty statistics report'
      }
    });
  }
};

/**
 * Get grade distribution report
 * GET /api/admin/reports/grade-distribution
 */
exports.getGradeDistribution = async (req, res) => {
  try {
    const { course_id, semester, major_id } = req.query;

    // Mock data since we don't have grades table yet
    // This would be replaced with actual grade queries when grades table is implemented
    
    const mockDistribution = {
      overview: {
        total_students: 150,
        passed: 135,
        failed: 15,
        pass_rate: 90.0,
        average_grade: 7.8
      },
      distribution: [
        { grade_range: '9.0-10.0', label: 'Excellent', count: 25, percentage: 16.67 },
        { grade_range: '8.0-8.9', label: 'Very Good', count: 45, percentage: 30.00 },
        { grade_range: '7.0-7.9', label: 'Good', count: 40, percentage: 26.67 },
        { grade_range: '6.0-6.9', label: 'Fair', count: 25, percentage: 16.67 },
        { grade_range: '5.0-5.9', label: 'Pass', count: 10, percentage: 6.67 },
        { grade_range: '0.0-4.9', label: 'Fail', count: 15, percentage: 10.00 }
      ],
      by_course: [
        {
          course_code: 'CS101',
          course_name: 'Introduction to Programming',
          average_grade: 8.2,
          pass_rate: 92.5,
          total_students: 80
        },
        {
          course_code: 'MATH201',
          course_name: 'Calculus II',
          average_grade: 7.1,
          pass_rate: 85.0,
          total_students: 70
        }
      ]
    };

    logger.info('Grade distribution report retrieved (mock data)');

    return res.status(200).json({
      success: true,
      message: 'Grade distribution report retrieved successfully',
      data: {
        ...mockDistribution,
        note: 'This is mock data. Actual implementation requires grades table.',
        filters_applied: { course_id, semester, major_id }
      }
    });
  } catch (error) {
    logger.error('Get grade distribution error:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'GET_GRADE_DISTRIBUTION_ERROR',
        message: error.message || 'Failed to retrieve grade distribution report'
      }
    });
  }
};

/**
 * Get comprehensive admin overview
 * GET /api/admin/reports/overview
 */
exports.getOverview = async (req, res) => {
  try {
    const { semester } = req.query;

    // Get current semester attendance
    const attendanceWhere = {};
    if (semester) {
      attendanceWhere['$schedule.semester$'] = semester;
    }

    const totalAttendance = await Attendance.count({
      where: attendanceWhere,
      include: semester ? [
        {
          model: Schedule,
          as: 'schedule',
          attributes: []
        }
      ] : []
    });

    const presentCount = await Attendance.count({
      where: {
        ...attendanceWhere,
        status: { [Op.in]: ['present', 'late'] }
      },
      include: semester ? [
        {
          model: Schedule,
          as: 'schedule',
          attributes: []
        }
      ] : []
    });

    const attendanceRate = totalAttendance > 0 
      ? parseFloat(((presentCount / totalAttendance) * 100).toFixed(2)) 
      : 0;

    // Get quick stats
    const stats = {
      students: {
        total: await Student.count(),
        active: await Student.count({ where: { status: 'active' } }),
        inactive: await Student.count({ where: { status: 'inactive' } }),
        graduated: await Student.count({ where: { status: 'graduated' } })
      },
      instructors: {
        total: await Instructor.count(),
        active: await Instructor.count({ where: { status: 'active' } })
      },
      courses: {
        total: await Course.count(),
        active: await Course.count({ where: { status: 'active' } })
      },
      faculties: {
        total: await Faculty.count(),
        active: await Faculty.count({ where: { status: 'active' } })
      },
      attendance: {
        total_records: totalAttendance,
        attendance_rate: attendanceRate
      }
    };

    logger.info('Admin overview retrieved');

    return res.status(200).json({
      success: true,
      message: 'Admin overview retrieved successfully',
      data: {
        statistics: stats,
        filters_applied: { semester }
      }
    });
  } catch (error) {
    logger.error('Get overview error:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'GET_OVERVIEW_ERROR',
        message: error.message || 'Failed to retrieve admin overview'
      }
    });
  }
};
