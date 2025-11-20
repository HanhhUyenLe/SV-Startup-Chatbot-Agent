const path = require('path');
const { Student, User, Major, Faculty } = require('../models');
const logger = require('../config/logger');
const fs = require('fs').promises;

/**
 * Get student documents (transcripts, certificates, fee receipts)
 * GET /api/student/documents
 */
const getDocuments = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { type, semester, year } = req.query;

    // Get student record
    const user = await User.findByPk(userId, {
      include: [
        {
          model: Student,
          as: 'student',
          required: true
        }
      ]
    });

    if (!user || !user.student) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'STUDENT_NOT_FOUND',
          message: 'Student record not found'
        }
      });
    }

    // Mock documents (replace with actual database queries)
    const documents = [
      {
        id: 1,
        type: 'transcript',
        title: 'Bảng điểm học kỳ 1 năm 2024-2025',
        semester: 1,
        year: 2024,
        file_url: '/documents/transcript_2024_1.pdf',
        file_size: 256000,
        created_at: new Date('2024-12-15'),
        status: 'available'
      },
      {
        id: 2,
        type: 'certificate',
        title: 'Giấy xác nhận sinh viên',
        semester: null,
        year: 2024,
        file_url: '/documents/student_certificate.pdf',
        file_size: 128000,
        created_at: new Date('2024-09-01'),
        status: 'available'
      },
      {
        id: 3,
        type: 'fee_receipt',
        title: 'Phiếu thu học phí HK1 2024-2025',
        semester: 1,
        year: 2024,
        file_url: '/documents/fee_receipt_2024_1.pdf',
        file_size: 92000,
        created_at: new Date('2024-08-20'),
        status: 'paid'
      },
      {
        id: 4,
        type: 'transcript',
        title: 'Bảng điểm học kỳ 2 năm 2023-2024',
        semester: 2,
        year: 2023,
        file_url: '/documents/transcript_2023_2.pdf',
        file_size: 245000,
        created_at: new Date('2024-06-15'),
        status: 'available'
      }
    ];

    // Filter by type if specified
    let filtered = documents;
    if (type) {
      filtered = filtered.filter(doc => doc.type === type);
    }
    if (semester) {
      filtered = filtered.filter(doc => doc.semester === parseInt(semester));
    }
    if (year) {
      filtered = filtered.filter(doc => doc.year === parseInt(year));
    }

    res.json({
      success: true,
      data: {
        documents: filtered,
        student: {
          id: user.student.id,
          student_code: user.student.student_code,
          full_name: user.full_name
        }
      },
      message: 'Documents retrieved successfully'
    });
  } catch (error) {
    logger.error('Get documents error:', error);
    next(error);
  }
};

/**
 * Download a specific document
 * GET /api/student/documents/:id/download
 */
const downloadDocument = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const documentId = parseInt(req.params.id);

    // Verify student ownership (mock - should check database)
    // Mock document data
    const document = {
      id: documentId,
      type: 'transcript',
      title: 'Bảng điểm học kỳ 1 năm 2024-2025',
      file_path: path.join(__dirname, '../../uploads/documents/sample_transcript.pdf')
    };

    // Check if file exists
    try {
      await fs.access(document.file_path);
    } catch (err) {
      // If file doesn't exist, send mock response
      return res.status(404).json({
        success: false,
        error: {
          code: 'FILE_NOT_FOUND',
          message: 'Document file not found. Please contact administrator.'
        }
      });
    }

    // Send file
    res.download(document.file_path, `${document.title}.pdf`, (err) => {
      if (err) {
        logger.error('Download error:', err);
        next(err);
      }
    });
  } catch (error) {
    logger.error('Download document error:', error);
    next(error);
  }
};

/**
 * Get student messages/notifications
 * GET /api/student/messages
 */
const getMessages = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { status, page = 1, limit = 20 } = req.query;

    // Get student record
    const user = await User.findByPk(userId, {
      include: [
        {
          model: Student,
          as: 'student',
          required: true
        }
      ]
    });

    if (!user || !user.student) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'STUDENT_NOT_FOUND',
          message: 'Student record not found'
        }
      });
    }

    // Mock messages (replace with database query)
    const allMessages = [
      {
        id: 1,
        from: 'Phòng Đào tạo',
        subject: 'Thông báo lịch thi cuối kỳ',
        content: 'Lịch thi cuối kỳ học kỳ 1 năm học 2024-2025 đã được công bố. Sinh viên vui lòng kiểm tra lịch thi trên hệ thống.',
        type: 'announcement',
        priority: 'high',
        status: 'unread',
        created_at: new Date('2024-12-01T10:00:00'),
        read_at: null
      },
      {
        id: 2,
        from: 'GV. Nguyễn Văn A',
        subject: 'Thông báo nghỉ bù môn Toán cao cấp',
        content: 'Lớp Toán cao cấp 1 sẽ nghỉ buổi học ngày 15/12 và học bù vào ngày 22/12 cùng giờ.',
        type: 'personal',
        priority: 'medium',
        status: 'read',
        created_at: new Date('2024-11-25T14:30:00'),
        read_at: new Date('2024-11-26T08:00:00')
      },
      {
        id: 3,
        from: 'Phòng Công tác sinh viên',
        subject: 'Thông báo học bổng học kỳ 1',
        content: 'Danh sách sinh viên đạt học bổng học kỳ 1 năm học 2024-2025 đã được công bố. Sinh viên vào xem chi tiết.',
        type: 'announcement',
        priority: 'medium',
        status: 'read',
        created_at: new Date('2024-11-20T09:00:00'),
        read_at: new Date('2024-11-20T15:30:00')
      },
      {
        id: 4,
        from: 'Thư viện trường',
        subject: 'Nhắc nhở trả sách',
        content: 'Bạn có 2 cuốn sách sắp đến hạn trả. Vui lòng trả sách trước ngày 20/12/2024 để tránh bị phạt.',
        type: 'reminder',
        priority: 'low',
        status: 'unread',
        created_at: new Date('2024-12-05T16:00:00'),
        read_at: null
      },
      {
        id: 5,
        from: 'Hệ thống',
        subject: 'Đăng ký môn học kỳ 2 sắp mở',
        content: 'Đăng ký môn học kỳ 2 năm học 2024-2025 sẽ mở từ ngày 25/12 đến 05/01/2025.',
        type: 'system',
        priority: 'high',
        status: 'unread',
        created_at: new Date('2024-12-08T08:00:00'),
        read_at: null
      }
    ];

    // Filter by status if specified
    let filtered = allMessages;
    if (status) {
      filtered = filtered.filter(msg => msg.status === status);
    }

    // Pagination
    const offset = (page - 1) * limit;
    const paginatedMessages = filtered.slice(offset, offset + parseInt(limit));

    res.json({
      success: true,
      data: {
        messages: paginatedMessages,
        pagination: {
          total: filtered.length,
          page: parseInt(page),
          limit: parseInt(limit),
          total_pages: Math.ceil(filtered.length / limit)
        },
        stats: {
          total: allMessages.length,
          unread: allMessages.filter(m => m.status === 'unread').length,
          read: allMessages.filter(m => m.status === 'read').length
        }
      },
      message: 'Messages retrieved successfully'
    });
  } catch (error) {
    logger.error('Get messages error:', error);
    next(error);
  }
};

/**
 * Mark message as read
 * PATCH /api/student/messages/:id/read
 */
const markMessageAsRead = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const messageId = parseInt(req.params.id);

    // Mock update (should update database)
    logger.info(`Message ${messageId} marked as read by user ${userId}`);

    res.json({
      success: true,
      message: 'Message marked as read',
      data: {
        id: messageId,
        status: 'read',
        read_at: new Date()
      }
    });
  } catch (error) {
    logger.error('Mark message as read error:', error);
    next(error);
  }
};

/**
 * Delete message
 * DELETE /api/student/messages/:id
 */
const deleteMessage = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const messageId = parseInt(req.params.id);

    // Mock delete (should delete from database)
    logger.info(`Message ${messageId} deleted by user ${userId}`);

    res.json({
      success: true,
      message: 'Message deleted successfully'
    });
  } catch (error) {
    logger.error('Delete message error:', error);
    next(error);
  }
};

/**
 * Submit student feedback
 * POST /api/student/feedback
 */
const submitFeedback = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { category, subject, content, rating } = req.body;

    // Validation
    if (!category || !subject || !content) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_FIELDS',
          message: 'Category, subject and content are required'
        }
      });
    }

    // Get student record
    const user = await User.findByPk(userId, {
      include: [
        {
          model: Student,
          as: 'student',
          required: true
        }
      ]
    });

    if (!user || !user.student) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'STUDENT_NOT_FOUND',
          message: 'Student record not found'
        }
      });
    }

    // Mock feedback creation (should save to database)
    const feedback = {
      id: Date.now(),
      student_id: user.student.id,
      student_code: user.student.student_code,
      full_name: user.full_name,
      category, // academic, facility, support, other
      subject,
      content,
      rating: rating || null,
      status: 'pending',
      created_at: new Date(),
      updated_at: new Date()
    };

    logger.info(`Feedback submitted by student ${user.student.student_code}:`, {
      category,
      subject
    });

    res.status(201).json({
      success: true,
      message: 'Feedback submitted successfully. Thank you for your input!',
      data: feedback
    });
  } catch (error) {
    logger.error('Submit feedback error:', error);
    next(error);
  }
};

/**
 * Get student events from CTSV
 * GET /api/student/events
 */
const getEvents = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { status, month, year, page = 1, limit = 20 } = req.query;

    // Get student record
    const user = await User.findByPk(userId, {
      include: [
        {
          model: Student,
          as: 'student',
          required: true
        }
      ]
    });

    if (!user || !user.student) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'STUDENT_NOT_FOUND',
          message: 'Student record not found'
        }
      });
    }

    // Mock events (replace with database query)
    const allEvents = [
      {
        id: 1,
        title: 'Ngày hội Sinh viên 2024',
        description: 'Ngày hội Sinh viên với nhiều hoạt động văn hóa, thể thao và giải trí',
        category: 'cultural',
        location: 'Sân vận động trường',
        start_date: new Date('2024-12-20T08:00:00'),
        end_date: new Date('2024-12-20T17:00:00'),
        organizer: 'Phòng Công tác sinh viên',
        registration_required: true,
        registration_deadline: new Date('2024-12-15T23:59:59'),
        max_participants: 500,
        current_participants: 342,
        status: 'upcoming',
        image_url: '/images/events/student_day_2024.jpg'
      },
      {
        id: 2,
        title: 'Hội thảo khởi nghiệp',
        description: 'Hội thảo chia sẻ kinh nghiệm khởi nghiệp từ các doanh nhân thành công',
        category: 'seminar',
        location: 'Hội trường A',
        start_date: new Date('2024-12-15T14:00:00'),
        end_date: new Date('2024-12-15T17:00:00'),
        organizer: 'Trung tâm Hỗ trợ sinh viên',
        registration_required: true,
        registration_deadline: new Date('2024-12-13T23:59:59'),
        max_participants: 200,
        current_participants: 156,
        status: 'upcoming',
        image_url: '/images/events/startup_seminar.jpg'
      },
      {
        id: 3,
        title: 'Giải bóng đá sinh viên',
        description: 'Giải bóng đá giao hữu giữa các khoa',
        category: 'sports',
        location: 'Sân bóng trường',
        start_date: new Date('2024-11-25T15:00:00'),
        end_date: new Date('2024-11-25T18:00:00'),
        organizer: 'Câu lạc bộ Thể thao',
        registration_required: false,
        registration_deadline: null,
        max_participants: null,
        current_participants: null,
        status: 'completed',
        image_url: '/images/events/football_tournament.jpg'
      },
      {
        id: 4,
        title: 'Ngày hội việc làm 2024',
        description: 'Cơ hội gặp gỡ và trao đổi với hơn 50 doanh nghiệp',
        category: 'career',
        location: 'Nhà thi đấu',
        start_date: new Date('2025-01-10T08:00:00'),
        end_date: new Date('2025-01-10T16:00:00'),
        organizer: 'Phòng Công tác sinh viên',
        registration_required: false,
        registration_deadline: null,
        max_participants: null,
        current_participants: null,
        status: 'upcoming',
        image_url: '/images/events/job_fair_2024.jpg'
      },
      {
        id: 5,
        title: 'Workshop kỹ năng mềm',
        description: 'Workshop về kỹ năng giao tiếp và làm việc nhóm',
        category: 'workshop',
        location: 'Phòng 301',
        start_date: new Date('2024-12-18T09:00:00'),
        end_date: new Date('2024-12-18T12:00:00'),
        organizer: 'Trung tâm Hỗ trợ sinh viên',
        registration_required: true,
        registration_deadline: new Date('2024-12-16T23:59:59'),
        max_participants: 40,
        current_participants: 28,
        status: 'upcoming',
        image_url: '/images/events/soft_skills_workshop.jpg'
      }
    ];

    // Filter by status
    let filtered = allEvents;
    if (status) {
      filtered = filtered.filter(event => event.status === status);
    }
    if (month && year) {
      filtered = filtered.filter(event => {
        const eventDate = new Date(event.start_date);
        return (
          eventDate.getMonth() + 1 === parseInt(month) &&
          eventDate.getFullYear() === parseInt(year)
        );
      });
    }

    // Sort by start date
    filtered.sort((a, b) => new Date(a.start_date) - new Date(b.start_date));

    // Pagination
    const offset = (page - 1) * limit;
    const paginatedEvents = filtered.slice(offset, offset + parseInt(limit));

    res.json({
      success: true,
      data: {
        events: paginatedEvents,
        pagination: {
          total: filtered.length,
          page: parseInt(page),
          limit: parseInt(limit),
          total_pages: Math.ceil(filtered.length / limit)
        },
        stats: {
          total: allEvents.length,
          upcoming: allEvents.filter(e => e.status === 'upcoming').length,
          ongoing: allEvents.filter(e => e.status === 'ongoing').length,
          completed: allEvents.filter(e => e.status === 'completed').length
        }
      },
      message: 'Events retrieved successfully'
    });
  } catch (error) {
    logger.error('Get events error:', error);
    next(error);
  }
};

/**
 * Register for an event
 * POST /api/student/events/:id/register
 */
const registerForEvent = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const eventId = parseInt(req.params.id);

    // Get student record
    const user = await User.findByPk(userId, {
      include: [
        {
          model: Student,
          as: 'student',
          required: true
        }
      ]
    });

    if (!user || !user.student) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'STUDENT_NOT_FOUND',
          message: 'Student record not found'
        }
      });
    }

    // Mock registration (should save to database)
    logger.info(`Student ${user.student.student_code} registered for event ${eventId}`);

    res.status(201).json({
      success: true,
      message: 'Event registration successful',
      data: {
        event_id: eventId,
        student_id: user.student.id,
        student_code: user.student.student_code,
        registered_at: new Date()
      }
    });
  } catch (error) {
    logger.error('Register for event error:', error);
    next(error);
  }
};

/**
 * Get student profile
 * GET /api/student/profile
 */
const getProfile = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const user = await User.findByPk(userId, {
      attributes: { exclude: ['password'] },
      include: [
        {
          model: Student,
          as: 'student',
          required: true,
          include: [
            {
              model: Major,
              as: 'major',
              include: [
                {
                  model: Faculty,
                  as: 'faculty',
                  attributes: ['id', 'name', 'code']
                }
              ]
            }
          ]
        }
      ]
    });

    if (!user || !user.student) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'STUDENT_NOT_FOUND',
          message: 'Student record not found'
        }
      });
    }

    // Mock extended profile data
    const profileData = {
      id: user.student.id,
      user_id: user.id,
      student_code: user.student.student_code,
      full_name: user.full_name,
      email: user.email,
      phone: user.student.phone || null,
      date_of_birth: user.student.date_of_birth || null,
      gender: user.student.gender || null,
      address: user.student.address || null,
      photo_url: user.student.photo_url || null,
      major: user.student.major ? {
        id: user.student.major.id,
        name: user.student.major.name,
        faculty_name: user.student.major.faculty?.name || null
      } : null,
      status: user.student.status || 'active',
      enrollment_year: user.student.enrollment_year,
      gpa: user.student.gpa || 0.0,
      total_credits: 60, // Mock data
      created_at: user.created_at
    };

    logger.info(`Get profile for student: ${user.student.student_code}`);

    res.json({
      success: true,
      data: profileData
    });
  } catch (error) {
    logger.error('Get profile error:', error);
    next(error);
  }
};

/**
 * Update student profile
 * PUT /api/student/profile
 */
const updateProfile = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { phone, address, emergency_contact } = req.body;

    const user = await User.findByPk(userId, {
      include: [
        {
          model: Student,
          as: 'student',
          required: true
        }
      ]
    });

    if (!user || !user.student) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'STUDENT_NOT_FOUND',
          message: 'Student record not found'
        }
      });
    }

    // Update allowed fields
    const updateData = {};
    if (phone !== undefined) updateData.phone = phone;
    if (address !== undefined) updateData.address = address;
    if (emergency_contact !== undefined) updateData.emergency_contact = JSON.stringify(emergency_contact);

    await user.student.update(updateData);

    logger.info(`Profile updated for student: ${user.student.student_code}`);

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        id: user.student.id,
        phone: user.student.phone,
        address: user.student.address
      }
    });
  } catch (error) {
    logger.error('Update profile error:', error);
    next(error);
  }
};

/**
 * Upload student photo
 * POST /api/student/upload-photo
 */
const uploadPhoto = async (req, res, next) => {
  try {
    const userId = req.user.id;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'NO_FILE',
          message: 'No photo file uploaded'
        }
      });
    }

    const user = await User.findByPk(userId, {
      include: [
        {
          model: Student,
          as: 'student',
          required: true
        }
      ]
    });

    if (!user || !user.student) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'STUDENT_NOT_FOUND',
          message: 'Student record not found'
        }
      });
    }

    // Mock photo URL (in production, save req.file.path)
    const photoUrl = `/uploads/students/${user.student.student_code}_${Date.now()}.jpg`;

    // TODO: In production, update database
    // await user.student.update({ photo_url: photoUrl });

    logger.info(`Photo uploaded for student: ${user.student.student_code}`);

    res.json({
      success: true,
      message: 'Photo uploaded successfully',
      data: {
        photo_url: photoUrl
      }
    });
  } catch (error) {
    logger.error('Upload photo error:', error);
    next(error);
  }
};

/**
 * Get student courses (enrolled)
 * GET /api/student/courses
 */
const getCourses = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { semester, year, status } = req.query;

    const user = await User.findByPk(userId, {
      include: [
        {
          model: Student,
          as: 'student',
          required: true
        }
      ]
    });

    if (!user || !user.student) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'STUDENT_NOT_FOUND',
          message: 'Student record not found'
        }
      });
    }

    // Mock enrolled courses
    const courses = [
      {
        id: 1,
        course_code: 'IT101',
        course_name: 'Lập trình căn bản',
        credits: 3,
        instructor: 'TS. Nguyễn Văn C',
        schedule: [
          {
            day: 'monday',
            period: '1-3',
            room: 'A201'
          },
          {
            day: 'wednesday',
            period: '1-3',
            room: 'A201'
          }
        ],
        status: 'enrolled',
        midterm_score: 8.5,
        final_score: null,
        attendance_rate: 95.0,
        semester: 1,
        year: 2025
      },
      {
        id: 2,
        course_code: 'MATH101',
        course_name: 'Toán cao cấp 1',
        credits: 3,
        instructor: 'PGS.TS. Trần Thị D',
        schedule: [
          {
            day: 'tuesday',
            period: '4-6',
            room: 'B302'
          }
        ],
        status: 'enrolled',
        midterm_score: 7.5,
        final_score: null,
        attendance_rate: 100.0,
        semester: 1,
        year: 2025
      }
    ];

    // Apply filters
    let filteredCourses = courses;
    if (semester) filteredCourses = filteredCourses.filter(c => c.semester === parseInt(semester));
    if (year) filteredCourses = filteredCourses.filter(c => c.year === parseInt(year));
    if (status) filteredCourses = filteredCourses.filter(c => c.status === status);

    const summary = {
      total_credits: filteredCourses.reduce((sum, c) => sum + c.credits, 0),
      completed_credits: 0,
      current_gpa: user.student.gpa || 3.45
    };

    logger.info(`Get courses for student: ${user.student.student_code}`);

    res.json({
      success: true,
      data: {
        courses: filteredCourses,
        summary
      }
    });
  } catch (error) {
    logger.error('Get courses error:', error);
    next(error);
  }
};

/**
 * Get student grades
 * GET /api/student/grades
 */
const getGrades = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { semester, year } = req.query;

    const user = await User.findByPk(userId, {
      include: [
        {
          model: Student,
          as: 'student',
          required: true
        }
      ]
    });

    if (!user || !user.student) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'STUDENT_NOT_FOUND',
          message: 'Student record not found'
        }
      });
    }

    // Mock grades
    const grades = [
      {
        course_code: 'IT101',
        course_name: 'Lập trình căn bản',
        credits: 3,
        attendance_score: 10.0,
        midterm_score: 8.5,
        final_score: 9.0,
        total_score: 8.85,
        letter_grade: 'A',
        passed: true,
        semester: 1,
        year: 2024
      },
      {
        course_code: 'MATH101',
        course_name: 'Toán cao cấp 1',
        credits: 3,
        attendance_score: 10.0,
        midterm_score: 7.5,
        final_score: 8.0,
        total_score: 7.85,
        letter_grade: 'B+',
        passed: true,
        semester: 1,
        year: 2024
      },
      {
        course_code: 'ENG101',
        course_name: 'Tiếng Anh 1',
        credits: 3,
        attendance_score: 9.5,
        midterm_score: 8.0,
        final_score: 8.5,
        total_score: 8.3,
        letter_grade: 'A',
        passed: true,
        semester: 1,
        year: 2024
      }
    ];

    // Apply filters
    let filteredGrades = grades;
    if (semester) filteredGrades = filteredGrades.filter(g => g.semester === parseInt(semester));
    if (year) filteredGrades = filteredGrades.filter(g => g.year === parseInt(year));

    const summary = {
      semester_gpa: 3.65,
      cumulative_gpa: user.student.gpa || 3.45,
      total_credits_earned: 60,
      total_credits_required: 120
    };

    logger.info(`Get grades for student: ${user.student.student_code}`);

    res.json({
      success: true,
      data: {
        grades: filteredGrades,
        summary
      }
    });
  } catch (error) {
    logger.error('Get grades error:', error);
    next(error);
  }
};

/**
 * Get student schedule (timetable)
 * GET /api/student/schedule
 */
const getSchedule = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { week, semester, year, view = 'week' } = req.query;

    const user = await User.findByPk(userId, {
      include: [
        {
          model: Student,
          as: 'student',
          required: true,
          include: [
            {
              model: Major,
              as: 'major',
              attributes: ['id', 'name']
            }
          ]
        }
      ]
    });

    if (!user || !user.student) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'STUDENT_NOT_FOUND',
          message: 'Student record not found'
        }
      });
    }

    // Lấy thời khóa biểu từ database thực tế
    const { sequelize } = require('../config/database');
    
    // Query lấy schedules từ courses của program sinh viên đang học
    const programId = user.student.major ? user.student.major.program_id : null;
    
    let whereClause = {
      status: 'scheduled'
    };
    
    // Lọc theo semester nếu có
    if (semester) {
      whereClause.semester = semester;
    }
    
    // Lấy tất cả schedules
    const [schedules] = await sequelize.query(`
      SELECT 
        s.id,
        s.day_of_week,
        s.start_time,
        s.end_time,
        s.room,
        s.semester,
        s.max_students,
        s.enrolled_count,
        s.status,
        c.code as course_code,
        c.name as course_name,
        c.credits,
        c.program_id,
        i.full_name as instructor_name,
        i.title as instructor_title
      FROM schedules s
      LEFT JOIN courses c ON s.course_id = c.id
      LEFT JOIN instructors i ON s.instructor_id = i.id
      WHERE s.status = 'scheduled'
      ${semester ? `AND s.semester = ${semester}` : ''}
      ORDER BY s.day_of_week, s.start_time
      LIMIT 100
    `);

    // Tổ chức lịch theo ngày trong tuần
    const daysOfWeek = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    const schedule = daysOfWeek.map(day => {
      const daySchedules = schedules.filter(s => s.day_of_week === day);
      
      return {
        day,
        day_vi: getDayInVietnamese(day),
        classes: daySchedules.map(s => ({
          id: s.id,
          course_code: s.course_code || 'N/A',
          course_name: s.course_name || 'Chưa xác định',
          credits: s.credits || 0,
          room: s.room,
          building: s.room ? (s.room.startsWith('Lab') ? 'Phòng Lab' : 'Tòa nhà ' + s.room.charAt(0)) : 'TBA',
          instructor: s.instructor_name || 'Chưa phân công',
          instructor_title: s.instructor_title || '',
          start_time: s.start_time ? s.start_time.substring(0, 5) : '',
          end_time: s.end_time ? s.end_time.substring(0, 5) : '',
          status: s.status,
          capacity: `${s.enrolled_count}/${s.max_students}`,
          semester: s.semester
        }))
      };
    });

    // Thống kê
    const totalClasses = schedules.length;
    const uniqueDays = [...new Set(schedules.map(s => s.day_of_week))].length;
    
    // Lấy lịch học hôm nay
    const today = new Date();
    const todayDayName = daysOfWeek[today.getDay() === 0 ? 6 : today.getDay() - 1]; // Chuyển Sunday=0 thành index phù hợp
    const todayClasses = schedules
      .filter(s => s.day_of_week === todayDayName)
      .map(s => ({
        id: s.id,
        courseCode: s.course_code || 'N/A',
        courseName: s.course_name || 'Chưa xác định',
        startTime: s.start_time ? s.start_time.substring(0, 5) : '',
        endTime: s.end_time ? s.end_time.substring(0, 5) : '',
        room: s.room,
        building: s.room ? (s.room.startsWith('Lab') ? 'Phòng Lab' : 'Tòa nhà ' + s.room.charAt(0)) : 'TBA',
        instructor: s.instructor_name || 'Chưa phân công',
        status: s.status
      }));

    const weekInfo = {
      week_number: parseInt(week) || 1,
      start_date: getWeekStartDate(new Date()),
      end_date: getWeekEndDate(new Date()),
      current_day: todayDayName
    };

    logger.info(`Get schedule for student: ${user.student.student_code}, Total classes: ${totalClasses}`);

    res.json({
      success: true,
      data: {
        schedule,
        today_classes: todayClasses,
        week_info: weekInfo,
        statistics: {
          total_classes: totalClasses,
          active_days: uniqueDays,
          total_credits: schedules.reduce((sum, s) => sum + (s.credits || 0), 0)
        }
      },
      message: 'Schedule retrieved successfully'
    });
  } catch (error) {
    logger.error('Get schedule error:', error);
    next(error);
  }
};

// Helper functions
function getDayInVietnamese(day) {
  const mapping = {
    monday: 'Thứ 2',
    tuesday: 'Thứ 3',
    wednesday: 'Thứ 4',
    thursday: 'Thứ 5',
    friday: 'Thứ 6',
    saturday: 'Thứ 7',
    sunday: 'Chủ nhật'
  };
  return mapping[day] || day;
}

function getWeekStartDate(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
  return new Date(d.setDate(diff)).toISOString().split('T')[0];
}

function getWeekEndDate(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? 0 : 7);
  return new Date(d.setDate(diff)).toISOString().split('T')[0];
}

/**
 * Get attendance history
 * GET /api/student/attendance
 */
const getAttendance = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { course_id, from_date, to_date } = req.query;

    const user = await User.findByPk(userId, {
      include: [
        {
          model: Student,
          as: 'student',
          required: true
        }
      ]
    });

    if (!user || !user.student) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'STUDENT_NOT_FOUND',
          message: 'Student record not found'
        }
      });
    }

    // Mock attendance records
    const attendance = [
      {
        date: '2025-09-01',
        course_code: 'IT101',
        course_name: 'Lập trình căn bản',
        status: 'present',
        note: null
      },
      {
        date: '2025-09-03',
        course_code: 'IT101',
        course_name: 'Lập trình căn bản',
        status: 'present',
        note: null
      },
      {
        date: '2025-09-08',
        course_code: 'IT101',
        course_name: 'Lập trình căn bản',
        status: 'absent',
        note: 'Ốm'
      },
      {
        date: '2025-09-10',
        course_code: 'IT101',
        course_name: 'Lập trình căn bản',
        status: 'present',
        note: null
      },
      {
        date: '2025-09-02',
        course_code: 'MATH101',
        course_name: 'Toán cao cấp 1',
        status: 'present',
        note: null
      }
    ];

    // Apply filters
    let filteredAttendance = attendance;
    if (course_id) filteredAttendance = filteredAttendance.filter(a => a.course_code === course_id);
    if (from_date) filteredAttendance = filteredAttendance.filter(a => new Date(a.date) >= new Date(from_date));
    if (to_date) filteredAttendance = filteredAttendance.filter(a => new Date(a.date) <= new Date(to_date));

    const summary = {
      total_sessions: 15,
      present: 14,
      absent: 1,
      late: 0,
      attendance_rate: 93.33
    };

    logger.info(`Get attendance for student: ${user.student.student_code}`);

    res.json({
      success: true,
      data: {
        attendance: filteredAttendance,
        summary
      }
    });
  } catch (error) {
    logger.error('Get attendance error:', error);
    next(error);
  }
};

/**
 * Get tuition information
 * GET /api/student/tuition
 */
const getTuition = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { semester, year } = req.query;

    const user = await User.findByPk(userId, {
      include: [
        {
          model: Student,
          as: 'student',
          required: true
        }
      ]
    });

    if (!user || !user.student) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'STUDENT_NOT_FOUND',
          message: 'Student record not found'
        }
      });
    }

    // Mock tuition data
    const currentSemester = {
      semester: parseInt(semester) || 1,
      year: parseInt(year) || 2025,
      total_amount: 9000000,
      paid_amount: 9000000,
      remaining_amount: 0,
      due_date: '2025-09-15',
      status: 'paid',
      payment_history: [
        {
          id: 1,
          amount: 9000000,
          method: 'bank_transfer',
          paid_at: '2025-08-20T10:30:00.000Z',
          receipt_number: 'HD001234',
          note: 'Thanh toán học phí kỳ 1/2025'
        }
      ]
    };

    const totalTuition = {
      total_amount: 36000000,
      paid_amount: 18000000,
      remaining_amount: 18000000
    };

    logger.info(`Get tuition for student: ${user.student.student_code}`);

    res.json({
      success: true,
      data: {
        current_semester: currentSemester,
        total_tuition: totalTuition
      }
    });
  } catch (error) {
    logger.error('Get tuition error:', error);
    next(error);
  }
};

/**
 * Register for courses
 * POST /api/student/course-registration
 */
const registerCourses = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { semester, year, course_ids } = req.body;

    const user = await User.findByPk(userId, {
      include: [
        {
          model: Student,
          as: 'student',
          required: true
        }
      ]
    });

    if (!user || !user.student) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'STUDENT_NOT_FOUND',
          message: 'Student record not found'
        }
      });
    }

    // Mock course registration
    const registeredCourses = [
      {
        id: 10,
        course_code: 'IT201',
        course_name: 'Cấu trúc dữ liệu',
        credits: 3
      },
      {
        id: 11,
        course_code: 'IT202',
        course_name: 'Lập trình hướng đối tượng',
        credits: 3
      },
      {
        id: 12,
        course_code: 'MATH201',
        course_name: 'Toán cao cấp 2',
        credits: 3
      }
    ];

    const totalCredits = registeredCourses.reduce((sum, c) => sum + c.credits, 0);

    logger.info(`Course registration for student: ${user.student.student_code}, Courses: ${course_ids?.join(', ')}`);

    res.status(201).json({
      success: true,
      message: 'Course registration successful',
      data: {
        registered_courses: registeredCourses,
        total_credits: totalCredits,
        registration_date: new Date()
      }
    });
  } catch (error) {
    logger.error('Register courses error:', error);
    next(error);
  }
};

/**
 * Get personal notifications
 * GET /api/student/notifications
 */
const getNotifications = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 20, is_read } = req.query;

    const offset = (page - 1) * limit;

    const user = await User.findByPk(userId, {
      include: [
        {
          model: Student,
          as: 'student',
          required: true
        }
      ]
    });

    if (!user || !user.student) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'STUDENT_NOT_FOUND',
          message: 'Student record not found'
        }
      });
    }

    // Mock notifications
    const allNotifications = [
      {
        id: 1,
        type: 'grade_update',
        title: 'Điểm môn IT101 đã được cập nhật',
        content: 'Điểm cuối kỳ: 9.0',
        is_read: false,
        created_at: new Date('2025-12-20T14:30:00.000Z')
      },
      {
        id: 2,
        type: 'tuition_reminder',
        title: 'Nhắc nhở đóng học phí',
        content: 'Học phí kỳ 2/2025 sắp đến hạn (15/01/2026)',
        is_read: false,
        created_at: new Date('2025-12-15T09:00:00.000Z')
      },
      {
        id: 3,
        type: 'event',
        title: 'Ngày hội việc làm 2026',
        content: 'Sự kiện sẽ diễn ra vào ngày 20/01/2026',
        is_read: false,
        created_at: new Date('2025-12-10T10:00:00.000Z')
      },
      {
        id: 4,
        type: 'course_registration',
        title: 'Mở đăng ký môn học kỳ 2',
        content: 'Thời gian đăng ký: 01/01/2026 - 15/01/2026',
        is_read: true,
        created_at: new Date('2025-12-01T08:00:00.000Z')
      },
      {
        id: 5,
        type: 'announcement',
        title: 'Thông báo lịch thi cuối kỳ',
        content: 'Lịch thi đã được công bố trên hệ thống',
        is_read: true,
        created_at: new Date('2025-11-25T15:00:00.000Z')
      }
    ];

    // Apply filters
    let filteredNotifications = allNotifications;
    if (is_read !== undefined) {
      const isReadBool = is_read === 'true';
      filteredNotifications = filteredNotifications.filter(n => n.is_read === isReadBool);
    }

    const total = filteredNotifications.length;
    const unreadCount = allNotifications.filter(n => !n.is_read).length;
    const notifications = filteredNotifications.slice(offset, offset + parseInt(limit));

    logger.info(`Get notifications for student: ${user.student.student_code}`);

    res.json({
      success: true,
      data: {
        notifications,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          unread_count: unreadCount
        }
      }
    });
  } catch (error) {
    logger.error('Get notifications error:', error);
    next(error);
  }
};

module.exports = {
  getDocuments,
  downloadDocument,
  getMessages,
  markMessageAsRead,
  deleteMessage,
  submitFeedback,
  getEvents,
  registerForEvent,
  getProfile,
  updateProfile,
  uploadPhoto,
  getCourses,
  getGrades,
  getSchedule,
  getAttendance,
  getTuition,
  registerCourses,
  getNotifications
};
