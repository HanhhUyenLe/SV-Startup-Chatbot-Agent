const { Op } = require('sequelize');
const { Instructor, User } = require('../../models');
const logger = require('../../config/logger');

/**
 * Controller: Instructors Management (Admin Only)
 * Handles all instructor-related operations for administrators
 */

/**
 * @desc    Get list of instructors with filters and pagination
 * @route   GET /api/admin/instructors
 * @access  Private/Admin
 */
exports.getInstructors = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      search = '',
      department = '',
      status = '',
      employment_type = '',
      degree = '',
      sort_by = 'created_at',
      sort_order = 'DESC'
    } = req.query;

    // Build where clause
    const where = {};
    
    if (status) {
      where.status = status;
    }
    
    if (employment_type) {
      where.employment_type = employment_type;
    }
    
    if (degree) {
      where.degree = degree;
    }
    
    if (department) {
      where.department = { [Op.like]: `%${department}%` };
    }

    // Search across multiple fields
    if (search) {
      where[Op.or] = [
        { instructor_code: { [Op.like]: `%${search}%` } },
        { department: { [Op.like]: `%${search}%` } },
        { office_location: { [Op.like]: `%${search}%` } }
      ];
    }

    // Calculate pagination
    const offset = (page - 1) * limit;

    // Fetch instructors with user details
    const { count, rows: instructors } = await Instructor.findAndCountAll({
      where,
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'email', 'full_name', 'role']
      }],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [[sort_by, sort_order]],
      distinct: true
    });

    // Mock: Add teaching statistics
    const instructorsWithStats = instructors.map(instructor => ({
      ...instructor.toJSON(),
      statistics: {
        total_courses: Math.floor(Math.random() * 5) + 1,
        total_students: Math.floor(Math.random() * 150) + 50,
        teaching_hours_weekly: Math.floor(Math.random() * 15) + 5,
        average_rating: (Math.random() * 2 + 3).toFixed(1) // 3.0 - 5.0
      }
    }));

    res.json({
      success: true,
      message: 'Instructors retrieved successfully',
      data: {
        instructors: instructorsWithStats,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          total_pages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    logger.error('Get instructors error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'FETCH_ERROR',
        message: 'Failed to retrieve instructors'
      }
    });
  }
};

/**
 * @desc    Get single instructor by ID
 * @route   GET /api/admin/instructors/:id
 * @access  Private/Admin
 */
exports.getInstructorById = async (req, res) => {
  try {
    const { id } = req.params;

    const instructor = await Instructor.findByPk(id, {
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'email', 'full_name', 'role']
      }]
    });

    if (!instructor) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Instructor not found'
        }
      });
    }

    // Mock: Add detailed statistics
    const instructorData = {
      ...instructor.toJSON(),
      statistics: {
        total_courses: 3,
        total_students: 125,
        teaching_hours_weekly: 12,
        average_rating: 4.5,
        courses_this_semester: 2,
        publications_count: instructor.publications ? instructor.publications.length : 0
      },
      assigned_courses: [
        { id: 1, code: 'CS101', name: 'Introduction to Programming', students: 45 },
        { id: 2, code: 'CS201', name: 'Data Structures', students: 40 },
        { id: 3, code: 'CS301', name: 'Algorithms', students: 40 }
      ]
    };

    res.json({
      success: true,
      message: 'Instructor details retrieved successfully',
      data: instructorData
    });
  } catch (error) {
    logger.error('Get instructor by ID error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'FETCH_ERROR',
        message: 'Failed to retrieve instructor details'
      }
    });
  }
};

/**
 * @desc    Create new instructor
 * @route   POST /api/admin/instructors
 * @access  Private/Admin
 */
exports.createInstructor = async (req, res) => {
  try {
    const {
      user_id,
      instructor_code,
      department,
      specialization,
      degree,
      employment_type,
      office_location,
      office_hours,
      phone,
      bio,
      research_interests,
      teaching_experience_years
    } = req.body;

    // Check if user exists
    const user = await User.findByPk(user_id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'USER_NOT_FOUND',
          message: 'User not found'
        }
      });
    }

    // Check if instructor code already exists
    const existingInstructor = await Instructor.findOne({
      where: {
        [Op.or]: [
          { instructor_code },
          { user_id }
        ]
      }
    });

    if (existingInstructor) {
      return res.status(409).json({
        success: false,
        error: {
          code: 'ALREADY_EXISTS',
          message: 'Instructor code or user already exists'
        }
      });
    }

    // Create instructor
    const instructor = await Instructor.create({
      user_id,
      instructor_code,
      department,
      specialization: specialization || [],
      degree: degree || 'bachelor',
      employment_type: employment_type || 'full-time',
      office_location,
      office_hours,
      phone,
      bio,
      research_interests,
      teaching_experience_years: teaching_experience_years || 0,
      status: 'active'
    });

    // Fetch with user details
    const instructorWithUser = await Instructor.findByPk(instructor.id, {
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'email', 'full_name', 'role']
      }]
    });

    res.status(201).json({
      success: true,
      message: 'Instructor created successfully',
      data: instructorWithUser
    });
  } catch (error) {
    logger.error('Create instructor error:', error);
    
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({
        success: false,
        error: {
          code: 'DUPLICATE_ENTRY',
          message: 'Instructor code or user already exists'
        }
      });
    }

    res.status(500).json({
      success: false,
      error: {
        code: 'CREATE_ERROR',
        message: 'Failed to create instructor'
      }
    });
  }
};

/**
 * @desc    Update instructor
 * @route   PUT /api/admin/instructors/:id
 * @access  Private/Admin
 */
exports.updateInstructor = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const instructor = await Instructor.findByPk(id);

    if (!instructor) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Instructor not found'
        }
      });
    }

    // Don't allow updating user_id or instructor_code
    delete updateData.user_id;
    delete updateData.instructor_code;

    // Update instructor
    await instructor.update(updateData);

    // Fetch updated instructor with user
    const updatedInstructor = await Instructor.findByPk(id, {
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'email', 'full_name', 'role']
      }]
    });

    res.json({
      success: true,
      message: 'Instructor updated successfully',
      data: updatedInstructor
    });
  } catch (error) {
    logger.error('Update instructor error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'UPDATE_ERROR',
        message: 'Failed to update instructor'
      }
    });
  }
};

/**
 * @desc    Delete instructor
 * @route   DELETE /api/admin/instructors/:id
 * @access  Private/Admin
 */
exports.deleteInstructor = async (req, res) => {
  try {
    const { id } = req.params;

    const instructor = await Instructor.findByPk(id);

    if (!instructor) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Instructor not found'
        }
      });
    }

    // Mock: Check for active course assignments
    const hasActiveCourses = Math.random() > 0.7; // 30% chance of having active courses

    if (hasActiveCourses) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'HAS_ACTIVE_COURSES',
          message: 'Cannot delete instructor with active course assignments'
        }
      });
    }

    // Soft delete: Set status to inactive
    await instructor.update({ status: 'inactive' });

    res.json({
      success: true,
      message: 'Instructor deleted successfully',
      data: {
        id: instructor.id,
        instructor_code: instructor.instructor_code
      }
    });
  } catch (error) {
    logger.error('Delete instructor error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'DELETE_ERROR',
        message: 'Failed to delete instructor'
      }
    });
  }
};

/**
 * @desc    Get instructor's assigned courses
 * @route   GET /api/admin/instructors/:id/courses
 * @access  Private/Admin
 */
exports.getInstructorCourses = async (req, res) => {
  try {
    const { id } = req.params;
    const { semester } = req.query;

    const instructor = await Instructor.findByPk(id);

    if (!instructor) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Instructor not found'
        }
      });
    }

    // Mock: Assigned courses
    const courses = [
      {
        id: 1,
        code: 'CS101',
        name: 'Introduction to Programming',
        credits: 3,
        semester: 'Fall 2025',
        students_enrolled: 45,
        schedule: [
          { day: 'Monday', time: '08:00-10:00', room: 'A301' },
          { day: 'Wednesday', time: '08:00-10:00', room: 'A301' }
        ]
      },
      {
        id: 2,
        code: 'CS201',
        name: 'Data Structures',
        credits: 4,
        semester: 'Fall 2025',
        students_enrolled: 40,
        schedule: [
          { day: 'Tuesday', time: '10:00-12:00', room: 'B201' },
          { day: 'Thursday', time: '10:00-12:00', room: 'B201' }
        ]
      },
      {
        id: 3,
        code: 'CS301',
        name: 'Algorithms',
        credits: 4,
        semester: 'Fall 2025',
        students_enrolled: 40,
        schedule: [
          { day: 'Friday', time: '13:00-15:00', room: 'C101' }
        ]
      }
    ];

    // Filter by semester if provided
    const filteredCourses = semester 
      ? courses.filter(c => c.semester === semester)
      : courses;

    res.json({
      success: true,
      message: 'Instructor courses retrieved successfully',
      data: {
        instructor: {
          id: instructor.id,
          instructor_code: instructor.instructor_code,
          name: instructor.user?.full_name
        },
        courses: filteredCourses,
        summary: {
          total_courses: filteredCourses.length,
          total_students: filteredCourses.reduce((sum, c) => sum + c.students_enrolled, 0),
          total_credits: filteredCourses.reduce((sum, c) => sum + c.credits, 0)
        }
      }
    });
  } catch (error) {
    logger.error('Get instructor courses error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'FETCH_ERROR',
        message: 'Failed to retrieve instructor courses'
      }
    });
  }
};

/**
 * @desc    Get instructor's teaching schedule
 * @route   GET /api/admin/instructors/:id/schedule
 * @access  Private/Admin
 */
exports.getInstructorSchedule = async (req, res) => {
  try {
    const { id } = req.params;
    const { week } = req.query;

    const instructor = await Instructor.findByPk(id, {
      include: [{
        model: User,
        as: 'user',
        attributes: ['full_name']
      }]
    });

    if (!instructor) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Instructor not found'
        }
      });
    }

    // Mock: Weekly teaching schedule
    const schedule = [
      {
        day: 'Monday',
        slots: [
          { time: '08:00-10:00', course: 'CS101', room: 'A301', students: 45 },
          { time: '14:00-16:00', course: 'Office Hours', room: 'Staff Room 205', students: 0 }
        ]
      },
      {
        day: 'Tuesday',
        slots: [
          { time: '10:00-12:00', course: 'CS201', room: 'B201', students: 40 }
        ]
      },
      {
        day: 'Wednesday',
        slots: [
          { time: '08:00-10:00', course: 'CS101', room: 'A301', students: 45 }
        ]
      },
      {
        day: 'Thursday',
        slots: [
          { time: '10:00-12:00', course: 'CS201', room: 'B201', students: 40 },
          { time: '14:00-16:00', course: 'Office Hours', room: 'Staff Room 205', students: 0 }
        ]
      },
      {
        day: 'Friday',
        slots: [
          { time: '13:00-15:00', course: 'CS301', room: 'C101', students: 40 }
        ]
      }
    ];

    const totalHours = schedule.reduce((sum, day) => 
      sum + day.slots.reduce((daySum, slot) => {
        if (slot.course !== 'Office Hours') {
          const [start, end] = slot.time.split('-');
          const hours = parseInt(end.split(':')[0]) - parseInt(start.split(':')[0]);
          return daySum + hours;
        }
        return daySum;
      }, 0), 0
    );

    res.json({
      success: true,
      message: 'Instructor schedule retrieved successfully',
      data: {
        instructor: {
          id: instructor.id,
          name: instructor.user?.full_name,
          instructor_code: instructor.instructor_code
        },
        schedule,
        summary: {
          total_teaching_hours: totalHours,
          total_courses: 3,
          busiest_day: 'Monday'
        }
      }
    });
  } catch (error) {
    logger.error('Get instructor schedule error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'FETCH_ERROR',
        message: 'Failed to retrieve instructor schedule'
      }
    });
  }
};

/**
 * @desc    Get instructor statistics
 * @route   GET /api/admin/instructors/:id/statistics
 * @access  Private/Admin
 */
exports.getInstructorStatistics = async (req, res) => {
  try {
    const { id } = req.params;

    const instructor = await Instructor.findByPk(id, {
      include: [{
        model: User,
        as: 'user',
        attributes: ['full_name']
      }]
    });

    if (!instructor) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Instructor not found'
        }
      });
    }

    // Mock: Comprehensive statistics
    const statistics = {
      teaching: {
        current_courses: 3,
        total_students: 125,
        teaching_hours_weekly: 12,
        teaching_hours_total: instructor.teaching_experience_years * 40 * 12 // years * weeks * hours
      },
      performance: {
        average_rating: 4.5,
        student_satisfaction: '92%',
        course_completion_rate: '95%',
        on_time_grade_submission: '98%'
      },
      academic: {
        degree: instructor.degree,
        publications: instructor.publications ? instructor.publications.length : 0,
        conferences_attended: Math.floor(Math.random() * 10) + 5,
        research_projects: Math.floor(Math.random() * 5) + 1
      },
      trends: {
        student_count_trend: [100, 110, 115, 120, 125], // Last 5 semesters
        rating_trend: [4.2, 4.3, 4.4, 4.5, 4.5], // Last 5 semesters
        course_load_trend: [2, 3, 3, 3, 3] // Last 5 semesters
      }
    };

    res.json({
      success: true,
      message: 'Instructor statistics retrieved successfully',
      data: {
        instructor: {
          id: instructor.id,
          name: instructor.user?.full_name,
          instructor_code: instructor.instructor_code,
          department: instructor.department
        },
        statistics
      }
    });
  } catch (error) {
    logger.error('Get instructor statistics error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'FETCH_ERROR',
        message: 'Failed to retrieve instructor statistics'
      }
    });
  }
};

/**
 * @desc    Batch update instructors
 * @route   PATCH /api/admin/instructors/batch
 * @access  Private/Admin
 */
exports.batchUpdateInstructors = async (req, res) => {
  try {
    const { instructor_ids, updates } = req.body;

    if (!instructor_ids || !Array.isArray(instructor_ids) || instructor_ids.length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_INPUT',
          message: 'instructor_ids must be a non-empty array'
        }
      });
    }

    // Don't allow updating critical fields
    delete updates.user_id;
    delete updates.instructor_code;

    const results = {
      success: [],
      failed: []
    };

    for (const id of instructor_ids) {
      try {
        const instructor = await Instructor.findByPk(id);
        if (instructor) {
          await instructor.update(updates);
          results.success.push({
            id,
            instructor_code: instructor.instructor_code
          });
        } else {
          results.failed.push({
            id,
            reason: 'Instructor not found'
          });
        }
      } catch (error) {
        results.failed.push({
          id,
          reason: error.message
        });
      }
    }

    res.json({
      success: true,
      message: `Successfully updated ${results.success.length} out of ${instructor_ids.length} instructors`,
      data: results
    });
  } catch (error) {
    logger.error('Batch update instructors error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'BATCH_UPDATE_ERROR',
        message: 'Failed to batch update instructors'
      }
    });
  }
};

/**
 * @desc    Assign course to instructor
 * @route   POST /api/admin/instructors/:id/assign-course
 * @access  Private/Admin
 */
exports.assignCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const { course_id, semester } = req.body;

    const instructor = await Instructor.findByPk(id);

    if (!instructor) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Instructor not found'
        }
      });
    }

    // Mock: Check if course exists (in real app, query Course model)
    if (!course_id) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_COURSE',
          message: 'Course ID is required'
        }
      });
    }

    // Mock: Check for schedule conflicts
    const hasConflict = Math.random() > 0.8; // 20% chance of conflict

    if (hasConflict) {
      return res.status(409).json({
        success: false,
        error: {
          code: 'SCHEDULE_CONFLICT',
          message: 'Instructor has a schedule conflict with this course'
        }
      });
    }

    // Mock: Create course assignment
    const assignment = {
      instructor_id: id,
      course_id,
      semester: semester || 'Fall 2025',
      assigned_at: new Date(),
      status: 'active'
    };

    res.status(201).json({
      success: true,
      message: 'Course assigned to instructor successfully',
      data: {
        assignment,
        instructor: {
          id: instructor.id,
          instructor_code: instructor.instructor_code,
          name: instructor.user?.full_name
        }
      }
    });
  } catch (error) {
    logger.error('Assign course error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'ASSIGNMENT_ERROR',
        message: 'Failed to assign course to instructor'
      }
    });
  }
};
