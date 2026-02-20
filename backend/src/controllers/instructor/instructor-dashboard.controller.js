const { Schedule, CourseSchedule, Course, Student, Enrollment, Attendance, Instructor, sequelize } = require('../../models');
const { Op, Sequelize } = require('sequelize');

/**
 * GET /api/instructor/dashboard
 * Lấy thông tin tổng quan cho instructor dashboard
 */
const getDashboardStats = async (req, res) => {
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
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // 1. Đếm số lớp đang dạy (lấy từ schedules của instructor)
    const totalClasses = await Schedule.count({
      where: { instructor_id: instructorId }
    });

    // 2. Đếm tổng số sinh viên trong các lớp đang dạy
    // Lấy danh sách schedules của instructor
    const instructorSchedules = await Schedule.findAll({
      where: { instructor_id: instructorId },
      attributes: ['id', 'course_id'],
      raw: true
    });

    let totalStudents = 0;
    if (instructorSchedules.length > 0) {
      const courseIds = [...new Set(instructorSchedules.map(s => s.course_id))];
      
      // Đếm tổng số sinh viên đang học các môn này (từ course_schedules)
      totalStudents = await CourseSchedule.count({
        where: {
          course_id: { [Op.in]: courseIds },
          status: 'active'
        },
        distinct: true,
        col: 'student_id'
      });
    }

    // 3. Lịch giảng hôm nay
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const todayDayName = dayNames[today.getDay()];
    
    const todaySchedules = await Schedule.findAll({
      where: { 
        instructor_id: instructorId,
        day_of_week: todayDayName
      },
      attributes: ['id', 'course_id', 'day_of_week', 'start_time', 'end_time', 'room'],
      order: [['start_time', 'ASC']]
    });

    // Lấy course info cho each schedule
    const todaySchedule = await Promise.all(
      todaySchedules.map(async (schedule) => {
        const course = await Course.findByPk(schedule.course_id, {
          attributes: ['code', 'name', 'credits']
        });
        return {
          id: schedule.id,
          day_of_week: schedule.day_of_week,
          start_time: schedule.start_time,
          end_time: schedule.end_time,
          room: schedule.room,
          course_code: course?.code,
          course_name: course?.name,
          credits: course?.credits
        };
      })
    );

    // 4. Thống kê điểm danh gần đây (7 ngày qua)
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    // Lấy schedule IDs cho attendance queries
    const validScheduleIds = instructorSchedules.map(s => s.id);

    const recentAttendance = validScheduleIds.length > 0 ? await Attendance.findAll({
      where: {
        schedule_id: { [Op.in]: validScheduleIds },
        date: {
          [Op.between]: [sevenDaysAgo, today]
        }
      },
      attributes: [
        'date',
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'total'],
        [Sequelize.fn('SUM', Sequelize.literal("CASE WHEN status = 'present' THEN 1 ELSE 0 END")), 'present'],
        [Sequelize.fn('SUM', Sequelize.literal("CASE WHEN status = 'absent' THEN 1 ELSE 0 END")), 'absent']
      ],
      group: ['date'],
      order: [['date', 'DESC']],
      raw: true
    }) : [];

    // 5. Lớp có tỷ lệ vắng cao (cảnh báo)
    const attendanceByClass = validScheduleIds.length > 0 ? await Attendance.findAll({
      where: {
        schedule_id: { [Op.in]: validScheduleIds },
        date: {
          [Op.gte]: sevenDaysAgo
        }
      },
      attributes: [
        'schedule_id',
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'total'],
        [Sequelize.fn('SUM', Sequelize.literal("CASE WHEN status = 'absent' THEN 1 ELSE 0 END")), 'absent_count']
      ],
      group: ['schedule_id'],
      raw: true
    }) : [];

    const classesWithHighAbsence = attendanceByClass
      .filter(item => {
        const absentRate = (item.absent_count / item.total) * 100;
        return absentRate > 30; // Cảnh báo nếu >30% vắng
      })
      .map(async item => {
        const schedule = await Schedule.findByPk(item.schedule_id, {
          attributes: ['id', 'course_id']
        });
        const course = await Course.findByPk(schedule?.course_id, {
          attributes: ['code', 'name']
        });
        return {
          schedule_id: item.schedule_id,
          course_name: course?.name,
          course_code: course?.code,
          absent_rate: ((item.absent_count / item.total) * 100).toFixed(1)
        };
      });

    const warnings = await Promise.all(classesWithHighAbsence);

    return res.json({
      success: true,
      data: {
        stats: {
          total_classes: totalClasses,
          total_students: totalStudents,
          classes_today: todaySchedule.length
        },
        today_schedule: todaySchedule,
        recent_attendance: recentAttendance,
        warnings: warnings.filter(w => w.course_name) // Chỉ lấy warnings hợp lệ
      }
    });

  } catch (error) {
    console.error('Error fetching instructor dashboard:', error);
    return res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy thông tin dashboard',
      error: error.message
    });
  }
};

module.exports = {
  getDashboardStats
};
