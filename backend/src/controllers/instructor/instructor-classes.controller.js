const {
  Schedule,
  Course,
  CourseSchedule,
  Enrollment,
  Student,
  User,
  Attendance,
  AttendanceRecord,
  Instructor,
  sequelize
} = require('../../models');
const { Op, Sequelize } = require('sequelize');

/**
 * GET /api/instructor/classes
 * Lấy danh sách các lớp mà instructor đang dạy
 */
const getInstructorClasses = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Lấy instructor_id từ instructors table
    const instructor = await Instructor.findOne({
      where: { user_id: userId },
      attributes: ['id']
    });
    
    if (!instructor) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thông tin giảng viên'
      });
    }
    
    const instructorId = instructor.id;
    const { semester, academic_year } = req.query;

    const whereClause = { instructor_id: instructorId };
    if (semester) whereClause.semester = semester;
    if (academic_year) whereClause.academic_year = academic_year;

    const classes = await Schedule.findAll({
      where: whereClause,
      attributes: ['id', 'course_id', 'semester', 'academic_year', 'room', 'day_of_week', 'start_time', 'end_time', 'max_students', 'enrolled_count', 'status'],
      order: [['semester', 'DESC'], ['created_at', 'DESC']]
    });

    // Lấy số lượng sinh viên cho mỗi lớp
    const classesWithStudentCount = await Promise.all(
      classes.map(async (classItem) => {
        // Lấy course info riêng
        const course = await Course.findByPk(classItem.course_id, {
          attributes: ['id', 'code', 'name', 'credits', 'description']
        });

        // Enrollments dùng course_id, không phải schedule_id
        const enrollmentWhere = { 
          course_id: classItem.course_id
        };
        
        // Chỉ thêm semester và academic_year nếu có giá trị
        if (classItem.semester) {
          enrollmentWhere.semester = classItem.semester;
        }
        if (classItem.academic_year) {
          enrollmentWhere.academic_year = classItem.academic_year;
        }
        
        const studentCount = await Enrollment.count({
          where: enrollmentWhere
        });

        // Tính tỷ lệ điểm danh trung bình
        // Attendance (old)
        const attendanceStats = await Attendance.findAll({
          where: { schedule_id: classItem.id },
          attributes: [
            [Sequelize.fn('COUNT', Sequelize.col('id')), 'total'],
            [Sequelize.fn('SUM', Sequelize.literal("CASE WHEN status = 'present' THEN 1 ELSE 0 END")), 'present']
          ],
          raw: true
        });

        let total = attendanceStats[0]?.total || 0;
        let present = attendanceStats[0]?.present || 0;

        // Fallback AttendanceRecord (new) nếu chưa có dữ liệu
        if (total === 0) {
          const recordWhere = {};
          recordWhere.course_id = classItem.course_id;
          recordWhere.schedule_id = classItem.id;
          if (Number.isInteger(classItem.semester)) recordWhere.semester = classItem.semester;
          if (Number.isInteger(classItem.academic_year)) recordWhere.year = classItem.academic_year;

          const recordStats = await AttendanceRecord.findAll({
            where: recordWhere,
            attributes: [
              [Sequelize.fn('COUNT', Sequelize.col('id')), 'total'],
              [Sequelize.fn('SUM', Sequelize.literal("CASE WHEN status = 'present' THEN 1 ELSE 0 END")), 'present']
            ],
            raw: true
          });

          total = recordStats[0]?.total || 0;
          present = recordStats[0]?.present || 0;
        }

        const attendanceRate = total > 0 ? ((present / total) * 100).toFixed(1) : 0;

        return {
          id: classItem.id,
          semester: classItem.semester,
          academic_year: classItem.academic_year,
          max_students: classItem.max_students,
          current_students: studentCount,
          course: {
            id: course?.id,
            course_code: course?.code,
            course_name: course?.name,
            credits: course?.credits,
            description: course?.description
          },
          schedule: {
            day_of_week: classItem.day_of_week,
            start_time: classItem.start_time,
            end_time: classItem.end_time,
            room: classItem.room
          },
          attendance_rate: parseFloat(attendanceRate),
          created_at: classItem.created_at
        };
      })
    );

    return res.json({
      success: true,
      data: classesWithStudentCount
    });

  } catch (error) {
    console.error('Error fetching instructor classes:', error);
    return res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách lớp học',
      error: error.message
    });
  }
};

/**
 * GET /api/instructor/classes/:classId/students
 * Lấy danh sách sinh viên trong một lớp
 */
const getClassStudents = async (req, res) => {
  try {
    const { classId } = req.params;
    const userId = req.user.id;
    
    console.log('[InstructorClasses] getClassStudents start', { classId, userId });

    console.log('[InstructorClasses] getClassStudents start', { classId, userId });

    // Lấy instructor_id từ instructors table
    const instructor = await Instructor.findOne({
      where: { user_id: userId },
      attributes: ['id']
    });
    
    if (!instructor) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thông tin giảng viên'
      });
    }
    
    const instructorId = instructor.id;

    // Kiểm tra instructor có phải là GV của lớp này không
    console.log('[InstructorClasses] Finding schedule:', { classId, instructorId });
    const schedule = await Schedule.findOne({
      where: {
        id: classId,
        instructor_id: instructorId
      },
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'code', 'name', 'credits']
        }
      ]
    });
    console.log('[InstructorClasses] Schedule found:', schedule ? { id: schedule.id, course: schedule.course?.code } : null);

    if (!schedule) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền truy cập lớp học này'
      });
    }

    // Lấy danh sách sinh viên
    const courseIds = [schedule.course_id];
    if (schedule.id && schedule.id !== schedule.course_id) {
      courseIds.push(schedule.id);
    }

    const enrollmentWhere = { course_id: { [Op.in]: courseIds } };
    if (schedule.semester) enrollmentWhere.semester = schedule.semester;
    if (schedule.academic_year) enrollmentWhere.academic_year = schedule.academic_year;

    console.log('[InstructorClasses] enrollmentWhere', enrollmentWhere);

    let enrollments = [];
    try {
      enrollments = await Enrollment.findAll({
        where: enrollmentWhere,
        include: [
          {
            model: Student,
            as: 'student',
            attributes: ['id', 'student_code', 'user_id', 'phone'],
            include: [
              {
                model: User,
                as: 'user',
                attributes: ['id', 'email', 'full_name']
              }
            ]
          }
        ],
        order: [['student', { model: User, as: 'user' }, 'full_name', 'ASC']]
      });
      console.log('[InstructorClasses] Found enrollments:', enrollments.length);
    } catch (enrollmentError) {
      console.error('[InstructorClasses] Enrollment query error:', {
        message: enrollmentError.message,
        stack: enrollmentError.stack
      });
    }

    if (!enrollments.length && (schedule.semester || schedule.academic_year)) {
      console.warn('[InstructorClasses] No enrollments with semester/year, retry course only', {
        course_id: schedule.course_id,
        semester: schedule.semester,
        academic_year: schedule.academic_year
      });

      try {
        enrollments = await Enrollment.findAll({
          where: { course_id: schedule.course_id },
          include: [
            {
              model: Student,
              as: 'student',
              attributes: ['id', 'student_code', 'user_id', 'phone'],
              include: [
                {
                  model: User,
                  as: 'user',
                  attributes: ['id', 'email', 'full_name']
                }
              ]
            }
          ],
          order: [['student', { model: User, as: 'user' }, 'full_name', 'ASC']]
        });
        console.log('[InstructorClasses] Fallback query found:', enrollments.length);
      } catch (fallbackError) {
        console.error('[InstructorClasses] Fallback query error:', {
          message: fallbackError.message,
          stack: fallbackError.stack
        });
      }
    }

    // Fallback 2: course_schedules nếu vẫn không có
    if (!enrollments.length) {
      const csWhere = { course_id: { [Op.in]: courseIds } };
      if (schedule.semester) csWhere.semester = schedule.semester;
      if (schedule.academic_year && Number.isInteger(Number(schedule.academic_year))) {
        csWhere.year = Number(schedule.academic_year);
      }

      console.warn('[InstructorClasses] No enrollments; try course_schedules', csWhere);

      const courseSchedules = await CourseSchedule.findAll({
        where: csWhere,
        attributes: ['student_id'],
        raw: true
      });

      const csStudentIds = [...new Set(courseSchedules.map((c) => c.student_id))];

      if (csStudentIds.length) {
        const students = await Student.findAll({
          where: { id: csStudentIds },
          attributes: ['id', 'student_code', 'user_id', 'phone'],
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['id', 'email', 'full_name']
            }
          ],
          order: [[{ model: User, as: 'user' }, 'full_name', 'ASC']]
        });

        enrollments = students.map((student) => ({
          student: student,
          id: null,
          enrollment_date: null
        }));

        console.log('[InstructorClasses] Added students from course_schedules', {
          count: enrollments.length
        });
      }
    }

    console.log('[InstructorClasses] Enrollment snapshot', {
      schedule_id: classId,
      course_id: schedule.course_id,
      semester: schedule.semester,
      academic_year: schedule.academic_year,
      enrollments_count: enrollments.length,
      student_codes: enrollments.map((e) => e.student?.student_code),
      enrollment_courses: enrollments.map((e) => ({
        course_id: e.course_id,
        semester: e.semester,
        academic_year: e.academic_year
      }))
    });

    // Tính tỷ lệ điểm danh cho từng sinh viên
    console.log('[InstructorClasses] Processing attendance for', enrollments.length, 'students');
    const studentsWithAttendance = await Promise.all(
      enrollments.map(async (enrollment, index) => {
        try {
          if (!enrollment.student) {
            console.error('[InstructorClasses] Enrollment missing student:', { index, enrollment_id: enrollment.id });
            return null;
          }
          if (!enrollment.student.user) {
            console.error('[InstructorClasses] Student missing user:', { index, student_id: enrollment.student.id });
            return null;
          }
          const studentId = enrollment.student.id;

        const attendanceStats = await Attendance.findAll({
          where: {
            schedule_id: classId,
            student_id: studentId
          },
          attributes: [
            [Sequelize.fn('COUNT', Sequelize.col('id')), 'total'],
            [Sequelize.fn('SUM', Sequelize.literal("CASE WHEN status = 'present' THEN 1 ELSE 0 END")), 'present'],
            [Sequelize.fn('SUM', Sequelize.literal("CASE WHEN status = 'absent' THEN 1 ELSE 0 END")), 'absent'],
            [Sequelize.fn('SUM', Sequelize.literal("CASE WHEN status = 'late' THEN 1 ELSE 0 END")), 'late'],
            [Sequelize.fn('SUM', Sequelize.literal("CASE WHEN status = 'excused' THEN 1 ELSE 0 END")), 'excused']
          ],
          raw: true
        });

        let total = attendanceStats[0]?.total || 0;
        let present = attendanceStats[0]?.present || 0;
        let absent = attendanceStats[0]?.absent || 0;
        let late = attendanceStats[0]?.late || 0;
        let excused = attendanceStats[0]?.excused || 0;

        // Fallback: nếu chưa có dữ liệu ở bảng Attendance (old), thử bảng AttendanceRecord (new) theo schedule_id trước, rồi course_id
        if (total === 0) {
          const recordWhere = {
            student_id: studentId
          };

          // Ưu tiên schedule_id nếu có
          if (classId) {
            recordWhere.schedule_id = classId;
          }

          // Bổ sung course_id để thu hẹp (tránh cộng dồn môn khác)
          if (schedule?.course_id) {
            recordWhere.course_id = schedule.course_id;
          }

          // Thêm semester/year nếu là số nguyên để khớp học kỳ-năm
          if (Number.isInteger(schedule?.semester)) {
            recordWhere.semester = schedule.semester;
          }
          if (Number.isInteger(schedule?.academic_year)) {
            recordWhere.year = schedule.academic_year;
          }

          const recordStats = await AttendanceRecord.findAll({
            where: recordWhere,
            attributes: [
              [Sequelize.fn('COUNT', Sequelize.col('id')), 'total'],
              [Sequelize.fn('SUM', Sequelize.literal("CASE WHEN status = 'present' THEN 1 ELSE 0 END")), 'present'],
              [Sequelize.fn('SUM', Sequelize.literal("CASE WHEN status = 'absent' THEN 1 ELSE 0 END")), 'absent'],
              [Sequelize.fn('SUM', Sequelize.literal("CASE WHEN status = 'late' THEN 1 ELSE 0 END")), 'late'],
              [Sequelize.fn('SUM', Sequelize.literal("CASE WHEN status = 'excused' THEN 1 ELSE 0 END")), 'excused']
            ],
            raw: true
          });

          total = recordStats[0]?.total || 0;
          present = recordStats[0]?.present || 0;
          absent = recordStats[0]?.absent || 0;
          late = recordStats[0]?.late || 0;
          excused = recordStats[0]?.excused || 0;
        }

        return {
          enrollment_id: enrollment.id,
          student_id: studentId,
          student_code: enrollment.student.student_code,
          full_name: enrollment.student.user.full_name,
          email: enrollment.student.user.email,
          phone: enrollment.student.phone,
          enrolled_at: enrollment.enrollment_date,
          attendance_summary: {
            total_sessions: total,
            present: present,
            absent: absent,
            late: late,
            excused: excused,
            attendance_rate: total > 0 ? ((present / total) * 100).toFixed(1) : 0
          }
        };
        } catch (studentError) {
          console.error('[InstructorClasses] Error processing student:', {
            index,
            enrollment_id: enrollment?.id,
            message: studentError.message
          });
          return null;
        }
      })
    );

    // Filter out null results
    const validStudents = studentsWithAttendance.filter(s => s !== null);
    console.log('[InstructorClasses] Valid students after processing:', validStudents.length);

    return res.json({
      success: true,
      data: {
        class_info: {
          id: schedule.id,
          semester: schedule.semester,
          academic_year: schedule.academic_year,
          max_students: schedule.max_students
        },
        course: {
          id: schedule.course.id,
          code: schedule.course.code,
          name: schedule.course.name,
          credits: schedule.course.credits
        },
        students: validStudents
      }
    });

  } catch (error) {
    console.error('Error fetching class students:', {
      message: error.message,
      stack: error.stack,
      classId: req.params?.classId,
      userId: req.user?.id
    });
    return res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách sinh viên',
      error: error.message
    });
  }
};

/**
 * GET /api/instructor/classes/:classId
 * Lấy thông tin chi tiết một lớp học
 */
const getClassDetail = async (req, res) => {
  try {
    const { classId } = req.params;
    const userId = req.user.id;
    
    // Lấy instructor_id từ instructors table
    const instructor = await Instructor.findOne({
      where: { user_id: userId },
      attributes: ['id']
    });
    
    if (!instructor) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thông tin giảng viên'
      });
    }
    
    const instructorId = instructor.id;

    const schedule = await Schedule.findOne({
      where: {
        id: classId,
        instructor_id: instructorId
      },
      include: [
        {
          model: Course,
          attributes: ['id', 'course_code', 'course_name', 'credits', 'description']
        },
        {
          model: CourseSchedule,
          attributes: ['day_of_week', 'start_time', 'end_time', 'room']
        }
      ]
    });

    if (!schedule) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy lớp học hoặc bạn không có quyền truy cập'
      });
    }

    const studentCount = await Enrollment.count({
      where: { schedule_id: classId }
    });

    return res.json({
      success: true,
      data: {
        ...schedule.toJSON(),
        current_students: studentCount
      }
    });

  } catch (error) {
    console.error('Error fetching class detail:', error);
    return res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy thông tin lớp học',
      error: error.message
    });
  }
};

module.exports = {
  getInstructorClasses,
  getClassStudents,
  getClassDetail
};
