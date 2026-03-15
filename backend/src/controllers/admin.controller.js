const { Op } = require('sequelize');
const { Student, News, User, Major } = require('../models');
const { sequelize } = require('../config/database');
const logger = require('../config/logger');

// Note: ChatSession and ChatMessage models not yet implemented
// These will be added when chat history feature is fully implemented

/**
 * Get overall dashboard statistics
 * GET /api/admin/dashboard
 * @access Private (Admin only)
 */
const getDashboard = async (req, res, next) => {
  try {
    // Tổng hợp các thống kê tổng quan
    const [
      totalStudents,
      totalNews,
      totalUsers,
      activeStudents,
      publishedNews
    ] = await Promise.all([
      Student.count(),
      News.count(),
      User.count(),
      Student.count({ where: { status: 'active' } }),
      News.count({ where: { status: 'published' } })
    ]);
    
    // Chat stats placeholder (models not yet implemented)
    const totalChatSessions = 0;
    const todaySessions = 0;

    // Recent activities (students mới nhất)
    const recentStudents = await Student.findAll({
      limit: 5,
      order: [['created_at', 'DESC']],
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['email', 'full_name']
        }
      ],
      attributes: ['id', 'student_code', 'status', 'major_id', 'created_at']
    });

    // Recent news
    const recentNews = await News.findAll({
      limit: 5,
      order: [['created_at', 'DESC']],
      include: [{
        model: User,
        as: 'author',
        attributes: ['full_name', 'email']
      }],
      attributes: ['id', 'title', 'slug', 'status', 'views', 'created_at']
    });

    logger.info(`Admin dashboard accessed by ${req.user.email}`);

    res.json({
      success: true,
      data: {
        overview: {
          total_students: totalStudents,
          active_students: activeStudents,
          total_news: totalNews,
          published_news: publishedNews,
          total_chat_sessions: totalChatSessions,
          today_sessions: todaySessions,
          total_users: totalUsers
        },
        recent_activities: {
          students: recentStudents,
          news: recentNews
        }
      },
      message: 'Dashboard data retrieved successfully'
    });
  } catch (error) {
    logger.error('Get dashboard error:', error);
    next(error);
  }
};

/**
 * Get detailed student statistics
 * GET /api/admin/stats/students
 * @access Private (Admin only)
 */
const getStudentStats = async (req, res, next) => {
  try {
    // Students by status
    const studentsByStatus = await Student.findAll({
      attributes: [
        'status',
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']
      ],
      group: ['status']
    });

    // Students by enrollment year
    const studentsByYear = await Student.findAll({
      attributes: [
        'enrollment_year',
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']
      ],
      group: ['enrollment_year'],
      order: [['enrollment_year', 'DESC']],
      limit: 10
    });

    // Students by major (using major_id directly since Major model not yet implemented)
    const studentsByMajor = await Student.findAll({
      attributes: [
        'major_id',
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']
      ],
      where: {
        major_id: { [Op.not]: null }
      },
      group: ['major_id'],
      order: [[require('sequelize').literal('count'), 'DESC']],
      limit: 10
    });

    // GPA distribution
    const gpaStats = await Student.findAll({
      attributes: [
        [require('sequelize').fn('AVG', require('sequelize').col('gpa')), 'avg_gpa'],
        [require('sequelize').fn('MIN', require('sequelize').col('gpa')), 'min_gpa'],
        [require('sequelize').fn('MAX', require('sequelize').col('gpa')), 'max_gpa'],
        [require('sequelize').fn('COUNT', require('sequelize').col('gpa')), 'students_with_gpa']
      ],
      where: {
        gpa: { [Op.not]: null }
      }
    });

    // Gender distribution
    const genderStats = await Student.findAll({
      attributes: [
        'gender',
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']
      ],
      where: {
        gender: { [Op.not]: null }
      },
      group: ['gender']
    });

    logger.info(`Student stats accessed by ${req.user.email}`);

    res.json({
      success: true,
      data: {
        by_status: studentsByStatus,
        by_year: studentsByYear,
        by_major: studentsByMajor,
        gpa_statistics: gpaStats[0] || null,
        by_gender: genderStats
      },
      message: 'Student statistics retrieved successfully'
    });
  } catch (error) {
    logger.error('Get student stats error:', error);
    next(error);
  }
};

/**
 * Get detailed news statistics
 * GET /api/admin/stats/news
 * @access Private (Admin only)
 */
const getNewsStats = async (req, res, next) => {
  try {
    // News by status
    const newsByStatus = await News.findAll({
      attributes: [
        'status',
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']
      ],
      group: ['status']
    });

    // News by category
    const newsByCategory = await News.findAll({
      attributes: [
        'category',
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']
      ],
      group: ['category']
    });

    // Most viewed news
    const mostViewed = await News.findAll({
      limit: 10,
      order: [['views', 'DESC']],
      include: [{
        model: User,
        as: 'author',
        attributes: ['full_name']
      }],
      attributes: ['id', 'title', 'slug', 'views', 'published_at']
    });

    // Views statistics
    const viewStats = await News.findAll({
      attributes: [
        [require('sequelize').fn('SUM', require('sequelize').col('views')), 'total_views'],
        [require('sequelize').fn('AVG', require('sequelize').col('views')), 'avg_views'],
        [require('sequelize').fn('MAX', require('sequelize').col('views')), 'max_views']
      ]
    });

    // News published per month (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const newsPerMonth = await News.findAll({
      attributes: [
        [require('sequelize').fn('DATE_FORMAT', require('sequelize').col('published_at'), '%Y-%m'), 'month'],
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']
      ],
      where: {
        published_at: {
          [Op.gte]: sixMonthsAgo
        },
        status: 'published'
      },
      group: [require('sequelize').fn('DATE_FORMAT', require('sequelize').col('published_at'), '%Y-%m')],
      order: [[require('sequelize').fn('DATE_FORMAT', require('sequelize').col('published_at'), '%Y-%m'), 'DESC']]
    });

    logger.info(`News stats accessed by ${req.user.email}`);

    res.json({
      success: true,
      data: {
        by_status: newsByStatus,
        by_category: newsByCategory,
        most_viewed: mostViewed,
        view_statistics: viewStats[0] || null,
        published_per_month: newsPerMonth
      },
      message: 'News statistics retrieved successfully'
    });
  } catch (error) {
    logger.error('Get news stats error:', error);
    next(error);
  }
};

/**
 * Get detailed chat usage statistics
 * GET /api/admin/stats/chat
 * @access Private (Admin only)
 * 
 * NOTE: Currently returns placeholder data as ChatSession and ChatMessage
 * models are not yet implemented. Will be updated when chat history feature
 * is fully integrated with database.
 */
const getChatStats = async (req, res, next) => {
  try {
    logger.info(`Chat stats accessed by ${req.user.email} (placeholder data)`);

    // Return placeholder data until chat models are implemented
    res.json({
      success: true,
      data: {
        overview: {
          total_sessions: 0,
          total_messages: 0,
          avg_messages_per_session: 0
        },
        sessions_today: 0,
        sessions_this_week: 0,
        sessions_this_month: 0,
        sessions_per_day: [],
        most_active_users: [],
        note: "Chat statistics will be available after chat history database implementation"
      },
      message: 'Chat statistics (placeholder) retrieved successfully'
    });
  } catch (error) {
    logger.error('Get chat stats error:', error);
    next(error);
  }
};

/**
 * Get dashboard statistics for frontend dashboard component
 * GET /api/admin/dashboard/stats
 * @access Private (Admin only)
 * 
 * Returns comprehensive statistics including:
 * - Total counts (students, majors, etc.)
 * - Status breakdown
 * - Students by major
 * - Students by enrollment year
 * - GPA distribution
 */
const getDashboardStats = async (req, res, next) => {
  try {
    logger.info(`Dashboard stats requested by ${req.user.email}`);

    // 1. Total statistics - Single query for efficiency
    const totalStats = await Student.findOne({
      attributes: [
        [sequelize.fn('COUNT', sequelize.col('id')), 'total_students'],
        [sequelize.fn('SUM', sequelize.literal("CASE WHEN status = 'active' THEN 1 ELSE 0 END")), 'active_students'],
        [sequelize.fn('SUM', sequelize.literal("CASE WHEN status = 'inactive' THEN 1 ELSE 0 END")), 'inactive_students'],
        [sequelize.fn('SUM', sequelize.literal("CASE WHEN status = 'graduated' THEN 1 ELSE 0 END")), 'graduated_students'],
        [sequelize.fn('SUM', sequelize.literal("CASE WHEN status = 'suspended' THEN 1 ELSE 0 END")), 'suspended_students'],
        [sequelize.fn('AVG', sequelize.col('gpa')), 'average_gpa']
      ],
      raw: true
    });

    // 2. Total majors count
    const totalMajors = await Major.count();

    // 3. Students by major - with major names
    const studentsByMajor = await Student.findAll({
      attributes: [
        'major_id',
        [sequelize.fn('COUNT', sequelize.col('Student.id')), 'count']
      ],
      include: [{
        model: Major,
        as: 'major',
        attributes: ['name', 'code']
      }],
      group: ['major_id', 'major.id', 'major.name', 'major.code'],
      order: [[sequelize.fn('COUNT', sequelize.col('Student.id')), 'DESC']],
      raw: true
    });

    // Transform studentsByMajor data
    const majorData = studentsByMajor.map(item => ({
      major_id: item.major_id,
      major_name: item['major.name'] || 'N/A',
      major_code: item['major.code'] || '',
      count: parseInt(item.count) || 0
    }));

    // 4. Students by enrollment year
    const studentsByYear = await Student.findAll({
      attributes: [
        'enrollment_year',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      where: {
        enrollment_year: {
          [Op.not]: null
        }
      },
      group: ['enrollment_year'],
      order: [['enrollment_year', 'ASC']],
      raw: true
    });

    // Transform year data
    const yearData = studentsByYear.map(item => ({
      year: item.enrollment_year,
      count: parseInt(item.count) || 0
    }));

    // 5. GPA distribution - 6 ranges
    const gpaDistribution = await Student.findAll({
      attributes: [
        [sequelize.literal(`
          CASE 
            WHEN gpa < 1.0 THEN '0-1'
            WHEN gpa < 2.0 THEN '1-2'
            WHEN gpa < 2.5 THEN '2-2.5'
            WHEN gpa < 3.0 THEN '2.5-3'
            WHEN gpa < 3.5 THEN '3-3.5'
            ELSE '3.5-4'
          END
        `), 'range'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      where: {
        gpa: {
          [Op.not]: null
        }
      },
      group: [sequelize.literal(`
        CASE 
          WHEN gpa < 1.0 THEN '0-1'
          WHEN gpa < 2.0 THEN '1-2'
          WHEN gpa < 2.5 THEN '2-2.5'
          WHEN gpa < 3.0 THEN '2.5-3'
          WHEN gpa < 3.5 THEN '3-3.5'
          ELSE '3.5-4'
        END
      `)],
      raw: true
    });

    // Transform GPA distribution to object
    const gpaData = {
      '0-1': 0,
      '1-2': 0,
      '2-2.5': 0,
      '2.5-3': 0,
      '3-3.5': 0,
      '3.5-4': 0
    };
    
    gpaDistribution.forEach(item => {
      gpaData[item.range] = parseInt(item.count) || 0;
    });

    // 6. Students by status (for pie chart)
    const statusData = {
      active: parseInt(totalStats.active_students) || 0,
      inactive: parseInt(totalStats.inactive_students) || 0,
      graduated: parseInt(totalStats.graduated_students) || 0,
      suspended: parseInt(totalStats.suspended_students) || 0
    };

    // Build response
    const response = {
      success: true,
      data: {
        // Overall statistics
        total_students: parseInt(totalStats.total_students) || 0,
        active_students: parseInt(totalStats.active_students) || 0,
        inactive_students: parseInt(totalStats.inactive_students) || 0,
        graduated_students: parseInt(totalStats.graduated_students) || 0,
        suspended_students: parseInt(totalStats.suspended_students) || 0,
        total_majors: totalMajors || 0,
        average_gpa: parseFloat(totalStats.average_gpa) || 0,
        
        // Students by major (for bar chart)
        students_by_major: majorData,
        
        // Students by status (for doughnut chart)
        students_by_status: statusData,
        
        // Students by enrollment year (for line chart)
        students_by_year: yearData,
        
        // GPA distribution (for bar chart)
        gpa_distribution: gpaData
      },
      message: 'Dashboard statistics retrieved successfully'
    };

    logger.info(`Dashboard stats retrieved: ${totalStats.total_students} students, ${totalMajors} majors`);

    res.json(response);
  } catch (error) {
    logger.error('Get dashboard stats error:', error);
    next(error);
  }
};

module.exports = {
  getDashboard,
  getDashboardStats,
  getStudentStats,
  getNewsStats,
  getChatStats
};
