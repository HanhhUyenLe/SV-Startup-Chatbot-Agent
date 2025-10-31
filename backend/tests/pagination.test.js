const {
  getPaginationParams,
  getPaginationMeta,
  paginatedResponse
} = require('../src/utils/pagination');

describe('Pagination Utils', () => {
  describe('getPaginationParams', () => {
    it('should return default pagination values when query is empty', () => {
      const result = getPaginationParams({});

      expect(result).toEqual({
        page: 1,
        limit: 10,
        offset: 0,
        sortBy: 'created_at',
        sortOrder: 'DESC'
      });
    });

    it('should parse page and limit from query string', () => {
      const query = {
        page: '3',
        limit: '20'
      };

      const result = getPaginationParams(query);

      expect(result.page).toBe(3);
      expect(result.limit).toBe(20);
      expect(result.offset).toBe(40); // (3 - 1) * 20
    });

    it('should use custom sort_by and sort_order', () => {
      const query = {
        sort_by: 'full_name',
        sort_order: 'asc'
      };

      const result = getPaginationParams(query);

      expect(result.sortBy).toBe('full_name');
      expect(result.sortOrder).toBe('ASC');
    });

    it('should convert sort_order to uppercase', () => {
      const query = {
        sort_order: 'asc'
      };

      const result = getPaginationParams(query);

      expect(result.sortOrder).toBe('ASC');
    });

    it('should default to DESC for invalid sort_order', () => {
      const query = {
        sort_order: 'invalid'
      };

      const result = getPaginationParams(query);

      expect(result.sortOrder).toBe('DESC');
    });

    it('should ensure page is at least 1', () => {
      const query = {
        page: '0'
      };

      const result = getPaginationParams(query);

      expect(result.page).toBe(1);
      expect(result.offset).toBe(0);
    });

    it('should ensure page is at least 1 for negative values', () => {
      const query = {
        page: '-5'
      };

      const result = getPaginationParams(query);

      expect(result.page).toBe(1);
    });

    it('should ensure limit is at least 1', () => {
      const query = {
        limit: '0'
      };

      const result = getPaginationParams(query);

      // Implementation uses Math.max(1, limit), so 0 becomes 1
      // But parseInt('0') || 10 returns 10 because 0 is falsy
      expect(result.limit).toBe(10);
    });

    it('should cap limit at maximum 100', () => {
      const query = {
        limit: '500'
      };

      const result = getPaginationParams(query);

      expect(result.limit).toBe(100);
    });

    it('should handle non-numeric page values', () => {
      const query = {
        page: 'abc'
      };

      const result = getPaginationParams(query);

      expect(result.page).toBe(1);
      expect(result.offset).toBe(0);
    });

    it('should handle non-numeric limit values', () => {
      const query = {
        limit: 'xyz'
      };

      const result = getPaginationParams(query);

      expect(result.limit).toBe(10);
    });

    it('should calculate correct offset for various pages', () => {
      expect(getPaginationParams({ page: '1', limit: '10' }).offset).toBe(0);
      expect(getPaginationParams({ page: '2', limit: '10' }).offset).toBe(10);
      expect(getPaginationParams({ page: '5', limit: '20' }).offset).toBe(80);
      expect(getPaginationParams({ page: '10', limit: '25' }).offset).toBe(225);
    });

    it('should handle decimal page numbers by rounding down', () => {
      const query = {
        page: '2.7'
      };

      const result = getPaginationParams(query);

      expect(result.page).toBe(2);
      expect(result.offset).toBe(10); // (2 - 1) * 10
    });

    it('should handle decimal limit numbers by rounding down', () => {
      const query = {
        limit: '15.9'
      };

      const result = getPaginationParams(query);

      expect(result.limit).toBe(15);
    });
  });

  describe('getPaginationMeta', () => {
    it('should calculate pagination metadata for first page', () => {
      const params = { page: 1, limit: 10 };
      const total = 50;

      const result = getPaginationMeta(total, params);

      expect(result).toEqual({
        total: 50,
        page: 1,
        limit: 10,
        total_pages: 5,
        has_previous: false,
        has_next: true
      });
    });

    it('should calculate pagination metadata for middle page', () => {
      const params = { page: 3, limit: 10 };
      const total = 50;

      const result = getPaginationMeta(total, params);

      expect(result).toEqual({
        total: 50,
        page: 3,
        limit: 10,
        total_pages: 5,
        has_previous: true,
        has_next: true
      });
    });

    it('should calculate pagination metadata for last page', () => {
      const params = { page: 5, limit: 10 };
      const total = 50;

      const result = getPaginationMeta(total, params);

      expect(result).toEqual({
        total: 50,
        page: 5,
        limit: 10,
        total_pages: 5,
        has_previous: true,
        has_next: false
      });
    });

    it('should handle single page result', () => {
      const params = { page: 1, limit: 10 };
      const total = 5;

      const result = getPaginationMeta(total, params);

      expect(result).toEqual({
        total: 5,
        page: 1,
        limit: 10,
        total_pages: 1,
        has_previous: false,
        has_next: false
      });
    });

    it('should handle zero total items', () => {
      const params = { page: 1, limit: 10 };
      const total = 0;

      const result = getPaginationMeta(total, params);

      expect(result).toEqual({
        total: 0,
        page: 1,
        limit: 10,
        total_pages: 0,
        has_previous: false,
        has_next: false
      });
    });

    it('should round up total_pages when items do not divide evenly', () => {
      const params = { page: 1, limit: 10 };
      const total = 25;

      const result = getPaginationMeta(total, params);

      expect(result.total_pages).toBe(3); // Math.ceil(25 / 10)
    });

    it('should handle large page numbers beyond total pages', () => {
      const params = { page: 100, limit: 10 };
      const total = 25;

      const result = getPaginationMeta(total, params);

      expect(result).toEqual({
        total: 25,
        page: 100,
        limit: 10,
        total_pages: 3,
        has_previous: true,
        has_next: false
      });
    });
  });

  describe('paginatedResponse', () => {
    it('should create paginated response with data', () => {
      const data = [
        { id: 1, name: 'Item 1' },
        { id: 2, name: 'Item 2' }
      ];
      const total = 20;
      const params = { page: 1, limit: 10 };

      const result = paginatedResponse(data, total, params);

      expect(result.success).toBe(true);
      expect(result.data).toEqual(data);
      expect(result.message).toBe('');
      expect(result.meta.pagination).toEqual({
        total: 20,
        page: 1,
        limit: 10,
        total_pages: 2,
        has_previous: false,
        has_next: true
      });
      expect(result.meta.timestamp).toBeDefined();
      expect(typeof result.meta.timestamp).toBe('string');
    });

    it('should include custom message in response', () => {
      const data = [];
      const total = 0;
      const params = { page: 1, limit: 10 };
      const message = 'Students retrieved successfully';

      const result = paginatedResponse(data, total, params, message);

      expect(result.message).toBe(message);
    });

    it('should include ISO timestamp', () => {
      const data = [];
      const total = 0;
      const params = { page: 1, limit: 10 };

      const result = paginatedResponse(data, total, params);

      // Verify timestamp is valid ISO string
      expect(() => new Date(result.meta.timestamp)).not.toThrow();
      expect(result.meta.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
    });

    it('should work with empty data array', () => {
      const data = [];
      const total = 0;
      const params = { page: 1, limit: 10 };

      const result = paginatedResponse(data, total, params);

      expect(result.success).toBe(true);
      expect(result.data).toEqual([]);
      expect(result.meta.pagination.total).toBe(0);
    });

    it('should work with different page numbers', () => {
      const data = [{ id: 31, name: 'Item 31' }];
      const total = 100;
      const params = { page: 4, limit: 10 };

      const result = paginatedResponse(data, total, params);

      expect(result.meta.pagination.page).toBe(4);
      expect(result.meta.pagination.total_pages).toBe(10);
      expect(result.meta.pagination.has_previous).toBe(true);
      expect(result.meta.pagination.has_next).toBe(true);
    });

    it('should maintain all pagination params in response', () => {
      const data = [];
      const total = 50;
      const params = { page: 2, limit: 25, offset: 25, sortBy: 'name', sortOrder: 'ASC' };

      const result = paginatedResponse(data, total, params);

      expect(result.meta.pagination.page).toBe(2);
      expect(result.meta.pagination.limit).toBe(25);
      // Note: offset, sortBy, sortOrder are not included in pagination meta
      // They are used for query but not returned in response
    });
  });
});
