const { Op } = require('sequelize');
const { User, Student, Major } = require('../models');
const { sequelize } = require('../config/database');
const logger = require('../config/logger');
const { getPaginationParams, paginatedResponse } = require('../utils/pagination');
const { parseExcelFile, validateStudentData, generateErrorReport } = require('../utils/excel');

/**
 * Get all students with pagination and filters
 * GET /api/students
 */
const getAllStudents = async (req, res, next) => {
  try {
    const pagination = getPaginationParams(req.query);
    const { search, major_id, status, enrollment_year } = req.query;

    // Build where clause
    const where = {};
    
    if (status) {
      where.status = status;
    }
    
    if (major_id) {
      where.major_id = major_id;
    }
    
    if (enrollment_year) {
      where.enrollment_year = enrollment_year;
    }

    // User search condition (tìm theo tên hoặc email)
    let userWhere = {};
    if (search) {
      userWhere = {
        [Op.or]: [
          { full_name: { [Op.like]: `%${search}%` } },
          { email: { [Op.like]: `%${search}%` } }
        ]
      };
    }

    // Student code search
    if (search) {
      where[Op.or] = [
        { student_code: { [Op.like]: `%${search}%` } }
      ];
    }

    // Fetch students with pagination
    const { count, rows } = await Student.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'email', 'full_name', 'status', 'last_login'],
          where: Object.keys(userWhere).length > 0 ? userWhere : undefined
        },
        {
          model: Major,
          as: 'major',
          attributes: ['id', 'name', 'code', 'description']
        }
      ],
      limit: pagination.limit,
      offset: pagination.offset,
      order: [[pagination.sortBy, pagination.sortOrder]],
      distinct: true
    });

    logger.info(`Fetched ${rows.length} students`);

    res.json(paginatedResponse(rows, count, pagination, 'Students retrieved successfully'));
  } catch (error) {
    logger.error('Get all students error:', error);
    next(error);
  }
};

/**
 * Get student by ID
 * GET /api/students/:id
 */
const getStudentById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const student = await Student.findByPk(id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'email', 'full_name', 'role', 'status', 'last_login', 'created_at']
        },
        {
          model: Major,
          as: 'major',
          attributes: ['id', 'name', 'code', 'description']
        }
      ]
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'STUDENT_NOT_FOUND',
          message: 'Student not found'
        }
      });
    }

    logger.info(`Retrieved student: ${student.student_code}`);

    res.json({
      success: true,
      data: student
    });
  } catch (error) {
    logger.error('Get student by ID error:', error);
    next(error);
  }
};

/**
 * Get student by student code
 * GET /api/students/code/:code
 */
const getStudentByCode = async (req, res, next) => {
  try {
    const { code } = req.params;

    const student = await Student.findOne({
      where: { student_code: code },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'email', 'full_name', 'role', 'status']
        }
      ]
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'STUDENT_NOT_FOUND',
          message: 'Student not found'
        }
      });
    }

    res.json({
      success: true,
      data: student
    });
  } catch (error) {
    logger.error('Get student by code error:', error);
    next(error);
  }
};

/**
 * Create new student (Admin only)
 * POST /api/students
 */
const createStudent = async (req, res, next) => {
  try {
    const {
      email,
      password,
      full_name,
      student_code,
      major_id,
      phone,
      address,
      date_of_birth,
      gender,
      enrollment_year,
      gpa
    } = req.body;

    // Check if email already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        error: {
          code: 'EMAIL_EXISTS',
          message: 'Email already registered'
        }
      });
    }

    // Check if student code already exists
    const existingStudent = await Student.findOne({ where: { student_code } });
    if (existingStudent) {
      return res.status(409).json({
        success: false,
        error: {
          code: 'STUDENT_CODE_EXISTS',
          message: 'Student code already exists'
        }
      });
    }

    // Create user first
    const user = await User.create({
      email,
      password,
      full_name,
      role: 'student'
    });

    // Create student profile
    const student = await Student.create({
      user_id: user.id,
      student_code,
      major_id,
      phone,
      address,
      date_of_birth,
      gender,
      enrollment_year: enrollment_year || new Date().getFullYear(),
      gpa
    });

    // Fetch complete student data
    const completeStudent = await Student.findByPk(student.id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'email', 'full_name', 'role', 'status']
        }
      ]
    });

    logger.info(`Student created: ${student_code} by admin ${req.user.email}`);

    res.status(201).json({
      success: true,
      data: completeStudent,
      message: 'Student created successfully'
    });
  } catch (error) {
    logger.error('Create student error:', error);
    next(error);
  }
};

/**
 * Update student (Admin only)
 * PUT /api/students/:id
 */
const updateStudent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      major_id,
      phone,
      address,
      date_of_birth,
      gender,
      status,
      gpa,
      enrollment_year
    } = req.body;

    const student = await Student.findByPk(id);

    if (!student) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'STUDENT_NOT_FOUND',
          message: 'Student not found'
        }
      });
    }

    // Update student fields
    await student.update({
      major_id,
      phone,
      address,
      date_of_birth,
      gender,
      status,
      gpa,
      enrollment_year
    });

    // If full_name or email update requested, update user
    if (req.body.full_name || req.body.email) {
      const user = await User.findByPk(student.user_id);
      if (user) {
        await user.update({
          full_name: req.body.full_name || user.full_name,
          email: req.body.email || user.email
        });
      }
    }

    // Fetch updated student
    const updatedStudent = await Student.findByPk(id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'email', 'full_name', 'role', 'status']
        }
      ]
    });

    logger.info(`Student updated: ${student.student_code} by admin ${req.user.email}`);

    res.json({
      success: true,
      data: updatedStudent,
      message: 'Student updated successfully'
    });
  } catch (error) {
    logger.error('Update student error:', error);
    next(error);
  }
};

/**
 * Delete student (Admin only)
 * DELETE /api/students/:id
 */
const deleteStudent = async (req, res, next) => {
  try {
    const { id } = req.params;

    const student = await Student.findByPk(id);

    if (!student) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'STUDENT_NOT_FOUND',
          message: 'Student not found'
        }
      });
    }

    const studentCode = student.student_code;

    // Delete user (will cascade delete student due to FK constraint)
    await User.destroy({ where: { id: student.user_id } });

    logger.info(`Student deleted: ${studentCode} by admin ${req.user.email}`);

    res.json({
      success: true,
      message: 'Student deleted successfully'
    });
  } catch (error) {
    logger.error('Delete student error:', error);
    next(error);
  }
};

/**
 * Get student statistics
 * GET /api/students/stats
 */
const getStudentStats = async (req, res, next) => {
  try {
    const { sequelize } = require('../config/database');

    // Total students by status
    const statusStats = await Student.findAll({
      attributes: [
        'status',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['status']
    });

    // Students by enrollment year
    const yearStats = await Student.findAll({
      attributes: [
        'enrollment_year',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['enrollment_year'],
      order: [['enrollment_year', 'DESC']]
    });

    // Average GPA
    const avgGpa = await Student.findOne({
      attributes: [
        [sequelize.fn('AVG', sequelize.col('gpa')), 'average_gpa'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'total_students']
      ],
      where: {
        gpa: { [Op.not]: null }
      }
    });

    res.json({
      success: true,
      data: {
        by_status: statusStats,
        by_year: yearStats,
        gpa_stats: avgGpa
      }
    });
  } catch (error) {
    logger.error('Get student stats error:', error);
    next(error);
  }
};

/**
 * Import students from Excel file
 * POST /api/admin/students/import
 * 
 * Bulk import students from Excel file with validation and error reporting.
 * Supports .xlsx and .xls formats.
 * 
 * Request body:
 * - file: Excel file (multipart/form-data)
 * - mode: 'validate' | 'import' (default: 'validate')
 * - skipErrors: boolean (default: false)
 * 
 * Response:
 * - total: Total rows in file
 * - imported: Successfully imported count
 * - skipped: Skipped due to errors
 * - errors: Array of validation errors with row numbers
 * - duration_ms: Import duration
 */
const importStudents = async (req, res, next) => {
  const startTime = Date.now();
  
  try {
    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'NO_FILE',
          message: 'Excel file is required'
        }
      });
    }

    const { mode = 'validate', skipErrors = false } = req.body;

    // Parse Excel file
    logger.info(`Parsing Excel file: ${req.file.originalname}, size: ${req.file.size} bytes`);
    
    let parsedData;
    try {
      parsedData = parseExcelFile(req.file.buffer);
    } catch (error) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'PARSE_ERROR',
          message: error.message
        }
      });
    }

    if (parsedData.length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'EMPTY_FILE',
          message: 'Excel file contains no data'
        }
      });
    }

    logger.info(`Parsed ${parsedData.length} rows from Excel`);

    // Fetch existing data for validation
    const existingStudents = await Student.findAll({
      attributes: ['student_code']
    });
    const existingUsers = await User.findAll({
      attributes: ['email']
    });
    const existingMajors = await Major.findAll({
      attributes: ['code'] // Use 'code' not 'major_code' (virtual field)
    });

    const existingData = {
      studentCodes: existingStudents.map(s => s.student_code),
      emails: existingUsers.map(u => u.email),
      majorCodes: existingMajors.map(m => m.code) // Map from 'code' field
    };

    // Validate data
    logger.info('Validating student data...');
    const { valid, errors } = validateStudentData(parsedData, existingData);

    logger.info(`Validation complete: ${valid.length} valid, ${errors.length} errors`);

    // If validation mode, return results without importing
    if (mode === 'validate') {
      const errorReport = errors.length > 0 ? generateErrorReport(errors) : null;
      
      return res.json({
        success: true,
        data: {
          mode: 'validate',
          total: parsedData.length,
          valid: valid.length,
          errors: errors.length,
          errorReport,
          duration_ms: Date.now() - startTime
        },
        message: errors.length === 0 
          ? 'All data is valid and ready for import'
          : `Found ${errors.length} validation errors`
      });
    }

    // Import mode
    if (errors.length > 0 && !skipErrors) {
      const errorReport = generateErrorReport(errors);
      
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: `Found ${errors.length} validation errors. Set skipErrors=true to import valid records only.`,
          details: errorReport
        }
      });
    }

    // Import valid records with transaction
    const {sequelize} = Student;
    const transaction = await sequelize.transaction();

    try {
      let importedCount = 0;
      const failedImports = [];

      for (const { row, data } of valid) {
        try {
          // Find major by major_code if provided
          let major_id = null;
          if (data.major_code) {
            const major = await Major.findOne({
              where: { major_code: data.major_code },
              transaction
            });
            major_id = major ? major.id : null;
          }

          // Generate default password: student_code (plaintext)
          const defaultPassword = data.student_code;

          // Create user
          const user = await User.create({
            email: data.email,
            password: defaultPassword,
            full_name: data.full_name,
            role: 'student'
          }, { transaction });

          // Create student
          await Student.create({
            user_id: user.id,
            student_code: data.student_code,
            major_id,
            enrollment_year: data.enrollment_year || null,
            phone: data.phone || null,
            date_of_birth: data.date_of_birth || null,
            gender: data.gender || null,
            status: 'active'
          }, { transaction });

          importedCount++;
        } catch (error) {
          logger.error(`Failed to import row ${row}:`, error);
          failedImports.push({
            row,
            error: error.message,
            data: {
              student_code: data.student_code,
              email: data.email
            }
          });
        }
      }

      // Commit transaction
      await transaction.commit();

      logger.info(`Import complete: ${importedCount} imported, ${failedImports.length} failed`);

      const errorReport = errors.length > 0 ? generateErrorReport(errors) : null;

      res.status(201).json({
        success: true,
        data: {
          mode: 'import',
          total: parsedData.length,
          imported: importedCount,
          skipped: errors.length,
          failed: failedImports.length,
          errors: errorReport,
          failedImports: failedImports.length > 0 ? failedImports : undefined,
          duration_ms: Date.now() - startTime
        },
        message: `Successfully imported ${importedCount}/${valid.length} students`
      });
    } catch (error) {
      // Rollback on error
      await transaction.rollback();
      throw error;
    }
  } catch (error) {
    logger.error('Import students error:', error);
    next(error);
  }
};

/**
 * Export students to Excel
 * GET /api/students/export
 * 
 * Export students with filters and format options.
 * Supports .xlsx and .csv formats.
 * 
 * Query params:
 * - format: 'xlsx' | 'csv' (default: 'xlsx')
 * - major_id: Filter by major
 * - status: Filter by status
 * - enrollment_year: Filter by year
 * - search: Search by name/code/email
 * - columns: Comma-separated column names
 * - template: boolean - Download empty template
 */
const exportStudents = async (req, res, next) => {
  try {
    const { 
      format = 'xlsx',
      major_id,
      status,
      enrollment_year,
      search,
      columns,
      template
    } = req.query;

    // If template requested, return empty template
    if (template === 'true') {
      const { generateImportTemplate } = require('../utils/excel');
      const buffer = await generateImportTemplate();
      
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename=student_import_template.xlsx');
      return res.send(buffer);
    }

    // Build where clause for filtering
    const where = {};
    if (status) where.status = status;
    if (major_id) where.major_id = major_id;
    if (enrollment_year) where.enrollment_year = enrollment_year;
    if (search) {
      where[Op.or] = [
        { student_code: { [Op.like]: `%${search}%` } }
      ];
    }

    // User search condition
    let userWhere = {};
    if (search) {
      userWhere = {
        [Op.or]: [
          { full_name: { [Op.like]: `%${search}%` } },
          { email: { [Op.like]: `%${search}%` } }
        ]
      };
    }

    // Fetch students with relations
    const students = await Student.findAll({
      where,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['full_name', 'email'],
          where: Object.keys(userWhere).length > 0 ? userWhere : undefined
        },
        {
          model: Major,
          as: 'major',
          attributes: ['name', 'code']
        }
      ],
      order: [['created_at', 'DESC']]
    });

    logger.info(`Exporting ${students.length} students in ${format} format`);

    // Prepare data for export
    const exportData = students.map(student => {
      const data = {
        student_code: student.student_code,
        full_name: student.user?.full_name || '',
        email: student.user?.email || '',
        major_code: student.major?.code || '',
        major_name: student.major?.name || '',
        enrollment_year: student.enrollment_year || '',
        phone: student.phone || '',
        date_of_birth: student.date_of_birth ? new Date(student.date_of_birth).toISOString().split('T')[0] : '',
        gender: student.gender || '',
        status: student.status,
        gpa: student.gpa || '',
        created_at: new Date(student.created_at).toISOString().split('T')[0]
      };

      // Filter columns if specified
      if (columns) {
        const selectedColumns = columns.split(',').map(c => c.trim());
        const filteredData = {};
        selectedColumns.forEach(col => {
          if (data.hasOwnProperty(col)) {
            filteredData[col] = data[col];
          }
        });
        return filteredData;
      }

      return data;
    });

    // Generate file based on format
    if (format === 'csv') {
      // CSV export - handle empty data
      if (exportData.length === 0) {
        // Return empty CSV with headers only
        const headers = 'student_code,full_name,email,major_code,major_name,enrollment_year,phone,date_of_birth,gender,status,gpa,created_at';
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename=students_export.csv');
        return res.send(`${headers  }\n`);
      }

      const { Parser } = require('json2csv');
      const parser = new Parser();
      const csv = parser.parse(exportData);

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=students_export.csv');
      return res.send(csv);
    } else {
      // Excel export (default)
      const { generateExcelFile } = require('../utils/excel');
      const buffer = await generateExcelFile(exportData, {
        filename: 'students_export.xlsx'
      });

      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename=students_export.xlsx');
      return res.send(buffer);
    }
  } catch (error) {
    logger.error('Export students error:', error);
    next(error);
  }
};

/**
 * Upload student profile photo
 * POST /api/students/:id/photo
 * 
 * Tải lên ảnh đại diện cho sinh viên
 * - Validate file type (jpg, png, gif)
 * - Validate file size (max 5MB)
 * - Resize to 400x400
 * - Compress image
 * - Delete old photo if exists
 * - Update photo_url in database
 */
const uploadStudentPhoto = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Validate student exists
    const student = await Student.findByPk(id);
    if (!student) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'STUDENT_NOT_FOUND',
          message: 'Student not found'
        }
      });
    }

    // Validate file uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'NO_FILE',
          message: 'No photo file uploaded'
        }
      });
    }

    const sharp = require('sharp');
    const path = require('path');
    const fs = require('fs').promises;

    // Define upload directory
    const uploadDir = path.join(__dirname, '../../uploads/students');
    
    // Create directory if not exists
    try {
      await fs.mkdir(uploadDir, { recursive: true });
    } catch (err) {
      logger.error('Failed to create upload directory:', err);
    }

    // Generate unique filename
    const timestamp = Date.now();
    const filename = `student_${id}_${timestamp}.jpg`;
    const filepath = path.join(uploadDir, filename);

    // Process image: resize to 400x400, compress, convert to JPEG
    await sharp(req.file.buffer)
      .resize(400, 400, {
        fit: 'cover',
        position: 'center'
      })
      .jpeg({ quality: 85 })
      .toFile(filepath);

    // Delete old photo if exists
    if (student.photo_url) {
      const oldPhotoPath = path.join(__dirname, '../../', student.photo_url);
      try {
        await fs.unlink(oldPhotoPath);
        logger.info(`Deleted old photo: ${oldPhotoPath}`);
      } catch (err) {
        logger.warn('Failed to delete old photo:', err.message);
      }
    }

    // Update photo_url in database
    const photoUrl = `/uploads/students/${filename}`;
    await student.update({ photo_url: photoUrl });

    logger.info(`Photo uploaded for student ${id}: ${photoUrl}`);

    res.json({
      success: true,
      data: {
        photo_url: photoUrl,
        student_id: student.id,
        student_code: student.student_code
      },
      message: 'Student photo uploaded successfully'
    });
  } catch (error) {
    logger.error('Upload student photo error:', error);
    
    // Handle specific errors
    if (error.message.includes('Input file')) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_IMAGE',
          message: 'Invalid image file or corrupted image'
        }
      });
    }
    
    next(error);
  }
};

/**
 * Batch update students
 * PATCH /api/students/batch
 * 
 * Cập nhật nhiều sinh viên cùng lúc (status, major_id, enrollment_year)
 * - Transaction support (rollback on error)
 * - Validate all student IDs exist
 * - Return detailed results (success/failed counts)
 */
const batchUpdateStudents = async (req, res, next) => {
  const t = await sequelize.transaction();
  
  try {
    const { student_ids, updates } = req.body;

    // Validate input
    if (!student_ids || !Array.isArray(student_ids) || student_ids.length === 0) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_INPUT',
          message: 'student_ids must be a non-empty array'
        }
      });
    }

    if (!updates || typeof updates !== 'object') {
      await t.rollback();
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_INPUT',
          message: 'updates object is required'
        }
      });
    }

    // Validate at least one update field
    const allowedFields = ['status', 'major_id', 'enrollment_year'];
    const updateFields = Object.keys(updates).filter(key => allowedFields.includes(key));
    
    if (updateFields.length === 0) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        error: {
          code: 'NO_UPDATE_FIELDS',
          message: `At least one of these fields required: ${allowedFields.join(', ')}`
        }
      });
    }

    // Validate student IDs are integers
    if (!student_ids.every(id => Number.isInteger(id) && id > 0)) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_IDS',
          message: 'All student IDs must be positive integers'
        }
      });
    }

    // Find all students
    const students = await Student.findAll({
      where: { id: student_ids },
      transaction: t
    });

    // Check if all students exist
    const foundIds = students.map(s => s.id);
    const notFoundIds = student_ids.filter(id => !foundIds.includes(id));

    if (notFoundIds.length > 0) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        error: {
          code: 'STUDENTS_NOT_FOUND',
          message: `Students not found: ${notFoundIds.join(', ')}`,
          not_found_ids: notFoundIds
        }
      });
    }

    // Build update object
    const updateData = {};
    if (updates.status) updateData.status = updates.status;
    if (updates.major_id !== undefined) updateData.major_id = updates.major_id;
    if (updates.enrollment_year) updateData.enrollment_year = updates.enrollment_year;

    // Perform batch update
    const [updatedCount] = await Student.update(updateData, {
      where: { id: student_ids },
      transaction: t
    });

    await t.commit();

    logger.info(`Batch updated ${updatedCount} students: ${student_ids.join(', ')}`);

    res.json({
      success: true,
      data: {
        updated_count: updatedCount,
        student_ids,
        updates: updateData
      },
      message: `Successfully updated ${updatedCount} student(s)`
    });
  } catch (error) {
    await t.rollback();
    logger.error('Batch update students error:', error);
    next(error);
  }
};

/**
 * Batch delete students
 * DELETE /api/students/batch
 * 
 * Xóa nhiều sinh viên cùng lúc
 * - Transaction support (rollback on error)
 * - Cascade delete User records
 * - Validate all student IDs exist
 * - Return detailed results
 */
const batchDeleteStudents = async (req, res, next) => {
  const t = await sequelize.transaction();
  
  try {
    const { student_ids } = req.body;

    // Validate input
    if (!student_ids || !Array.isArray(student_ids) || student_ids.length === 0) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_INPUT',
          message: 'student_ids must be a non-empty array'
        }
      });
    }

    // Validate student IDs are integers
    if (!student_ids.every(id => Number.isInteger(id) && id > 0)) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_IDS',
          message: 'All student IDs must be positive integers'
        }
      });
    }

    // Find all students with user info
    const students = await Student.findAll({
      where: { id: student_ids },
      include: [{ model: User, as: 'user', attributes: ['id'] }],
      transaction: t
    });

    // Check if all students exist
    const foundIds = students.map(s => s.id);
    const notFoundIds = student_ids.filter(id => !foundIds.includes(id));

    if (notFoundIds.length > 0) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        error: {
          code: 'STUDENTS_NOT_FOUND',
          message: `Students not found: ${notFoundIds.join(', ')}`,
          not_found_ids: notFoundIds
        }
      });
    }

    // Get user IDs for cascade delete
    const userIds = students.map(s => s.user?.id).filter(Boolean);

    // Delete students (will cascade to related records)
    const deletedStudents = await Student.destroy({
      where: { id: student_ids },
      transaction: t
    });

    // Delete associated users (cascade delete)
    let deletedUsers = 0;
    if (userIds.length > 0) {
      deletedUsers = await User.destroy({
        where: { id: userIds },
        transaction: t
      });
    }

    await t.commit();

    logger.info(`Batch deleted ${deletedStudents} students and ${deletedUsers} users: ${student_ids.join(', ')}`);

    res.json({
      success: true,
      data: {
        deleted_students: deletedStudents,
        deleted_users: deletedUsers,
        student_ids
      },
      message: `Successfully deleted ${deletedStudents} student(s) and ${deletedUsers} user(s)`
    });
  } catch (error) {
    await t.rollback();
    logger.error('Batch delete students error:', error);
    next(error);
  }
};

module.exports = {
  getAllStudents,
  getStudentById,
  getStudentByCode,
  createStudent,
  updateStudent,
  deleteStudent,
  getStudentStats,
  importStudents,
  exportStudents,
  uploadStudentPhoto,
  batchUpdateStudents,
  batchDeleteStudents
};
