/**
 * Swagger/OpenAPI Configuration
 * API Documentation for NTT Student Support Platform
 */

const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'NTT Student Support Platform API',
      version: '1.0.0',
      description: 'Backend API documentation for NTT Student Support Platform - Phase 2 Admin Features',
      contact: {
        name: 'NTT Support Team',
        email: 'support@ntt.edu.vn'
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT'
      }
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development server'
      },
      {
        url: 'https://api.ntt-student.edu.vn',
        description: 'Production server (future)'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT Authorization header using the Bearer scheme. Example: "Authorization: Bearer {token}"'
        }
      },
      schemas: {
        // ============================================
        // COMMON SCHEMAS
        // ============================================
        
        /**
         * Standard Error Response
         */
        ErrorResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false,
              description: 'Always false for errors'
            },
            message: {
              type: 'string',
              example: 'Error message',
              description: 'Human-readable error message'
            },
            data: {
              type: 'object',
              nullable: true,
              example: null,
              description: 'Always null for errors'
            },
            error: {
              type: 'object',
              properties: {
                code: {
                  type: 'string',
                  example: 'ERROR_CODE',
                  description: 'Machine-readable error code'
                },
                message: {
                  type: 'string',
                  example: 'Detailed error message',
                  description: 'Detailed error description'
                },
                details: {
                  type: 'array',
                  items: {
                    type: 'string'
                  },
                  description: 'Additional error details (optional)'
                }
              }
            }
          },
          required: ['success', 'message', 'error']
        },
        
        /**
         * Legacy Error Schema (deprecated, use ErrorResponse)
         */
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            message: {
              type: 'string',
              example: 'Error message'
            },
            data: {
              type: 'object',
              nullable: true,
              example: null
            },
            error: {
              type: 'object',
              properties: {
                code: {
                  type: 'string',
                  example: 'ERROR_CODE'
                },
                details: {
                  type: 'array',
                  items: {
                    type: 'string'
                  }
                }
              }
            }
          }
        },
        
        // ============================================
        // USER & AUTH SCHEMAS
        // ============================================
        
        /**
         * User Schema
         */
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              example: 1,
              description: 'User ID'
            },
            email: {
              type: 'string',
              format: 'email',
              example: 'student@ntt.edu.vn',
              description: 'User email address'
            },
            full_name: {
              type: 'string',
              example: 'Nguyen Van A',
              description: 'Full name'
            },
            role: {
              type: 'string',
              enum: ['admin', 'student'],
              example: 'student',
              description: 'User role'
            },
            status: {
              type: 'string',
              enum: ['active', 'inactive', 'suspended'],
              example: 'active',
              description: 'Account status'
            },
            photo_url: {
              type: 'string',
              nullable: true,
              example: '/uploads/photos/user-1.jpg',
              description: 'Profile photo URL'
            },
            created_at: {
              type: 'string',
              format: 'date-time',
              example: '2023-01-15T10:30:00Z',
              description: 'Account creation timestamp'
            },
            updated_at: {
              type: 'string',
              format: 'date-time',
              example: '2023-10-21T15:45:00Z',
              description: 'Last update timestamp'
            }
          },
          required: ['id', 'email', 'full_name', 'role', 'status']
        },
        
        // ============================================
        // STUDENT SCHEMAS
        // ============================================
        
        /**
         * Student Schema
         */
        Student: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              example: 1
            },
            user_id: {
              type: 'integer',
              example: 1
            },
            student_code: {
              type: 'string',
              example: 'NTT001'
            },
            major_id: {
              type: 'integer',
              nullable: true,
              example: 1
            },
            phone: {
              type: 'string',
              nullable: true,
              example: '0901234567'
            },
            address: {
              type: 'string',
              nullable: true,
              example: '123 Le Loi, Q1, HCMC'
            },
            date_of_birth: {
              type: 'string',
              format: 'date',
              nullable: true,
              example: '2000-01-15'
            },
            gender: {
              type: 'string',
              enum: ['male', 'female', 'other'],
              nullable: true,
              example: 'male'
            },
            status: {
              type: 'string',
              enum: ['active', 'inactive', 'graduated', 'suspended'],
              example: 'active'
            },
            gpa: {
              type: 'number',
              format: 'float',
              nullable: true,
              example: 3.5
            },
            enrollment_year: {
              type: 'integer',
              example: 2023
            },
            photo_url: {
              type: 'string',
              nullable: true,
              example: '/uploads/photos/student-1-1634567890123.jpg'
            },
            created_at: {
              type: 'string',
              format: 'date-time',
              example: '2023-01-15T10:30:00Z'
            },
            updated_at: {
              type: 'string',
              format: 'date-time',
              example: '2023-10-21T15:45:00Z'
            }
          }
        },
        
        // ============================================
        // AUTH RESPONSE SCHEMAS
        // ============================================
        
        /**
         * Login/Register Response
         */
        AuthResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true
            },
            message: {
              type: 'string',
              example: 'Login successful'
            },
            data: {
              type: 'object',
              properties: {
                token: {
                  type: 'string',
                  example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                  description: 'JWT token - use in Authorization header'
                },
                user: {
                  $ref: '#/components/schemas/User'
                }
              }
            }
          }
        },
        
        // ============================================
        // OTHER SCHEMAS
        // ============================================
        
        /**
         * Major Schema
         */
        Major: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              example: 1
            },
            name: {
              type: 'string',
              example: 'Computer Science'
            },
            code: {
              type: 'string',
              example: 'CS'
            },
            description: {
              type: 'string',
              nullable: true,
              example: 'Major in Computer Science and Engineering'
            },
            created_at: {
              type: 'string',
              format: 'date-time'
            },
            updated_at: {
              type: 'string',
              format: 'date-time'
            }
          }
        },
        
        /**
         * News Schema
         */
        News: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              example: 1
            },
            title: {
              type: 'string',
              example: 'Welcome to NTT University'
            },
            slug: {
              type: 'string',
              example: 'welcome-to-ntt-university'
            },
            content: {
              type: 'string',
              example: 'Full news content here...'
            },
            excerpt: {
              type: 'string',
              nullable: true,
              example: 'Short summary of the news...'
            },
            status: {
              type: 'string',
              enum: ['draft', 'published', 'archived'],
              example: 'published'
            },
            category: {
              type: 'string',
              nullable: true,
              example: 'announcement'
            },
            views: {
              type: 'integer',
              example: 150
            },
            author_id: {
              type: 'integer',
              example: 1
            },
            created_at: {
              type: 'string',
              format: 'date-time'
            },
            updated_at: {
              type: 'string',
              format: 'date-time'
            }
          }
        },
        
        /**
         * Pagination Metadata
         */
        PaginationMeta: {
          type: 'object',
          properties: {
            pagination: {
              type: 'object',
              properties: {
                current_page: {
                  type: 'integer',
                  example: 1
                },
                per_page: {
                  type: 'integer',
                  example: 10
                },
                total_items: {
                  type: 'integer',
                  example: 100
                },
                total_pages: {
                  type: 'integer',
                  example: 10
                },
                has_next: {
                  type: 'boolean',
                  example: true
                },
                has_prev: {
                  type: 'boolean',
                  example: false
                }
              }
            },
            timestamp: {
              type: 'string',
              format: 'date-time',
              example: '2023-10-21T15:45:00Z'
            }
          }
        }
      }
    },
    security: [
      {
        bearerAuth: []
      }
    ],
    tags: [
      {
        name: 'Students - Admin',
        description: 'Student management endpoints (Admin only)'
      },
      {
        name: 'Excel Import/Export',
        description: 'Bulk student data operations'
      },
      {
        name: 'Photo Upload',
        description: 'Student photo management'
      },
      {
        name: 'Batch Operations',
        description: 'Bulk update and delete operations'
      }
    ]
  },
  // Path to API docs (routes with JSDoc comments)
  apis: [
    './src/routes/*.js',
    './src/controllers/*.js'
  ]
};

// Generate Swagger specification
const swaggerSpec = swaggerJsdoc(options);

module.exports = {
  swaggerUi,
  swaggerSpec
};
