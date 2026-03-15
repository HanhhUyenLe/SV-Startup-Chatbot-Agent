/**
 * Get pagination parameters from query string
 */
const getPaginationParams = (query) => {
  const page = parseInt(query.page) || 1;
  const limit = parseInt(query.limit) || 10;
  const sortBy = query.sort_by || 'created_at';
  const sortOrder = (query.sort_order?.toUpperCase() || 'DESC');
  
  // Ensure page and limit are positive
  const validPage = Math.max(1, page);
  const validLimit = Math.min(Math.max(1, limit), 100); // Max 100 items per page
  
  return {
    page: validPage,
    limit: validLimit,
    offset: (validPage - 1) * validLimit,
    sortBy,
    sortOrder: sortOrder === 'ASC' ? 'ASC' : 'DESC'
  };
};

/**
 * Create pagination metadata
 */
const getPaginationMeta = (total, params) => {
  const totalPages = Math.ceil(total / params.limit);
  
  return {
    total,
    page: params.page,
    limit: params.limit,
    total_pages: totalPages,
    has_previous: params.page > 1,
    has_next: params.page < totalPages
  };
};

/**
 * Create paginated response
 */
const paginatedResponse = (data, total, params, message = '') => {
  return {
    success: true,
    data,
    message,
    meta: {
      pagination: getPaginationMeta(total, params),
      timestamp: new Date().toISOString()
    }
  };
};

module.exports = {
  getPaginationParams,
  getPaginationMeta,
  paginatedResponse
};
