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
