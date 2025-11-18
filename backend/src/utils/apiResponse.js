/**
 * API Response Helper
 * Chuẩn hóa response format cho tất cả APIs
 * Format: { success, message, data, error?, pagination? }
 * 
 * @author GitHub Copilot
 * @date 2025-11-09
 */

/**
 * Success response
 * @param {Object} res - Express response object
 * @param {*} data - Response data
 * @param {string} message - Success message
 */
exports.success = (res, data = null, message = "Operation successful") => {
  res.json({
    success: true,
    message,
    data
  });
};

/**
 * Error response
 * @param {Object} res - Express response object
 * @param {string} message - Error message
 * @param {number} status - HTTP status code
 * @param {string} errorCode - Error code for frontend handling
 */
exports.error = (res, message = "Operation failed", status = 400, errorCode = null) => {
  res.status(status).json({
    success: false,
    message,
    error: {
      code: errorCode || `ERROR_${status}`,
      timestamp: new Date().toISOString()
    }
  });
};

/**
 * Success response with pagination
 * @param {Object} res - Express response object
 * @param {Array} data - Response data array
 * @param {Object} pagination - Pagination info { total, page, limit }
 * @param {string} message - Success message
 */
exports.successWithPagination = (res, data, pagination, message = "Data retrieved successfully") => {
  res.json({
    success: true,
    message,
    data,
    pagination: {
      total: pagination.total,
      page: pagination.page,
      limit: pagination.limit,
      total_pages: Math.ceil(pagination.total / pagination.limit)
    }
  });
};

/**
 * Not found response (404)
 * @param {Object} res - Express response object
 * @param {string} message - Not found message
 */
exports.notFound = (res, message = "Resource not found") => {
  res.status(404).json({
    success: false,
    message,
    error: {
      code: 'NOT_FOUND',
      timestamp: new Date().toISOString()
    }
  });
};

/**
 * Validation error response (400)
 * @param {Object} res - Express response object
 * @param {Array} errors - Array of validation errors
 */
exports.validationError = (res, errors) => {
  res.status(400).json({
    success: false,
    message: "Validation failed",
    error: {
      code: 'VALIDATION_ERROR',
      details: errors,
      timestamp: new Date().toISOString()
    }
  });
};

/**
 * Unauthorized response (401)
 * @param {Object} res - Express response object
 * @param {string} message - Unauthorized message
 */
exports.unauthorized = (res, message = "Unauthorized access") => {
  res.status(401).json({
    success: false,
    message,
    error: {
      code: 'UNAUTHORIZED',
      timestamp: new Date().toISOString()
    }
  });
};

/**
 * Forbidden response (403)
 * @param {Object} res - Express response object
 * @param {string} message - Forbidden message
 */
exports.forbidden = (res, message = "Access forbidden") => {
  res.status(403).json({
    success: false,
    message,
    error: {
      code: 'FORBIDDEN',
      timestamp: new Date().toISOString()
    }
  });
};

/**
 * Internal server error response (500)
 * @param {Object} res - Express response object
 * @param {string} message - Error message
 * @param {Error} error - Original error object (for logging)
 */
exports.serverError = (res, message = "Internal server error", error = null) => {
  // Log error for debugging (in production, use proper logger)
  if (error) {
    console.error('[SERVER ERROR]', error);
  }

  res.status(500).json({
    success: false,
    message,
    error: {
      code: 'INTERNAL_ERROR',
      timestamp: new Date().toISOString(),
      // Only include stack in development
      ...(process.env.NODE_ENV === 'development' && error && { stack: error.stack })
    }
  });
};
