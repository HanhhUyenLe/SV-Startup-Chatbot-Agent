/**
 * Response Helper Utilities
 * Chuẩn hóa API response format cho toàn bộ backend
 * 
 * Standard Format:
 * {
 *   success: boolean,
 *   message: string,
 *   data: any,
 *   error?: { code: string, message: string, details?: any }
 * }
 */

/**
 * Success response helper
 * @param {object} res - Express response object
 * @param {any} data - Response data
 * @param {string} message - Success message
 * @param {number} statusCode - HTTP status code (default: 200)
 */
const successResponse = (res, data, message = 'Success', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data
  });
};

/**
 * Created response helper (201)
 * @param {object} res - Express response object
 * @param {any} data - Created resource data
 * @param {string} message - Success message
 */
const createdResponse = (res, data, message = 'Resource created successfully') => {
  return successResponse(res, data, message, 201);
};

/**
 * Error response helper
 * @param {object} res - Express response object
 * @param {string} code - Error code (e.g., 'VALIDATION_ERROR', 'NOT_FOUND')
 * @param {string} message - Error message
 * @param {number} statusCode - HTTP status code (default: 400)
 * @param {any} details - Additional error details (optional)
 */
const errorResponse = (res, code, message, statusCode = 400, details = null) => {
  const response = {
    success: false,
    message,
    data: null,
    error: {
      code,
      message
    }
  };

  if (details) {
    response.error.details = details;
  }

  return res.status(statusCode).json(response);
};

/**
 * Validation error response (400)
 * @param {object} res - Express response object
 * @param {string} message - Validation error message
 * @param {array} details - Validation error details
 */
const validationError = (res, message = 'Validation failed', details = []) => {
  return errorResponse(res, 'VALIDATION_ERROR', message, 400, details);
};

/**
 * Not found error response (404)
 * @param {object} res - Express response object
 * @param {string} message - Not found message
 */
const notFoundError = (res, message = 'Resource not found') => {
  return errorResponse(res, 'NOT_FOUND', message, 404);
};

/**
 * Unauthorized error response (401)
 * @param {object} res - Express response object
 * @param {string} message - Unauthorized message
 */
const unauthorizedError = (res, message = 'Unauthorized access') => {
  return errorResponse(res, 'UNAUTHORIZED', message, 401);
};

/**
 * Forbidden error response (403)
 * @param {object} res - Express response object
 * @param {string} message - Forbidden message
 */
const forbiddenError = (res, message = 'Access forbidden') => {
  return errorResponse(res, 'FORBIDDEN', message, 403);
};

/**
 * Conflict error response (409)
 * @param {object} res - Express response object
 * @param {string} message - Conflict message
 */
const conflictError = (res, message = 'Resource already exists') => {
  return errorResponse(res, 'CONFLICT', message, 409);
};

/**
 * Internal server error response (500)
 * @param {object} res - Express response object
 * @param {string} message - Error message
 */
const serverError = (res, message = 'Internal server error') => {
  return errorResponse(res, 'INTERNAL_SERVER_ERROR', message, 500);
};

/**
 * Paginated response helper
 * @param {array} data - Data array
 * @param {number} total - Total count
 * @param {object} pagination - Pagination params { page, limit }
 * @param {string} message - Success message
 */
const paginatedResponse = (data, total, pagination, message = 'Data retrieved successfully') => {
  const { page, limit } = pagination;
  const totalPages = Math.ceil(total / limit);

  return {
    success: true,
    message,
    data,
    meta: {
      pagination: {
        current_page: page,
        per_page: limit,
        total_items: total,
        total_pages: totalPages,
        has_next: page < totalPages,
        has_prev: page > 1
      }
    }
  };
};

/**
 * Standard error codes
 */
const ERROR_CODES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  CONFLICT: 'CONFLICT',
  DUPLICATE_ERROR: 'DUPLICATE_ERROR',
  FOREIGN_KEY_ERROR: 'FOREIGN_KEY_ERROR',
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
  BAD_REQUEST: 'BAD_REQUEST',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
  GATEWAY_TIMEOUT: 'GATEWAY_TIMEOUT',
  TOO_MANY_REQUESTS: 'TOO_MANY_REQUESTS'
};

module.exports = {
  // Success responses
  successResponse,
  createdResponse,
  paginatedResponse,
  
  // Error responses
  errorResponse,
  validationError,
  notFoundError,
  unauthorizedError,
  forbiddenError,
  conflictError,
  serverError,
  
  // Error codes
  ERROR_CODES
};
