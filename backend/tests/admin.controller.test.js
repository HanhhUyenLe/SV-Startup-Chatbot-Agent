const {
  getDashboard,
  getStudentStats,
  getNewsStats,
  getChatStats
} = require('../src/controllers/admin.controller');
const { Student, News, User } = require('../src/models');

// Mock models
jest.mock('../src/models', () => ({
  Student: {
    count: jest.fn(),
    findAll: jest.fn()
  },
  News: {
    count: jest.fn(),
    findAll: jest.fn()
  },
  User: {
    count: jest.fn()
  }
}));

// Mock logger
jest.mock('../src/config/logger', () => ({
  info: jest.fn(),
  error: jest.fn(),
  warn: jest.fn()
}));

// Mock Sequelize functions
jest.mock('sequelize', () => {
  const actualSequelize = jest.requireActual('sequelize');
  return {
    ...actualSequelize,
    fn: jest.fn((func, col) => `${func}(${col})`),
    col: jest.fn((colName) => colName),
    literal: jest.fn((sql) => sql)
  };
});

describe('Admin Controller', () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      query: {},
      user: { id: 1, role: 'admin' }
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };

    next = jest.fn();

    jest.clearAllMocks();
  });

  describe('getDashboard', () => {
    it('should get dashboard overview statistics', async () => {
      Student.count.mockResolvedValueOnce(150)  // total students
        .mockResolvedValueOnce(120);  // active students
      
      News.count.mockResolvedValueOnce(50)  // total news
        .mockResolvedValueOnce(30);  // published news
      
      User.count.mockResolvedValue(200);  // total users
      
      Student.findAll.mockResolvedValue([
        { id: 1, student_code: 'NTT001', user: { full_name: 'Student 1' } }
      ]);
      
      News.findAll.mockResolvedValue([
        { id: 1, title: 'News 1', author: { full_name: 'Admin' } }
      ]);

      await getDashboard(req, res, next);

      expect(Student.count).toHaveBeenCalled();
      expect(News.count).toHaveBeenCalled();
      expect(User.count).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: expect.objectContaining({
          overview: expect.objectContaining({
            total_students: 150,
            active_students: 120,
            total_news: 50,
            published_news: 30,
            total_users: 200,
            total_chat_sessions: 0,
            today_sessions: 0
          }),
          recent_activities: expect.objectContaining({
            students: expect.any(Array),
            news: expect.any(Array)
          })
        }),
        message: 'Dashboard data retrieved successfully'
      });
    });

    it('should handle database errors', async () => {
      Student.count.mockRejectedValue(new Error('Database error'));

      await getDashboard(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe('getStudentStats', () => {
    it('should get student statistics by status', async () => {
      // Mock findAll for all aggregations
      Student.findAll
        .mockResolvedValueOnce([  // by_status
          { status: 'active', count: 100 },
          { status: 'inactive', count: 20 }
        ])
        .mockResolvedValueOnce([  // by_year
          { enrollment_year: 2024, count: 50 },
          { enrollment_year: 2023, count: 30 }
        ])
        .mockResolvedValueOnce([  // by_major
          { major_id: 1, count: 40 }
        ])
        .mockResolvedValueOnce([  // gpa_statistics
          { avg_gpa: 3.5, min_gpa: 2.0, max_gpa: 4.0, students_with_gpa: 100 }
        ])
        .mockResolvedValueOnce([  // by_gender
          { gender: 'male', count: 60 },
          { gender: 'female', count: 40 }
        ]);

      await getStudentStats(req, res, next);

      expect(Student.findAll).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: expect.objectContaining({
          by_status: expect.any(Array),
          by_year: expect.any(Array),
          by_major: expect.any(Array),
          gpa_statistics: expect.anything(),
          by_gender: expect.any(Array)
        }),
        message: 'Student statistics retrieved successfully'
      });
    });

    it('should get student statistics by enrollment year', async () => {
      Student.findAll
        .mockResolvedValueOnce([])  // by_status
        .mockResolvedValueOnce([  // by_year
          { enrollment_year: 2024, count: 50 },
          { enrollment_year: 2023, count: 30 }
        ])
        .mockResolvedValueOnce([])  // by_major
        .mockResolvedValueOnce([])  // gpa
        .mockResolvedValueOnce([]); // by_gender

      await getStudentStats(req, res, next);

      expect(Student.findAll).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          data: expect.objectContaining({
            by_year: expect.any(Array)
          })
        })
      );
    });

    it('should handle database errors', async () => {
      Student.findAll.mockRejectedValue(new Error('Database error'));

      await getStudentStats(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe('getNewsStats', () => {
    it('should get news statistics by status', async () => {
      // Mock findAll for all aggregations
      News.findAll
        .mockResolvedValueOnce([  // by_status
          { status: 'published', count: 30 },
          { status: 'draft', count: 15 }
        ])
        .mockResolvedValueOnce([  // by_category
          { category: 'announcement', count: 20 },
          { category: 'event', count: 15 }
        ])
        .mockResolvedValueOnce([  // most_viewed
          { id: 1, title: 'Popular News', views: 1000 }
        ])
        .mockResolvedValueOnce([  // view_statistics
          { avg_views: 150, min_views: 10, max_views: 1000, total_views: 5000 }
        ])
        .mockResolvedValueOnce([  // published_per_month
          { month: '2024-10', count: 10 }
        ]);

      await getNewsStats(req, res, next);

      expect(News.findAll).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: expect.objectContaining({
          by_status: expect.any(Array),
          by_category: expect.any(Array),
          most_viewed: expect.any(Array),
          view_statistics: expect.anything(),
          published_per_month: expect.any(Array)
        }),
        message: 'News statistics retrieved successfully'
      });
    });

    it('should get news statistics by category', async () => {
      News.findAll
        .mockResolvedValueOnce([])  // by_status
        .mockResolvedValueOnce([  // by_category
          { category: 'announcement', count: 20 },
          { category: 'event', count: 15 }
        ])
        .mockResolvedValueOnce([])  // most_viewed
        .mockResolvedValueOnce([])  // view_statistics
        .mockResolvedValueOnce([]); // by_month

      await getNewsStats(req, res, next);

      expect(News.findAll).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          data: expect.objectContaining({
            by_category: expect.any(Array)
          })
        })
      );
    });

    it('should handle database errors', async () => {
      News.findAll.mockRejectedValue(new Error('Database error'));

      await getNewsStats(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe('getChatStats', () => {
    it('should return placeholder chat statistics', async () => {
      await getChatStats(req, res, next);

      expect(res.json).toHaveBeenCalledWith({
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
          note: 'Chat statistics will be available after chat history database implementation'
        },
        message: 'Chat statistics (placeholder) retrieved successfully'
      });
    });

    it('should not throw errors', async () => {
      await getChatStats(req, res, next);

      expect(next).not.toHaveBeenCalled();
      expect(res.json).toHaveBeenCalled();
    });
  });
});
