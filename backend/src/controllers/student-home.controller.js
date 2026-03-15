const { Student, User } = require('../models');
const logger = require('../config/logger');

/**
 * Get today's schedule for student home dashboard
 * GET /api/student-home/schedule/today
 */
const getTodaySchedule = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Get student record
    const user = await User.findByPk(userId, {
      include: [
        {
          model: Student,
          as: 'student',
          required: true
        }
      ]
    });

    if (!user || !user.student) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'STUDENT_NOT_FOUND',
          message: 'Student record not found'
        }
      });
    }

    // Get current day of week
    const daysOfWeek = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const today = daysOfWeek[new Date().getDay()];

    // Mock today's schedule
    // TODO: Replace with actual database query from courses_schedules table
    const mockSchedules = {
      monday: [
        {
          id: 1,
          course_code: 'CNTT101',
          course_name: 'Lập trình căn bản',
          room: 'A201',
          building: 'Tòa nhà A',
          instructor: 'TS. Nguyễn Văn A',
          start_time: '07:30',
          end_time: '10:00',
          period: '1-3',
          credits: 3
        },
        {
          id: 2,
          course_code: 'TOAN201',
          course_name: 'Giải tích 2',
          room: 'B302',
          building: 'Tòa nhà B',
          instructor: 'PGS.TS. Trần Thị B',
          start_time: '13:00',
          end_time: '15:30',
          period: '6-8',
          credits: 3
        }
      ],
      tuesday: [
        {
          id: 3,
          course_code: 'ENG101',
          course_name: 'Tiếng Anh 1',
          room: 'C101',
          building: 'Tòa nhà C',
          instructor: 'ThS. Lê Văn C',
          start_time: '07:30',
          end_time: '10:00',
          period: '1-3',
          credits: 2
        }
      ],
      wednesday: [
        {
          id: 4,
          course_code: 'CNTT101',
          course_name: 'Lập trình căn bản (Thực hành)',
          room: 'LAB-A01',
          building: 'Tòa nhà A',
          instructor: 'TS. Nguyễn Văn A',
          start_time: '13:00',
          end_time: '16:00',
          period: '6-9',
          credits: 3
        }
      ],
      thursday: [],
      friday: [
        {
          id: 5,
          course_code: 'GDTC101',
          course_name: 'Giáo dục thể chất',
          room: 'SÂN VẬN ĐỘNG',
          building: 'Khu thể thao',
          instructor: 'ThS. Phạm Văn D',
          start_time: '15:15',
          end_time: '17:00',
          period: '9-10',
          credits: 1
        }
      ],
      saturday: [],
      sunday: []
    };

    const todaySchedule = mockSchedules[today] || [];

    logger.info(`Get today's schedule for student: ${user.student.student_code}, day: ${today}, classes: ${todaySchedule.length}`);

    res.json({
      success: true,
      data: {
        date: new Date().toISOString().split('T')[0],
        day_of_week: today,
        schedules: todaySchedule,
        total_classes: todaySchedule.length
      },
      message: todaySchedule.length > 0 ? 
        `Bạn có ${todaySchedule.length} lớp học hôm nay` : 
        'Hôm nay bạn không có lớp học'
    });
  } catch (error) {
    logger.error('Get today schedule error:', error);
    next(error);
  }
};

/**
 * Get attendance statistics for student home dashboard
 * GET /api/student-home/attendance/stats
 */
const getAttendanceStats = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const user = await User.findByPk(userId, {
      include: [
        {
          model: Student,
          as: 'student',
          required: true
        }
      ]
    });

    if (!user || !user.student) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'STUDENT_NOT_FOUND',
          message: 'Student record not found'
        }
      });
    }

    // Mock attendance stats
    // TODO: Replace with actual database query from attendance table
    const mockStats = {
      current_semester: {
        semester: 1,
        year: 2024,
        total_sessions: 30,
        attended: 24,
        absent: 4,
        late: 2,
        attendance_rate: 80.0,
        status: 'warning' // 'good' (>=90%), 'warning' (80-89%), 'danger' (<80%)
      },
      by_course: [
        {
          course_code: 'CNTT101',
          course_name: 'Lập trình căn bản',
          total_sessions: 10,
          attended: 9,
          absent: 1,
          late: 0,
          attendance_rate: 90.0,
          status: 'good'
        },
        {
          course_code: 'TOAN201',
          course_name: 'Giải tích 2',
          total_sessions: 10,
          attended: 7,
          absent: 2,
          late: 1,
          attendance_rate: 70.0,
          status: 'danger'
        },
        {
          course_code: 'ENG101',
          course_name: 'Tiếng Anh 1',
          total_sessions: 10,
          attended: 8,
          absent: 1,
          late: 1,
          attendance_rate: 80.0,
          status: 'warning'
        }
      ],
      alerts: [
        {
          course_code: 'TOAN201',
          course_name: 'Giải tích 2',
          message: 'Vắng 2/10 buổi (20%). Cần cải thiện để đủ điều kiện thi!',
          severity: 'danger'
        }
      ]
    };

    logger.info(`Get attendance stats for student: ${user.student.student_code}`);

    res.json({
      success: true,
      data: mockStats,
      message: mockStats.current_semester.attendance_rate >= 90 ? 
        'Điểm danh tốt!' : 
        mockStats.current_semester.attendance_rate >= 80 ?
          'Cần cải thiện điểm danh' :
          'Cảnh báo: Điểm danh dưới 80%'
    });
  } catch (error) {
    logger.error('Get attendance stats error:', error);
    next(error);
  }
};

/**
 * Get upcoming exams for student home dashboard
 * GET /api/student-home/exams/upcoming
 */
const getUpcomingExams = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { limit = 5 } = req.query; // Default 5 exams gần nhất

    const user = await User.findByPk(userId, {
      include: [
        {
          model: Student,
          as: 'student',
          required: true
        }
      ]
    });

    if (!user || !user.student) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'STUDENT_NOT_FOUND',
          message: 'Student record not found'
        }
      });
    }

    // Mock upcoming exams
    // TODO: Replace with actual database query from exams table
    const today = new Date();
    const mockExams = [
      {
        id: 1,
        course_code: 'CNTT101',
        course_name: 'Lập trình căn bản',
        exam_type: 'midterm', // 'midterm' or 'final'
        exam_date: new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 7 ngày sau
        exam_time: '07:30',
        duration_minutes: 90,
        room: 'A201',
        building: 'Tòa nhà A',
        note: 'Mang theo giấy tờ tùy thân và máy tính cá nhân',
        days_until: 7
      },
      {
        id: 2,
        course_code: 'TOAN201',
        course_name: 'Giải tích 2',
        exam_type: 'midterm',
        exam_date: new Date(today.getTime() + 12 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        exam_time: '13:00',
        duration_minutes: 120,
        room: 'B101',
        building: 'Tòa nhà B',
        note: 'Được sử dụng máy tính cầm tay',
        days_until: 12
      },
      {
        id: 3,
        course_code: 'ENG101',
        course_name: 'Tiếng Anh 1',
        exam_type: 'final',
        exam_date: new Date(today.getTime() + 20 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        exam_time: '09:00',
        duration_minutes: 60,
        room: 'C301',
        building: 'Tòa nhà C',
        note: 'Thi speaking và writing',
        days_until: 20
      }
    ];

    // Sort by date and limit
    const upcomingExams = mockExams
      .sort((a, b) => a.days_until - b.days_until)
      .slice(0, parseInt(limit));

    logger.info(`Get upcoming exams for student: ${user.student.student_code}, count: ${upcomingExams.length}`);

    res.json({
      success: true,
      data: {
        exams: upcomingExams,
        total: upcomingExams.length,
        nearest_exam: upcomingExams.length > 0 ? upcomingExams[0] : null
      },
      message: upcomingExams.length > 0 ? 
        `Bạn có ${upcomingExams.length} kỳ thi sắp tới` : 
        'Không có kỳ thi sắp tới'
    });
  } catch (error) {
    logger.error('Get upcoming exams error:', error);
    next(error);
  }
};

/**
 * Get tuition status for student home dashboard
 * GET /api/student-home/tuition/status
 */
const getTuitionStatus = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const user = await User.findByPk(userId, {
      include: [
        {
          model: Student,
          as: 'student',
          required: true
        }
      ]
    });

    if (!user || !user.student) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'STUDENT_NOT_FOUND',
          message: 'Student record not found'
        }
      });
    }

    // Mock tuition status
    // TODO: Replace with actual database query from tuition_payments table
    const mockTuition = {
      current_semester: {
        semester: 1,
        year: 2024,
        total_fee: 25000000, // 25 triệu VNĐ
        paid: 15000000,     // 15 triệu VNĐ
        debt: 10000000,     // 10 triệu VNĐ
        payment_deadline: '2024-11-30',
        days_until_deadline: 16,
        status: 'partial', // 'paid', 'partial', 'unpaid', 'overdue'
        payment_history: [
          {
            id: 1,
            amount: 10000000,
            payment_date: '2024-09-15',
            payment_method: 'Chuyển khoản',
            transaction_code: 'TXN20240915001'
          },
          {
            id: 2,
            amount: 5000000,
            payment_date: '2024-10-10',
            payment_method: 'Tiền mặt',
            transaction_code: 'TXN20241010002'
          }
        ]
      },
      total_debt: 10000000,
      upcoming_deadline: {
        semester: 1,
        year: 2024,
        amount: 10000000,
        deadline: '2024-11-30',
        days_remaining: 16
      },
      alerts: [
        {
          message: 'Cần đóng 10.000.000 VNĐ trước 30/11/2024',
          severity: 'warning',
          action_url: '/student/tuition/payment'
        }
      ]
    };

    logger.info(`Get tuition status for student: ${user.student.student_code}`);

    res.json({
      success: true,
      data: mockTuition,
      message: mockTuition.total_debt > 0 ? 
        `Còn nợ ${mockTuition.total_debt.toLocaleString('vi-VN')} VNĐ` : 
        'Đã hoàn thành học phí'
    });
  } catch (error) {
    logger.error('Get tuition status error:', error);
    next(error);
  }
};

module.exports = {
  getTodaySchedule,
  getAttendanceStats,
  getUpcomingExams,
  getTuitionStatus
};
