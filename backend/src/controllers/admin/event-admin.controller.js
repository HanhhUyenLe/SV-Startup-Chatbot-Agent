/**
 * Admin Event Controller
 * Quản lý sự kiện: CRUD + đăng ký
 */
const { Op } = require('sequelize');
const Event = require('../../models/event.model');
const EventRegistration = require('../../models/event-registration.model');
const Student = require('../../models/student.model');
const User = require('../../models/user.model');
const logger = require('../../config/logger');

/**
 * GET /api/admin/events
 * Query: status, category, month, year, search
 */
exports.listEvents = async (req, res) => {
  try {
    const { status, category, month, year, search } = req.query;

    const where = {};
    if (status) where.status = status;
    if (category) where.category = category;
    if (month && year) {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0);
      where.event_date = { [Op.between]: [startDate, endDate] };
    } else if (year) {
      const startDate = new Date(year, 0, 1);
      const endDate = new Date(year, 11, 31);
      where.event_date = { [Op.between]: [startDate, endDate] };
    }
    if (search) {
      where[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { organizer: { [Op.like]: `%${search}%` } },
        { location: { [Op.like]: `%${search}%` } }
      ];
    }

    const events = await Event.findAll({
      where,
      order: [
        ['status', 'DESC'],
        ['event_date', 'ASC'],
        ['start_time', 'ASC']
      ]
    });

    res.json({
      success: true,
      message: 'Danh sách sự kiện',
      data: events
    });
  } catch (error) {
    logger.error('Admin list events error:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể tải danh sách sự kiện',
      error: { code: 'ADMIN_EVENT_LIST_ERROR', details: [error.message] }
    });
  }
};

/**
 * GET /api/admin/events/:id
 * Chi tiết sự kiện + số đăng ký
 */
exports.getEventDetail = async (req, res) => {
  try {
    const { id } = req.params;

    const event = await Event.findByPk(id, {
      include: [
        {
          model: EventRegistration,
          as: 'registrations',
          attributes: ['id', 'status', 'student_id', 'registration_date', 'check_in_time']
        }
      ]
    });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sự kiện',
        error: { code: 'EVENT_NOT_FOUND' }
      });
    }

    res.json({
      success: true,
      message: 'Chi tiết sự kiện',
      data: event
    });
  } catch (error) {
    logger.error('Admin get event detail error:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể tải chi tiết sự kiện',
      error: { code: 'ADMIN_EVENT_DETAIL_ERROR', details: [error.message] }
    });
  }
};

/**
 * POST /api/admin/events
 * Tạo sự kiện
 */
exports.createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      organizer,
      speaker,
      location,
      event_date,
      start_time,
      end_time,
      max_participants,
      registration_deadline,
      status = 'upcoming',
      is_registration_required = true,
      image_url,
      benefits,
      requirements,
      contact_email,
      contact_phone
    } = req.body;

    if (!title || !category || !location || !event_date || !start_time) {
      return res.status(400).json({
        success: false,
        message: 'Thiếu thông tin bắt buộc',
        error: { code: 'INVALID_INPUT' }
      });
    }

    const event = await Event.create({
      title,
      description: description || null,
      category,
      organizer: organizer || null,
      speaker: speaker || null,
      location,
      event_date,
      start_time,
      end_time: end_time || null,
      max_participants: max_participants || null,
      registration_deadline: registration_deadline || null,
      status,
      is_registration_required,
      image_url: image_url || null,
      benefits: benefits || null,
      requirements: requirements || null,
      contact_email: contact_email || null,
      contact_phone: contact_phone || null
    });

    res.status(201).json({
      success: true,
      message: 'Tạo sự kiện thành công',
      data: event
    });
  } catch (error) {
    logger.error('Admin create event error:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể tạo sự kiện',
      error: { code: 'ADMIN_EVENT_CREATE_ERROR', details: [error.message] }
    });
  }
};

/**
 * PUT /api/admin/events/:id
 * Cập nhật sự kiện
 */
exports.updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body;

    const event = await Event.findByPk(id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sự kiện',
        error: { code: 'EVENT_NOT_FOUND' }
      });
    }

    const fields = [
      'title',
      'description',
      'category',
      'organizer',
      'speaker',
      'location',
      'event_date',
      'start_time',
      'end_time',
      'max_participants',
      'current_participants',
      'registration_deadline',
      'status',
      'is_registration_required',
      'image_url',
      'benefits',
      'requirements',
      'contact_email',
      'contact_phone'
    ];

    fields.forEach((field) => {
      if (body[field] !== undefined) {
        event[field] = body[field];
      }
    });

    await event.save();

    res.json({
      success: true,
      message: 'Cập nhật sự kiện thành công',
      data: event
    });
  } catch (error) {
    logger.error('Admin update event error:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể cập nhật sự kiện',
      error: { code: 'ADMIN_EVENT_UPDATE_ERROR', details: [error.message] }
    });
  }
};

/**
 * DELETE /api/admin/events/:id
 * Xóa sự kiện (chặn nếu đã có đăng ký)
 */
exports.deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;

    const event = await Event.findByPk(id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sự kiện',
        error: { code: 'EVENT_NOT_FOUND' }
      });
    }

    const regCount = await EventRegistration.count({ where: { event_id: id } });
    if (regCount > 0) {
      return res.status(409).json({
        success: false,
        message: 'Sự kiện đã có người đăng ký, không thể xóa',
        error: { code: 'EVENT_HAS_REGISTRATIONS', details: [`${regCount} registrations found`] }
      });
    }

    await event.destroy();

    res.json({
      success: true,
      message: 'Đã xóa sự kiện'
    });
  } catch (error) {
    logger.error('Admin delete event error:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể xóa sự kiện',
      error: { code: 'ADMIN_EVENT_DELETE_ERROR', details: [error.message] }
    });
  }
};

/**
 * GET /api/admin/events/registrations
 * Query: status, event_id, search (student)
 */
exports.listRegistrations = async (req, res) => {
  try {
    const { status, event_id, search } = req.query;

    const where = {};
    if (status) where.status = status;
    if (event_id) where.event_id = event_id;

    const studentWhere = {};
    if (search) {
      studentWhere[Op.or] = [
        { student_code: { [Op.like]: `%${search}%` } },
        { '$user.email$': { [Op.like]: `%${search}%` } },
        { '$user.full_name$': { [Op.like]: `%${search}%` } }
      ];
    }

    const registrations = await EventRegistration.findAll({
      where,
      include: [
        {
          model: Event,
          as: 'event',
          attributes: ['id', 'title', 'event_date', 'start_time', 'status']
        },
        {
          model: Student,
          as: 'student',
          attributes: ['id', 'student_code'],
          where: studentWhere,
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['full_name', 'email']
            }
          ]
        }
      ],
      order: [['registration_date', 'DESC']]
    });

    res.json({
      success: true,
      message: 'Danh sách đăng ký sự kiện',
      data: registrations
    });
  } catch (error) {
    logger.error('Admin list event registrations error:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể tải danh sách đăng ký',
      error: { code: 'ADMIN_EVENT_REG_LIST_ERROR', details: [error.message] }
    });
  }
};

/**
 * PATCH /api/admin/events/registrations/:id
 * body: status, check_in_time, notes
 */
exports.updateRegistration = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, check_in_time, notes } = req.body;

    const registration = await EventRegistration.findByPk(id, { include: [{ model: Event, as: 'event' }] });
    if (!registration) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy đăng ký',
        error: { code: 'REGISTRATION_NOT_FOUND' }
      });
    }

    const prevStatus = registration.status;

    if (status) registration.status = status;
    if (check_in_time !== undefined) registration.check_in_time = check_in_time;
    if (notes !== undefined) registration.notes = notes;

    await registration.save();

    // Nếu chuyển sang cancelled từ registered => giảm số lượng
    if (registration.event && prevStatus === 'registered' && status === 'cancelled') {
      await Event.decrement('current_participants', { by: 1, where: { id: registration.event_id } });
    }

    res.json({
      success: true,
      message: 'Cập nhật đăng ký thành công',
      data: registration
    });
  } catch (error) {
    logger.error('Admin update event registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể cập nhật đăng ký',
      error: { code: 'ADMIN_EVENT_REG_UPDATE_ERROR', details: [error.message] }
    });
  }
};

