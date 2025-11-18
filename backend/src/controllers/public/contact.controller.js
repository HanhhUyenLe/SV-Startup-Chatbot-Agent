/**
 * Contact Controller
 * Xử lý các API cho trang Liên hệ
 */

const { Sequelize } = require('sequelize');
const { sequelize } = require('../../config/database');
const apiResponse = require('../../utils/apiResponse');
const logger = require('../../config/logger');

/**
 * @api {post} /api/public/contact/submit Gửi form liên hệ
 * @apiName SubmitContactForm
 * @apiGroup Public - Contact
 * 
 * @apiBody {String} name Tên người liên hệ
 * @apiBody {String} email Email
 * @apiBody {String} [phone] Số điện thoại
 * @apiBody {String} subject Tiêu đề
 * @apiBody {String} message Nội dung
 * 
 * @apiSuccess {Object} data Thông tin đã submit
 */
exports.submitContactForm = async (req, res, next) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    logger.info('Submitting contact form', { name, email, subject });

    // Validation
    if (!name || !email || !subject || !message) {
      return apiResponse.validationError(res, [
        { field: 'required', message: 'Name, email, subject and message are required' }
      ]);
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return apiResponse.validationError(res, [
        { field: 'email', message: 'Invalid email format' }
      ]);
    }

    // Insert vào database
    const query = `
      INSERT INTO contact_submissions (name, email, phone, subject, message, status)
      VALUES (?, ?, ?, ?, ?, 'new')
    `;

    const [result] = await sequelize.query(query, {
      replacements: [name, email, phone || null, subject, message]
    });

    const submissionId = result;

    logger.info(`Contact form submitted successfully (ID: ${submissionId})`);

    return apiResponse.success(
      res,
      {
        id: submissionId,
        name,
        email,
        subject,
        message: 'Cảm ơn bạn đã liên hệ! Chúng tôi sẽ phản hồi trong vòng 24-48 giờ.'
      },
      'Contact form submitted successfully'
    );
  } catch (error) {
    logger.error('Error submitting contact form:', error);
    return apiResponse.serverError(res, 'Failed to submit contact form', error);
  }
};

/**
 * @api {get} /api/public/contact/info Lấy thông tin liên hệ
 * @apiName GetContactInfo
 * @apiGroup Public - Contact
 * 
 * @apiSuccess {Object} data Thông tin liên hệ của trường
 */
exports.getContactInfo = async (req, res, next) => {
  try {
    logger.info('Getting contact info');

    const query = `
      SELECT key_name, value
      FROM university_info
      WHERE key_name IN ('contact_address', 'contact_phone', 'contact_email')
    `;

    const [results] = await sequelize.query(query);

    const contactInfo = {};
    results.forEach(row => {
      contactInfo[row.key_name] = row.value;
    });

    return apiResponse.success(res, contactInfo, 'Contact info retrieved successfully');
  } catch (error) {
    logger.error('Error getting contact info:', error);
    return apiResponse.serverError(res, 'Failed to get contact info', error);
  }
};

/**
 * @api {get} /api/public/contact/status/:submissionId Kiểm tra trạng thái form
 * @apiName CheckSubmissionStatus
 * @apiGroup Public - Contact
 * 
 * @apiParam {Number} submissionId ID của form đã submit
 * 
 * @apiSuccess {Object} data Trạng thái xử lý
 */
exports.checkSubmissionStatus = async (req, res, next) => {
  try {
    const submissionId = parseInt(req.params.submissionId);

    if (isNaN(submissionId)) {
      return apiResponse.validationError(res, [
        { field: 'submissionId', message: 'Submission ID must be a number' }
      ]);
    }

    logger.info(`Checking submission status (ID: ${submissionId})`);

    const query = `
      SELECT 
        id, name, email, subject, status, admin_notes,
        created_at, resolved_at
      FROM contact_submissions
      WHERE id = ?
    `;

    const [submissions] = await sequelize.query(query, {
      replacements: [submissionId]
    });

    if (submissions.length === 0) {
      return apiResponse.notFound(res, 'Submission not found');
    }

    const submission = submissions[0];

    return apiResponse.success(
      res,
      submission,
      'Submission status retrieved successfully'
    );
  } catch (error) {
    logger.error('Error checking submission status:', error);
    return apiResponse.serverError(res, 'Failed to check submission status', error);
  }
};

/**
 * @api {get} /api/public/contact/faqs Lấy câu hỏi thường gặp
 * @apiName GetFAQs
 * @apiGroup Public - Contact
 * 
 * @apiSuccess {Array} data Danh sách FAQs
 */
exports.getFAQs = async (req, res, next) => {
  try {
    logger.info('Getting FAQs');

    // Hardcoded FAQs cho đến khi có bảng faqs trong database
    const faqs = [
      {
        category: 'Tuyển sinh',
        questions: [
          {
            question: 'Trường có những phương thức tuyển sinh nào?',
            answer: 'Trường có 4 phương thức chính: Xét tuyển kết quả thi THPT Quốc gia, xét tuyển học bạ, xét tuyển kết quả thi Đánh giá năng lực và xét tuyển thẳng. Bạn có thể xem chi tiết tại trang Tuyển sinh.'
          },
          {
            question: 'Điểm chuẩn năm nay là bao nhiêu?',
            answer: 'Điểm chuẩn thay đổi theo từng năm và từng ngành. Bạn có thể xem điểm chuẩn các năm gần nhất tại trang Tuyển sinh để tham khảo.'
          },
          {
            question: 'Hồ sơ đăng ký tuyển sinh gồm những gì?',
            answer: 'Hồ sơ bao gồm: Bằng tốt nghiệp THPT, học bạ THPT, giấy khai sinh, CMND/CCCD và 4 ảnh 3x4. Tất cả đều bản sao công chứng.'
          }
        ]
      },
      {
        category: 'Học phí',
        questions: [
          {
            question: 'Học phí một học kỳ là bao nhiêu?',
            answer: 'Học phí dao động từ 12-18 triệu đồng/học kỳ tùy theo ngành học. Bạn có thể liên hệ phòng Đào tạo để biết chính xác học phí của ngành mình quan tâm.'
          },
          {
            question: 'Có chính sách học bổng nào không?',
            answer: 'Có nhiều loại học bổng: Học bổng học tập (cho sinh viên điểm cao), học bổng khuyến khích (cho hoàn cảnh khó khăn) và học bổng doanh nghiệp từ các đối tác.'
          }
        ]
      },
      {
        category: 'Cơ sở vật chất',
        questions: [
          {
            question: 'Trường có ký túc xá không?',
            answer: 'Có, trường có ký túc xá hiện đại với phòng 4-6 người, đầy đủ tiện nghi. Giá thuê khoảng 500,000 - 800,000đ/tháng. Ưu tiên sinh viên xa nhà.'
          },
          {
            question: 'Thư viện mở cửa thời gian nào?',
            answer: 'Thư viện mở cửa từ 7h00 - 21h00 các ngày trong tuần và 8h00 - 17h00 vào cuối tuần. Sinh viên có thể mượn sách và sử dụng phòng đọc miễn phí.'
          }
        ]
      }
    ];

    return apiResponse.success(res, faqs, 'FAQs retrieved successfully');
  } catch (error) {
    logger.error('Error getting FAQs:', error);
    return apiResponse.serverError(res, 'Failed to get FAQs', error);
  }
};
