/**
 * ========================================
 * EVENT CONTROLLER
 * Student event viewing and registration
 * ========================================
 */

const Event = require('../models/event.model');
const EventRegistration = require('../models/event-registration.model');
const Student = require('../models/student.model');
const { Op } = require('sequelize');
const logger = require('../config/logger');

/**
 * @route   GET /api/students/events
 * @desc    Get all upcoming events
 * @query   category, status, month, year
 * @access  Private (Student)
 */
exports.getEvents = async (req, res) => {
  try {
    const { category, status, month, year } = req.query;
    
    const where = {};
    
    if (category) where.category = category;
    if (status) {
      where.status = status;
    } else {
      // Default: only upcoming and ongoing events
      where.status = { [Op.in]: ['upcoming', 'ongoing'] };
    }

    // Filter by month/year
    if (month && year) {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0);
      where.event_date = {
        [Op.between]: [startDate, endDate]
      };
    } else if (year) {
      const startDate = new Date(year, 0, 1);
      const endDate = new Date(year, 11, 31);
      where.event_date = {
        [Op.between]: [startDate, endDate]
      };
    }

    const events = await Event.findAll({
      where,
      order: [['event_date', 'ASC'], ['start_time', 'ASC']]
    });

    // Calculate days until event
    const today = new Date();
    const enrichedEvents = events.map(e => {
      const event = e.toJSON();
      const eventDate = new Date(event.event_date);
      const daysUntil = Math.ceil((eventDate - today) / (1000 * 60 * 60 * 24));
      
      return {
        ...event,
        days_until: daysUntil,
        is_today: daysUntil === 0,
        is_urgent: daysUntil <= 3 && daysUntil >= 0,
        is_full: event.max_participants && event.current_participants >= event.max_participants
      };
    });

    res.json({
      success: true,
      message: 'Events retrieved successfully',
      data: {
        events: enrichedEvents,
        total: enrichedEvents.length
      }
    });

  } catch (error) {
    logger.error('Get events error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve events',
      error: {
        code: 'EVENT_FETCH_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * @route   GET /api/students/events/calendar
 * @desc    Get events grouped by month
 * @query   year
 * @access  Private (Student)
 */
exports.getEventCalendar = async (req, res) => {
  try {
    const { year } = req.query;
    const currentYear = year ? parseInt(year) : new Date().getFullYear();

    const events = await Event.findAll({
      where: {
        status: { [Op.in]: ['upcoming', 'ongoing'] },
        event_date: {
          [Op.between]: [
            new Date(currentYear, 0, 1),
            new Date(currentYear, 11, 31)
          ]
        }
      },
      order: [['event_date', 'ASC']]
    });

    // Group by month
    const calendar = {};
    events.forEach(event => {
      const eventDate = new Date(event.event_date);
      const monthKey = `${eventDate.getFullYear()}-${String(eventDate.getMonth() + 1).padStart(2, '0')}`;
      
      if (!calendar[monthKey]) {
        calendar[monthKey] = {
          month: eventDate.getMonth() + 1,
          year: eventDate.getFullYear(),
          monthName: eventDate.toLocaleString('vi-VN', { month: 'long' }),
          events: []
        };
      }
      
      calendar[monthKey].events.push(event);
    });

    res.json({
      success: true,
      message: 'Event calendar retrieved',
      data: {
        year: currentYear,
        calendar: Object.values(calendar),
        total_months: Object.keys(calendar).length,
        total_events: events.length
      }
    });

  } catch (error) {
    logger.error('Get event calendar error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve calendar',
      error: {
        code: 'CALENDAR_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * @route   GET /api/students/events/:id
 * @desc    Get event details
 * @access  Private (Student)
 */
exports.getEventById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const event = await Event.findByPk(id);
    
    if (!event) {
      return res.status(404).json({
        success: false,
        error: { code: 'EVENT_NOT_FOUND', message: 'Event not found' }
      });
    }

    const eventData = event.toJSON();
    const today = new Date();
    const eventDate = new Date(event.event_date);
    const daysUntil = Math.ceil((eventDate - today) / (1000 * 60 * 60 * 24));
    
    // Check registration deadline
    const regDeadline = event.registration_deadline ? new Date(event.registration_deadline) : null;
    const canRegister = event.is_registration_required &&
                       event.status === 'upcoming' &&
                       (!event.max_participants || event.current_participants < event.max_participants) &&
                       (!regDeadline || regDeadline > today);

    res.json({
      success: true,
      message: 'Event details retrieved',
      data: {
        ...eventData,
        days_until: daysUntil,
        is_today: daysUntil === 0,
        is_urgent: daysUntil <= 3 && daysUntil >= 0,
        is_full: event.max_participants && event.current_participants >= event.max_participants,
        can_register: canRegister
      }
    });

  } catch (error) {
    logger.error('Get event error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve event',
      error: {
        code: 'EVENT_FETCH_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * @route   POST /api/students/events/:id/register
 * @desc    Register for event
 * @access  Private (Student)
 */
exports.registerForEvent = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id: eventId } = req.params;
    const { notes } = req.body;

    const student = await Student.findOne({ where: { user_id: userId } });
    if (!student) {
      return res.status(404).json({
        success: false,
        error: { code: 'STUDENT_NOT_FOUND', message: 'Student record not found' }
      });
    }

    const event = await Event.findByPk(eventId);
    if (!event) {
      return res.status(404).json({
        success: false,
        error: { code: 'EVENT_NOT_FOUND', message: 'Event not found' }
      });
    }

    if (!event.is_registration_required) {
      return res.status(400).json({
        success: false,
        error: { code: 'NO_REGISTRATION_NEEDED', message: 'This event does not require registration' }
      });
    }

    if (event.status !== 'upcoming') {
      return res.status(400).json({
        success: false,
        error: { code: 'EVENT_NOT_AVAILABLE', message: 'Event is not open for registration' }
      });
    }

    // Check deadline
    if (event.registration_deadline && new Date(event.registration_deadline) < new Date()) {
      return res.status(400).json({
        success: false,
        error: { code: 'DEADLINE_PASSED', message: 'Registration deadline has passed' }
      });
    }

    // Check already registered
    const existing = await EventRegistration.findOne({
      where: { student_id: student.id, event_id: eventId }
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        error: { 
          code: 'ALREADY_REGISTERED', 
          message: 'You have already registered for this event',
          registration_status: existing.status
        }
      });
    }

    // Check if full
    if (event.max_participants && event.current_participants >= event.max_participants) {
      return res.status(400).json({
        success: false,
        error: { code: 'EVENT_FULL', message: 'Event has reached maximum participants' }
      });
    }

    // Create registration
    const registration = await EventRegistration.create({
      student_id: student.id,
      event_id: eventId,
      notes: notes || null,
      status: 'registered'
    });

    // Update participant count
    await event.increment('current_participants', { by: 1 });

    res.status(201).json({
      success: true,
      message: 'Event registration successful',
      data: {
        registration_id: registration.id,
        event_title: event.title,
        event_date: event.event_date,
        status: registration.status
      }
    });

  } catch (error) {
    logger.error('Register event error:', error);
    
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({
        success: false,
        error: { code: 'ALREADY_REGISTERED', message: 'Already registered' }
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to register',
      error: {
        code: 'REGISTRATION_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * @route   GET /api/students/events/my-registrations
 * @desc    Get student's event registrations
 * @access  Private (Student)
 */
exports.getMyRegistrations = async (req, res) => {
  try {
    const userId = req.user.id;

    const student = await Student.findOne({ where: { user_id: userId } });
    if (!student) {
      return res.status(404).json({
        success: false,
        error: { code: 'STUDENT_NOT_FOUND', message: 'Student record not found' }
      });
    }

    const registrations = await EventRegistration.findAll({
      where: { student_id: student.id },
      include: [
        {
          model: Event,
          as: 'event',
          attributes: ['id', 'title', 'category', 'event_date', 'start_time', 'location', 'status']
        }
      ],
      order: [['registration_date', 'DESC']]
    });

    const grouped = {
      registered: [],
      attended: [],
      cancelled: []
    };

    registrations.forEach(reg => {
      if (reg.status === 'attended') {
        grouped.attended.push(reg);
      } else if (reg.status === 'cancelled') {
        grouped.cancelled.push(reg);
      } else {
        grouped.registered.push(reg);
      }
    });

    res.json({
      success: true,
      message: 'Registrations retrieved',
      data: {
        registrations,
        grouped,
        total: registrations.length
      }
    });

  } catch (error) {
    logger.error('Get registrations error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve registrations',
      error: {
        code: 'REGISTRATIONS_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * @route   DELETE /api/students/events/registrations/:id
 * @desc    Cancel event registration
 * @access  Private (Student)
 */
exports.cancelRegistration = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id: registrationId } = req.params;

    const student = await Student.findOne({ where: { user_id: userId } });
    if (!student) {
      return res.status(404).json({
        success: false,
        error: { code: 'STUDENT_NOT_FOUND', message: 'Student record not found' }
      });
    }

    const registration = await EventRegistration.findOne({
      where: { id: registrationId, student_id: student.id },
      include: [{ model: Event, as: 'event' }]
    });

    if (!registration) {
      return res.status(404).json({
        success: false,
        error: { code: 'REGISTRATION_NOT_FOUND', message: 'Registration not found' }
      });
    }

    if (registration.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        error: { code: 'ALREADY_CANCELLED', message: 'Registration already cancelled' }
      });
    }

    if (registration.status === 'attended') {
      return res.status(400).json({
        success: false,
        error: { code: 'CANNOT_CANCEL', message: 'Cannot cancel attended event' }
      });
    }

    registration.status = 'cancelled';
    await registration.save();

    // Decrease participant count
    await Event.decrement('current_participants', { 
      by: 1, 
      where: { id: registration.event_id }
    });

    res.json({
      success: true,
      message: 'Registration cancelled',
      data: {
        registration_id: registration.id,
        status: registration.status
      }
    });

  } catch (error) {
    logger.error('Cancel registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cancel',
      error: {
        code: 'CANCEL_ERROR',
        details: [error.message]
      }
    });
  }
};
