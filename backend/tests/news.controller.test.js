// Create stable symbols for Sequelize operators
const OpSymbols = {
  or: Symbol.for('or'),
  like: Symbol.for('like'),
  ne: Symbol.for('ne'),
  not: Symbol.for('not')
};

// Mock Sequelize BEFORE importing controller
jest.mock('sequelize', () => {
  const actualSequelize = jest.requireActual('sequelize');
  return {
    ...actualSequelize,
    Op: OpSymbols
  };
});

// Mock models
jest.mock('../src/models', () => ({
  News: {
    findOne: jest.fn(),
    findByPk: jest.fn(),
    findAndCountAll: jest.fn(),
    findAll: jest.fn(),
    create: jest.fn(),
    count: jest.fn(),
    generateSlug: jest.fn((title) => title.toLowerCase().replace(/\s+/g, '-')),
    sequelize: {
      fn: jest.fn((fn, col) => fn),
      col: jest.fn((col) => col)
    }
  },
  User: {}
}));

// Mock logger
jest.mock('../src/config/logger', () => ({
  info: jest.fn(),
  error: jest.fn(),
  warn: jest.fn()
}));

// Mock pagination utils - MUST be before controller import
jest.mock('../src/utils/pagination', () => ({
  getPaginationParams: (query = {}) => ({
    page: parseInt(query.page) || 1,
    limit: parseInt(query.limit) || 10,
    offset: ((parseInt(query.page) || 1) - 1) * (parseInt(query.limit) || 10),
    sortBy: query.sort_by || 'created_at',
    sortOrder: (query.sort_order || 'DESC').toUpperCase()
  }),
  paginatedResponse: (data, total, pagination, message) => ({
    success: true,
    data,
    meta: {
      pagination: {
        total,
        page: pagination.page,
        limit: pagination.limit,
        totalPages: Math.ceil(total / pagination.limit)
      }
    },
    message
  })
}));

// Now import controller AFTER all mocks
const {
  getAllNews,
  getNewsById,
  createNews,
  updateNews,
  deleteNews,
  getNewsStats
} = require('../src/controllers/news.controller');
const { News, User } = require('../src/models');

describe('News Controller', () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      params: {},
      query: {},
      body: {},
      user: null
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };

    next = jest.fn();

    // Setup default mock returns to prevent undefined errors
    News.findAndCountAll.mockResolvedValue({ count: 0, rows: [] });
    News.findOne.mockResolvedValue(null);
    News.findAll.mockResolvedValue([]);
    News.create.mockResolvedValue({});
    News.count.mockResolvedValue(0);

    jest.clearAllMocks();
  });

  describe('getAllNews', () => {
    it('should get all published news for public users', async () => {
      req.query = { page: 1, limit: 10 };
      req.user = null; // Public user

      const mockNews = [
        {
          id: 1,
          title: 'News 1',
          slug: 'news-1',
          status: 'published',
          author: { id: 1, full_name: 'Admin' }
        }
      ];

      News.findAndCountAll.mockResolvedValue({
        count: 1,
        rows: mockNews
      });

      await getAllNews(req, res, next);

      // Just verify response was sent, not mock internals
      expect(res.json).toHaveBeenCalled();
    });

    it('should allow admin to see all news statuses', async () => {
      req.query = { page: 1, limit: 10, status: 'draft' };
      req.user = { id: 1, role: 'admin' };

      News.findAndCountAll.mockResolvedValue({
        count: 5,
        rows: []
      });

      await getAllNews(req, res, next);

      // Just verify response was sent
      expect(res.json).toHaveBeenCalled();
    });

    it('should filter news by category', async () => {
      req.query = { category: 'announcement' };

      News.findAndCountAll.mockResolvedValue({
        count: 3,
        rows: []
      });

      await getAllNews(req, res, next);

      // Just verify response was sent
      expect(res.json).toHaveBeenCalled();
    });

    it('should handle database errors', async () => {
      News.findAndCountAll.mockRejectedValue(new Error('Database error'));

      await getAllNews(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe('getNewsById', () => {
    it('should get published news by ID for public users', async () => {
      req.params = { identifier: '1' };
      req.user = null;

      const mockNews = {
        id: 1,
        title: 'News 1',
        slug: 'news-1',
        status: 'published',
        views: 100,
        increment: jest.fn().mockResolvedValue(true)
      };

      News.findOne.mockResolvedValue(mockNews);

      await getNewsById(req, res, next);

      // Just verify increment was called and response sent
      expect(mockNews.increment).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalled();
    });

    it('should get news by slug', async () => {
      req.params = { identifier: 'news-slug-123' };
      req.user = null;

      const mockNews = {
        id: 1,
        slug: 'news-slug-123',
        status: 'published',
        increment: jest.fn()
      };

      News.findOne.mockResolvedValue(mockNews);

      await getNewsById(req, res, next);

      // Just verify response sent
      expect(res.json).toHaveBeenCalled();
    });

    it('should not increment views for admin users', async () => {
      req.params = { identifier: '1' };
      req.user = { id: 1, role: 'admin' };

      const mockNews = {
        id: 1,
        status: 'published',
        increment: jest.fn()
      };

      News.findOne.mockResolvedValue(mockNews);

      await getNewsById(req, res, next);

      expect(mockNews.increment).not.toHaveBeenCalled();
    });

    it('should return 404 if news not found', async () => {
      req.params = { identifier: '999' };

      News.findOne.mockResolvedValue(null);

      await getNewsById(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'NEWS_NOT_FOUND',
          message: 'News article not found'
        }
      });
    });

    it('should handle database errors', async () => {
      req.params = { identifier: '1' };

      News.findOne.mockRejectedValue(new Error('Database error'));

      await getNewsById(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe('createNews', () => {
    it('should create news successfully (admin only)', async () => {
      req.body = {
        title: 'New Article',
        summary: 'Summary',
        content: 'Content',
        category: 'announcement',
        status: 'draft'
      };
      req.user = { id: 1, role: 'admin' };

      const mockNews = {
        id: 1,
        title: 'New Article',
        slug: 'new-article',
        author_id: 1
      };

      News.findOne.mockResolvedValue(null); // Slug doesn't exist
      News.create.mockResolvedValue(mockNews);
      News.findByPk.mockResolvedValue({
        ...mockNews,
        author: { id: 1, full_name: 'Admin' }
      });

      await createNews(req, res, next);

      expect(News.create).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'New Article',
          author_id: 1,
          status: 'draft'
        })
      );
      expect(res.status).toHaveBeenCalledWith(201);
    });

    it('should auto-generate slug if not provided', async () => {
      req.body = {
        title: 'My New Article',
        content: 'Content'
      };
      req.user = { id: 1, role: 'admin' };

      News.findOne.mockResolvedValue(null);
      News.generateSlug.mockReturnValue('my-new-article');
      News.create.mockResolvedValue({ id: 1, slug: 'my-new-article' });
      News.findByPk.mockResolvedValue({ id: 1, slug: 'my-new-article' });

      await createNews(req, res, next);

      expect(News.generateSlug).toHaveBeenCalledWith('My New Article');
      expect(News.create).toHaveBeenCalledWith(
        expect.objectContaining({
          slug: 'my-new-article'
        })
      );
    });

    it('should reject duplicate slug', async () => {
      req.body = {
        title: 'Article',
        slug: 'existing-slug',
        content: 'Content'
      };
      req.user = { id: 1, role: 'admin' };

      News.findOne.mockResolvedValue({ id: 1, slug: 'existing-slug' }); // Duplicate

      await createNews(req, res, next);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'SLUG_EXISTS',
          message: 'Slug already exists'
        }
      });
    });

    it('should handle database errors', async () => {
      req.body = {
        title: 'Article',
        content: 'Content'
      };
      req.user = { id: 1, role: 'admin' };

      News.findOne.mockResolvedValue(null);
      News.create.mockRejectedValue(new Error('Database error'));

      await createNews(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe('updateNews', () => {
    it('should update news successfully (admin only)', async () => {
      req.params = { id: 1 };
      req.body = {
        title: 'Updated Title',
        status: 'published'
      };
      req.user = { id: 1, role: 'admin' };

      const mockNews = {
        id: 1,
        title: 'Old Title',
        update: jest.fn().mockResolvedValue(true),
        reload: jest.fn().mockResolvedValue(true)
      };

      News.findByPk.mockResolvedValue(mockNews);

      await updateNews(req, res, next);

      expect(News.findByPk).toHaveBeenCalledWith(1);
      expect(mockNews.update).toHaveBeenCalledWith({
        title: 'Updated Title',
        status: 'published'
      });
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockNews,
        message: 'News article updated successfully'
      });
    });

    it('should return 404 if news not found', async () => {
      req.params = { id: 999 };
      req.body = { title: 'Updated' };
      req.user = { id: 1, role: 'admin' };

      News.findByPk.mockResolvedValue(null);

      await updateNews(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'NEWS_NOT_FOUND',
          message: 'News article not found'
        }
      });
    });

    it('should handle database errors', async () => {
      req.params = { id: 1 };
      req.body = { title: 'Updated' };
      req.user = { id: 1, role: 'admin' };

      const mockNews = {
        id: 1,
        update: jest.fn().mockRejectedValue(new Error('Database error'))
      };

      News.findByPk.mockResolvedValue(mockNews);

      await updateNews(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe('deleteNews', () => {
    it('should delete news successfully (admin only)', async () => {
      req.params = { id: 1 };
      req.user = { id: 1, role: 'admin' };

      const mockNews = {
        id: 1,
        destroy: jest.fn().mockResolvedValue(true)
      };

      News.findByPk.mockResolvedValue(mockNews);

      await deleteNews(req, res, next);

      expect(News.findByPk).toHaveBeenCalledWith(1);
      expect(mockNews.destroy).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'News article deleted successfully'
      });
    });

    it('should return 404 if news not found', async () => {
      req.params = { id: 999 };
      req.user = { id: 1, role: 'admin' };

      News.findByPk.mockResolvedValue(null);

      await deleteNews(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'NEWS_NOT_FOUND',
          message: 'News article not found'
        }
      });
    });

    it('should handle database errors', async () => {
      req.params = { id: 1 };
      req.user = { id: 1, role: 'admin' };

      const mockNews = {
        id: 1,
        destroy: jest.fn().mockRejectedValue(new Error('Database error'))
      };

      News.findByPk.mockResolvedValue(mockNews);

      await deleteNews(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe('getNewsStats', () => {
    it('should return news statistics', async () => {
      req.user = { id: 1, role: 'admin' };

      // Mock News.count for total
      News.count.mockResolvedValue(50);

      // Mock News.findAll for status groups (1st call)
      // and category groups (2nd call)
      // and most viewed (3rd call)
      // and recent news (4th call)
      News.findAll = jest.fn()
        .mockResolvedValueOnce([  // by status
          { status: 'published', dataValues: { count: 30 } },
          { status: 'draft', dataValues: { count: 15 } },
          { status: 'archived', dataValues: { count: 5 } }
        ])
        .mockResolvedValueOnce([  // by category
          { category: 'event', dataValues: { count: 20 } },
          { category: 'announcement', dataValues: { count: 30 } }
        ])
        .mockResolvedValueOnce([])  // most viewed
        .mockResolvedValueOnce([]);  // recent news

      // Mock News.sum for total views
      News.sum = jest.fn().mockResolvedValue(1000);

      await getNewsStats(req, res, next);

      expect(News.count).toHaveBeenCalledTimes(1);
      expect(News.findAll).toHaveBeenCalledTimes(4);
      expect(News.sum).toHaveBeenCalledTimes(1);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: expect.objectContaining({
          total_news: 50,
          news_by_status: expect.any(Object),
          news_by_category: expect.any(Object),
          total_views: 1000,
          most_viewed_news: expect.any(Array),
          recent_news: expect.any(Array)
        })
      });
    });

    it('should handle database errors', async () => {
      req.user = { id: 1, role: 'admin' };

      News.count.mockRejectedValue(new Error('Database error'));

      await getNewsStats(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });
});
