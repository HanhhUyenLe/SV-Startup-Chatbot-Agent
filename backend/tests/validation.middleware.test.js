const { handleValidationErrors } = require('../src/middlewares/validation.middleware');

// Mock express-validator
jest.mock('express-validator', () => ({
  validationResult: jest.fn()
}));

const { validationResult } = require('express-validator');

describe('Validation Middleware', () => {
  let req, res, next;

  beforeEach(() => {
    req = {};
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  describe('handleValidationErrors', () => {
    it('should call next() when there are no validation errors', () => {
      // Mock validationResult to return empty errors
      validationResult.mockReturnValue({
        isEmpty: () => true,
        array: () => []
      });

      handleValidationErrors(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
      expect(res.json).not.toHaveBeenCalled();
    });

    it('should return 400 with error details when validation fails', () => {
      // Mock validationResult to return errors
      validationResult.mockReturnValue({
        isEmpty: () => false,
        array: () => [
          {
            path: 'email',
            msg: 'Invalid email format',
            value: 'invalid-email'
          },
          {
            path: 'password',
            msg: 'Password must be at least 6 characters',
            value: '123'
          }
        ]
      });

      handleValidationErrors(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid input data',
          details: [
            {
              field: 'email',
              message: 'Invalid email format',
              value: 'invalid-email'
            },
            {
              field: 'password',
              message: 'Password must be at least 6 characters',
              value: '123'
            }
          ]
        }
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should use param field when path is not available', () => {
      // Mock validationResult with errors using param instead of path
      validationResult.mockReturnValue({
        isEmpty: () => false,
        array: () => [
          {
            param: 'username',
            msg: 'Username is required',
            value: ''
          }
        ]
      });

      handleValidationErrors(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid input data',
          details: [
            {
              field: 'username',
              message: 'Username is required',
              value: ''
            }
          ]
        }
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should handle single validation error', () => {
      validationResult.mockReturnValue({
        isEmpty: () => false,
        array: () => [
          {
            path: 'student_code',
            msg: 'Student code must be 8 characters',
            value: '123'
          }
        ]
      });

      handleValidationErrors(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid input data',
          details: [
            {
              field: 'student_code',
              message: 'Student code must be 8 characters',
              value: '123'
            }
          ]
        }
      });
    });

    it('should handle multiple validation errors for different fields', () => {
      validationResult.mockReturnValue({
        isEmpty: () => false,
        array: () => [
          {
            path: 'email',
            msg: 'Email is required',
            value: undefined
          },
          {
            path: 'full_name',
            msg: 'Full name is required',
            value: ''
          },
          {
            path: 'major_id',
            msg: 'Major ID must be a number',
            value: 'abc'
          }
        ]
      });

      handleValidationErrors(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      const callArg = res.json.mock.calls[0][0];
      expect(callArg.error.details).toHaveLength(3);
      expect(callArg.error.details[0].field).toBe('email');
      expect(callArg.error.details[1].field).toBe('full_name');
      expect(callArg.error.details[2].field).toBe('major_id');
    });

    it('should handle errors with undefined values', () => {
      validationResult.mockReturnValue({
        isEmpty: () => false,
        array: () => [
          {
            path: 'age',
            msg: 'Age must be a positive number',
            value: undefined
          }
        ]
      });

      handleValidationErrors(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid input data',
          details: [
            {
              field: 'age',
              message: 'Age must be a positive number',
              value: undefined
            }
          ]
        }
      });
    });

    it('should handle errors with null values', () => {
      validationResult.mockReturnValue({
        isEmpty: () => false,
        array: () => [
          {
            path: 'phone',
            msg: 'Phone number is invalid',
            value: null
          }
        ]
      });

      handleValidationErrors(req, res, next);

      const callArg = res.json.mock.calls[0][0];
      expect(callArg.error.details[0].value).toBeNull();
    });

    it('should handle errors with empty string values', () => {
      validationResult.mockReturnValue({
        isEmpty: () => false,
        array: () => [
          {
            path: 'description',
            msg: 'Description cannot be empty',
            value: ''
          }
        ]
      });

      handleValidationErrors(req, res, next);

      const callArg = res.json.mock.calls[0][0];
      expect(callArg.error.details[0].value).toBe('');
    });
  });
});
