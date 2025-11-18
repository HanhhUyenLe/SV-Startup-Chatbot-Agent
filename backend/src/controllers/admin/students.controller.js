const { Student, User, Major, Faculty } = require('../../models');
const logger = require('../../config/logger');

/**
 * Admin Students Controller
 * Handles all admin operations for student management
 */

/**
 * Get list of students with advanced filters
 * GET /api/admin/students
 */
const getStudents = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      search = '',
      major_id,
      status,
      enrollment_year,
      sort_by = 'created_at',
      sort_order = 'DESC'
    } = req.query;

    logger.info(`Admin ${req.user.id} fetching students list`, {
      page,
      limit,
      search,
      filters: { major_id, status, enrollment_year }
    });

    // TODO: Replace with actual database query
    // Mock data for testing
    const mockStudents = [
      {
        id: 1,
        student_code: 'SV2025001',
        user: {
          id: 101,
          email: 'student1@ntt.edu.vn',
          full_name: 'Nguyễn Văn A',
          role: 'student'
        },
        major: {
          id: 1,
          name: 'Công nghệ thông tin',
          faculty: {
            id: 1,
            name: 'Khoa Công nghệ thông tin'
          }
        },
        phone: '0987654321',
        date_of_birth: '2005-03-15',
        gender: 'male',
        address: '123 Nguyễn Văn Linh, Q.7, TP.HCM',
        status: 'active',
        gpa: 3.45,
        total_credits: 60,
        enrollment_year: 2025,
        photo_url: '/uploads/students/SV2025001.jpg',
        created_at: '2025-01-15T10:00:00Z',
        updated_at: '2025-10-20T15:30:00Z'
      },
      {
        id: 2,
        student_code: 'SV2024045',
        user: {
          id: 102,
          email: 'student2@ntt.edu.vn',
          full_name: 'Trần Thị B',
          role: 'student'
        },
        major: {
          id: 2,
          name: 'Quản trị kinh doanh',
          faculty: {
            id: 2,
            name: 'Khoa Kinh tế'
          }
        },
        phone: '0123456789',
        date_of_birth: '2004-07-22',
        gender: 'female',
        address: '456 Lê Văn Việt, Q.9, TP.HCM',
        status: 'active',
        gpa: 3.78,
        total_credits: 90,
        enrollment_year: 2024,
        photo_url: '/uploads/students/SV2024045.jpg',
        created_at: '2024-08-20T09:15:00Z',
        updated_at: '2025-10-18T11:45:00Z'
      },
      {
        id: 3,
        student_code: 'SV2023012',
        user: {
          id: 103,
          email: 'student3@ntt.edu.vn',
          full_name: 'Lê Minh C',
          role: 'student'
        },
        major: {
          id: 1,
          name: 'Công nghệ thông tin',
          faculty: {
            id: 1,
            name: 'Khoa Công nghệ thông tin'
          }
        },
        phone: '0345678901',
        date_of_birth: '2003-11-08',
        gender: 'male',
        address: '789 Võ Văn Ngân, Thủ Đức, TP.HCM',
        status: 'graduated',
        gpa: 3.92,
        total_credits: 120,
        enrollment_year: 2023,
        photo_url: null,
        created_at: '2023-09-01T08:00:00Z',
        updated_at: '2025-06-30T16:00:00Z'
      }
    ];

    // Apply filters (mock)
    let filteredStudents = mockStudents;
    
    if (search) {
      filteredStudents = filteredStudents.filter(s =>
        s.student_code.toLowerCase().includes(search.toLowerCase()) ||
        s.user.full_name.toLowerCase().includes(search.toLowerCase()) ||
        s.user.email.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (major_id) {
      filteredStudents = filteredStudents.filter(s => s.major.id === parseInt(major_id));
    }

    if (status) {
      filteredStudents = filteredStudents.filter(s => s.status === status);
    }

    if (enrollment_year) {
      filteredStudents = filteredStudents.filter(s => s.enrollment_year === parseInt(enrollment_year));
    }

    const total = filteredStudents.length;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const paginatedStudents = filteredStudents.slice(offset, offset + parseInt(limit));

    logger.info(`Admin ${req.user.id} fetched ${paginatedStudents.length} students`);

    return res.status(200).json({
      success: true,
      message: 'Students retrieved successfully',
      data: {
        students: paginatedStudents,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          total_pages: Math.ceil(total / parseInt(limit))
        },
        summary: {
          total_students: total,
          active: filteredStudents.filter(s => s.status === 'active').length,
          graduated: filteredStudents.filter(s => s.status === 'graduated').length,
          inactive: filteredStudents.filter(s => s.status === 'inactive').length
        }
      }
    });
  } catch (error) {
    logger.error('Get students error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve students',
      error: { code: 'FETCH_ERROR', details: error.message }
    });
  }
};

/**
 * Get student by ID with full details
 * GET /api/admin/students/:id
 */
const getStudentById = async (req, res, next) => {
  try {
    const { id } = req.params;

    logger.info(`Admin ${req.user.id} fetching student details`, { student_id: id });

    // TODO: Replace with actual database query
    // Mock data
    const mockStudent = {
      id: parseInt(id),
      student_code: 'SV2025001',
      user: {
        id: 101,
        email: 'student1@ntt.edu.vn',
        full_name: 'Nguyễn Văn A',
        role: 'student',
        created_at: '2025-01-15T10:00:00Z'
      },
      major: {
        id: 1,
        name: 'Công nghệ thông tin',
        code: 'CNTT',
        faculty: {
          id: 1,
          name: 'Khoa Công nghệ thông tin',
          code: 'KCNTT'
        }
      },
      phone: '0987654321',
      date_of_birth: '2005-03-15',
      gender: 'male',
      address: '123 Nguyễn Văn Linh, Q.7, TP.HCM',
      emergency_contact: {
        name: 'Nguyễn Thị D',
        phone: '0912345678',
        relationship: 'Mẹ'
      },
      status: 'active',
      gpa: 3.45,
      total_credits: 60,
      enrollment_year: 2025,
      expected_graduation_year: 2029,
      photo_url: '/uploads/students/SV2025001.jpg',
      academic_info: {
        semester: 2,
        year: 2025,
        total_courses: 25,
        completed_courses: 20,
        current_courses: 5,
        failed_courses: 0
      },
      financial_info: {
        total_tuition: 36000000,
        paid_amount: 18000000,
        remaining_amount: 18000000,
        scholarship_amount: 0
      },
      created_at: '2025-01-15T10:00:00Z',
      updated_at: '2025-10-20T15:30:00Z'
    };

    if (!mockStudent) {
      logger.warn(`Student ${id} not found by admin ${req.user.id}`);
      return res.status(404).json({
        success: false,
        message: 'Student not found',
        error: { code: 'STUDENT_NOT_FOUND' }
      });
    }

    logger.info(`Admin ${req.user.id} fetched student ${id} details`);

    return res.status(200).json({
      success: true,
      message: 'Student details retrieved successfully',
      data: mockStudent
    });
  } catch (error) {
    logger.error('Get student by ID error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve student details',
      error: { code: 'FETCH_ERROR', details: error.message }
    });
  }
};

/**
 * Create new student
 * POST /api/admin/students
 */
const createStudent = async (req, res, next) => {
  try {
    const {
      student_code,
      email,
      full_name,
      phone,
      date_of_birth,
      gender,
      address,
      major_id,
      enrollment_year,
      status = 'active'
    } = req.body;

    logger.info(`Admin ${req.user.id} creating new student`, {
      student_code,
      email,
      major_id
    });

    // TODO: Replace with actual database operations
    // 1. Check if student_code or email already exists
    // 2. Create User account with auto-generated password
    // 3. Create Student record linked to User
    // 4. Send welcome email with credentials

    // Mock: Auto-generate password (plaintext)
    const tempPassword = `NTT${student_code}`;

    const mockNewStudent = {
      id: 999,
      student_code,
      user: {
        id: 999,
        email,
        full_name,
        role: 'student',
        created_at: new Date().toISOString()
      },
      major: {
        id: major_id,
        name: 'Công nghệ thông tin'
      },
      phone,
      date_of_birth,
      gender,
      address,
      status,
      gpa: 0.0,
      total_credits: 0,
      enrollment_year,
      photo_url: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    logger.info(`Admin ${req.user.id} created student ${student_code} successfully`, {
      student_id: mockNewStudent.id
    });

    return res.status(201).json({
      success: true,
      message: 'Student created successfully',
      data: {
        student: mockNewStudent,
        credentials: {
          email,
          temp_password: tempPassword,
          note: 'Please change password on first login'
        }
      }
    });
  } catch (error) {
    logger.error('Create student error:', error);
    
    if (error.message && error.message.includes('already exists')) {
      return res.status(409).json({
        success: false,
        message: 'Student code or email already exists',
        error: { code: 'DUPLICATE_ENTRY', details: error.message }
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to create student',
      error: { code: 'CREATE_ERROR', details: error.message }
    });
  }
};

/**
 * Update student information
 * PUT /api/admin/students/:id
 */
const updateStudent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    logger.info(`Admin ${req.user.id} updating student ${id}`, { updates });

    // TODO: Replace with actual database update
    // Allowed fields: full_name, phone, date_of_birth, gender, address, 
    // major_id, status, gpa, total_credits, emergency_contact

    const allowedFields = [
      'full_name', 'phone', 'date_of_birth', 'gender', 'address',
      'major_id', 'status', 'gpa', 'total_credits', 'emergency_contact'
    ];

    const filteredUpdates = {};
    Object.keys(updates).forEach(key => {
      if (allowedFields.includes(key)) {
        filteredUpdates[key] = updates[key];
      }
    });

    const mockUpdatedStudent = {
      id: parseInt(id),
      student_code: 'SV2025001',
      user: {
        id: 101,
        email: 'student1@ntt.edu.vn',
        full_name: filteredUpdates.full_name || 'Nguyễn Văn A',
        role: 'student'
      },
      major: {
        id: filteredUpdates.major_id || 1,
        name: 'Công nghệ thông tin'
      },
      phone: filteredUpdates.phone || '0987654321',
      date_of_birth: filteredUpdates.date_of_birth || '2005-03-15',
      gender: filteredUpdates.gender || 'male',
      address: filteredUpdates.address || '123 Nguyễn Văn Linh, Q.7, TP.HCM',
      status: filteredUpdates.status || 'active',
      gpa: filteredUpdates.gpa || 3.45,
      total_credits: filteredUpdates.total_credits || 60,
      enrollment_year: 2025,
      updated_at: new Date().toISOString()
    };

    logger.info(`Admin ${req.user.id} updated student ${id} successfully`);

    return res.status(200).json({
      success: true,
      message: 'Student updated successfully',
      data: mockUpdatedStudent
    });
  } catch (error) {
    logger.error('Update student error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update student',
      error: { code: 'UPDATE_ERROR', details: error.message }
    });
  }
};

/**
 * Delete student (soft delete recommended)
 * DELETE /api/admin/students/:id
 */
const deleteStudent = async (req, res, next) => {
  try {
    const { id } = req.params;

    logger.info(`Admin ${req.user.id} deleting student ${id}`);

    // TODO: Replace with actual database operations
    // 1. Check if student has active enrollments
    // 2. Soft delete by setting status to 'deleted' or hard delete
    // 3. Consider archiving student data
    // 4. Update associated User account (disable login)

    // Mock: Check for active enrollments
    const hasActiveEnrollments = false; // Replace with actual check

    if (hasActiveEnrollments) {
      logger.warn(`Cannot delete student ${id}: has active enrollments`);
      return res.status(400).json({
        success: false,
        message: 'Cannot delete student with active course enrollments',
        error: { code: 'HAS_ACTIVE_ENROLLMENTS' }
      });
    }

    logger.info(`Admin ${req.user.id} deleted student ${id} successfully`);

    return res.status(200).json({
      success: true,
      message: 'Student deleted successfully',
      data: { deleted_id: parseInt(id) }
    });
  } catch (error) {
    logger.error('Delete student error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete student',
      error: { code: 'DELETE_ERROR', details: error.message }
    });
  }
};

/**
 * Upload student photo
 * POST /api/admin/students/:id/photo
 */
const uploadStudentPhoto = async (req, res, next) => {
  try {
    const { id } = req.params;

    logger.info(`Admin ${req.user.id} uploading photo for student ${id}`);

    if (!req.file) {
      logger.warn('No file uploaded');
      return res.status(400).json({
        success: false,
        message: 'No file uploaded',
        error: { code: 'NO_FILE' }
      });
    }

    // TODO: Replace with actual file upload
    // 1. Validate file type (image only)
    // 2. Validate file size (max 5MB)
    // 3. Upload to storage (local or cloud)
    // 4. Generate unique filename
    // 5. Update student photo_url in database
    // 6. Delete old photo if exists

    const mockPhotoUrl = `/uploads/students/SV2025001_${Date.now()}.jpg`;

    logger.info(`Admin ${req.user.id} uploaded photo for student ${id}`, {
      photo_url: mockPhotoUrl,
      file_size: req.file ? req.file.size : 0
    });

    return res.status(200).json({
      success: true,
      message: 'Student photo uploaded successfully',
      data: {
        photo_url: mockPhotoUrl,
        uploaded_at: new Date().toISOString()
      }
    });
  } catch (error) {
    logger.error('Upload student photo error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to upload photo',
      error: { code: 'UPLOAD_ERROR', details: error.message }
    });
  }
};

/**
 * Import students from Excel file
 * POST /api/admin/students/import
 */
const importStudents = async (req, res, next) => {
  try {
    logger.info(`Admin ${req.user.id} importing students from Excel`);

    if (!req.file) {
      logger.warn('No Excel file uploaded');
      return res.status(400).json({
        success: false,
        message: 'No Excel file uploaded',
        error: { code: 'NO_FILE' }
      });
    }

    // TODO: Replace with actual Excel import
    // 1. Read Excel file using xlsx library
    // 2. Validate each row (required fields, data types, unique constraints)
    // 3. Check for duplicate student_codes
    // 4. Create User accounts with auto-generated passwords
    // 5. Create Student records in batch
    // 6. Send welcome emails to new students
    // 7. Return detailed import results (success, errors, warnings)

    // Mock import results
    const mockImportResult = {
      total_rows: 50,
      imported: 45,
      skipped: 3,
      errors: 2,
      success_list: [
        { row: 2, student_code: 'SV2025050', name: 'Nguyễn Văn X', status: 'created' },
        { row: 3, student_code: 'SV2025051', name: 'Trần Thị Y', status: 'created' },
        { row: 4, student_code: 'SV2025052', name: 'Lê Minh Z', status: 'created' }
      ],
      skipped_list: [
        { row: 10, student_code: 'SV2024001', reason: 'Student already exists' },
        { row: 25, student_code: 'SV2024002', reason: 'Student already exists' },
        { row: 40, student_code: 'SV2024003', reason: 'Student already exists' }
      ],
      error_list: [
        { row: 15, student_code: 'SV2025XXX', reason: 'Invalid student code format' },
        { row: 30, student_code: '', reason: 'Missing required field: student_code' }
      ]
    };

    logger.info(`Admin ${req.user.id} imported students`, {
      total: mockImportResult.total_rows,
      success: mockImportResult.imported,
      errors: mockImportResult.errors
    });

    return res.status(200).json({
      success: true,
      message: `Successfully imported ${mockImportResult.imported} out of ${mockImportResult.total_rows} students`,
      data: mockImportResult
    });
  } catch (error) {
    logger.error('Import students error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to import students',
      error: { code: 'IMPORT_ERROR', details: error.message }
    });
  }
};

/**
 * Export students to Excel
 * GET /api/admin/students/export
 */
const exportStudents = async (req, res, next) => {
  try {
    const { format = 'xlsx', major_id, status, enrollment_year } = req.query;

    logger.info(`Admin ${req.user.id} exporting students to ${format}`, {
      filters: { major_id, status, enrollment_year }
    });

    // TODO: Replace with actual Excel export
    // 1. Fetch students based on filters
    // 2. Use xlsx library to create Excel workbook
    // 3. Format columns (student_code, name, email, major, status, etc.)
    // 4. Apply styling (headers, borders, colors)
    // 5. Generate file buffer
    // 6. Set response headers for file download
    // 7. Send file to client

    // Mock: Set response headers
    const filename = `students_export_${Date.now()}.${format}`;
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    logger.info(`Admin ${req.user.id} exported students to ${format}`);

    // Mock: Send success response (in production, send file buffer)
    return res.status(200).json({
      success: true,
      message: 'Students exported successfully',
      data: {
        filename,
        format,
        total_records: 50,
        exported_at: new Date().toISOString(),
        note: 'In production, this would return an Excel file download'
      }
    });
  } catch (error) {
    logger.error('Export students error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to export students',
      error: { code: 'EXPORT_ERROR', details: error.message }
    });
  }
};

/**
 * Batch update students
 * PATCH /api/admin/students/batch
 */
const batchUpdateStudents = async (req, res, next) => {
  try {
    const { student_ids, updates } = req.body;

    logger.info(`Admin ${req.user.id} batch updating students`, {
      count: student_ids.length,
      updates
    });

    // TODO: Replace with actual batch update
    // 1. Validate student_ids exist
    // 2. Validate updates object (allowed fields only)
    // 3. Update multiple students in transaction
    // 4. Return success and failed IDs

    const allowedUpdates = ['status', 'major_id', 'gpa', 'total_credits'];
    const filteredUpdates = {};
    
    Object.keys(updates).forEach(key => {
      if (allowedUpdates.includes(key)) {
        filteredUpdates[key] = updates[key];
      }
    });

    // Mock batch update result
    const mockResult = {
      total: student_ids.length,
      updated: student_ids.length - 1,
      failed: 1,
      success_ids: student_ids.slice(0, -1),
      failed_ids: [
        {
          id: student_ids[student_ids.length - 1],
          reason: 'Student not found'
        }
      ]
    };

    logger.info(`Admin ${req.user.id} batch updated ${mockResult.updated} students`);

    return res.status(200).json({
      success: true,
      message: `Successfully updated ${mockResult.updated} out of ${mockResult.total} students`,
      data: mockResult
    });
  } catch (error) {
    logger.error('Batch update students error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to batch update students',
      error: { code: 'BATCH_UPDATE_ERROR', details: error.message }
    });
  }
};

/**
 * Batch delete students
 * DELETE /api/admin/students/batch
 */
const batchDeleteStudents = async (req, res, next) => {
  try {
    const { student_ids } = req.body;

    logger.info(`Admin ${req.user.id} batch deleting students`, {
      count: student_ids.length
    });

    // TODO: Replace with actual batch delete
    // 1. Validate student_ids exist
    // 2. Check for active enrollments for each student
    // 3. Soft delete or hard delete in transaction
    // 4. Disable associated User accounts
    // 5. Return success and failed IDs

    // Mock: Check for active enrollments
    const studentsWithEnrollments = student_ids.slice(0, 1); // Mock: 1 student has enrollments

    if (studentsWithEnrollments.length > 0) {
      logger.warn(`Cannot delete some students: have active enrollments`, {
        ids: studentsWithEnrollments
      });
    }

    const mockResult = {
      total: student_ids.length,
      deleted: student_ids.length - studentsWithEnrollments.length,
      failed: studentsWithEnrollments.length,
      success_ids: student_ids.filter(id => !studentsWithEnrollments.includes(id)),
      failed_ids: studentsWithEnrollments.map(id => ({
        id,
        reason: 'Has active course enrollments'
      }))
    };

    logger.info(`Admin ${req.user.id} batch deleted ${mockResult.deleted} students`);

    return res.status(200).json({
      success: true,
      message: `Successfully deleted ${mockResult.deleted} out of ${mockResult.total} students`,
      data: mockResult
    });
  } catch (error) {
    logger.error('Batch delete students error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to batch delete students',
      error: { code: 'BATCH_DELETE_ERROR', details: error.message }
    });
  }
};

module.exports = {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
  uploadStudentPhoto,
  importStudents,
  exportStudents,
  batchUpdateStudents,
  batchDeleteStudents
};
