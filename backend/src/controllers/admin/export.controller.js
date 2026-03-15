/**
 * Admin Export Controller
 * Handles export functionality for admin reports (Excel, PDF)
 */

const ExcelJS = require('exceljs');
const { Op } = require('sequelize');
const { 
  Student, 
  User,
  Major,
  Faculty,
  Course,
  StudentGrade,
  Tuition,
  Scholarship,
  ScholarshipApplication,
  Event,
  EventRegistration,
  AttendanceRecord
} = require('../../models');
const logger = require('../../config/logger');

/**
 * Export all students to Excel
 * GET /api/admin/export/students
 */
exports.exportStudents = async (req, res) => {
  try {
    const { status, major_id, enrollment_year } = req.query;

    // Build where clause
    const where = {};
    if (status) where.status = status;
    if (enrollment_year) where.enrollment_year = enrollment_year;

    const students = await Student.findAll({
      where,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['full_name', 'email']
        },
        {
          model: Major,
          as: 'major',
          attributes: ['name', 'code'],
          include: [{
            model: Faculty,
            as: 'faculty',
            attributes: ['name']
          }]
        }
      ],
      order: [['student_code', 'ASC']]
    });

    // Create Excel workbook
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Danh sách sinh viên');

    // Add title
    worksheet.mergeCells('A1:J1');
    worksheet.getCell('A1').value = 'DANH SÁCH SINH VIÊN';
    worksheet.getCell('A1').font = { size: 16, bold: true };
    worksheet.getCell('A1').alignment = { horizontal: 'center' };

    // Add export date
    worksheet.mergeCells('A2:J2');
    worksheet.getCell('A2').value = `Xuất ngày: ${new Date().toLocaleDateString('vi-VN')}`;
    worksheet.getCell('A2').alignment = { horizontal: 'center' };

    worksheet.addRow([]); // Empty row

    // Add headers
    const headerRow = worksheet.addRow([
      'STT',
      'Mã sinh viên',
      'Họ tên',
      'Email',
      'Khoa',
      'Chuyên ngành',
      'Năm nhập học',
      'GPA',
      'Số điện thoại',
      'Trạng thái'
    ]);

    headerRow.font = { bold: true };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' }
    };

    // Add data rows
    students.forEach((student, index) => {
      const statusMap = {
        active: 'Đang học',
        inactive: 'Ngừng học',
        graduated: 'Đã tốt nghiệp',
        suspended: 'Tạm ngừng'
      };

      worksheet.addRow([
        index + 1,
        student.student_code,
        student.user.full_name,
        student.user.email,
        student.major?.faculty?.name || '',
        student.major?.name || '',
        student.enrollment_year,
        student.gpa || '',
        student.phone || '',
        statusMap[student.status] || student.status
      ]);
    });

    // Auto-fit columns
    worksheet.columns.forEach(column => {
      let maxLength = 0;
      column.eachCell({ includeEmpty: true }, cell => {
        const columnLength = cell.value ? cell.value.toString().length : 10;
        if (columnLength > maxLength) {
          maxLength = columnLength;
        }
      });
      column.width = maxLength < 10 ? 10 : maxLength + 2;
    });

    // Generate buffer and send
    const buffer = await workbook.xlsx.writeBuffer();
    
    res.writeHead(200, {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename=danh-sach-sinh-vien-${Date.now()}.xlsx`,
      'Content-Length': buffer.length
    });
    res.end(buffer);

    logger.info(`Admin exported ${students.length} students - ${buffer.length} bytes`);
  } catch (error) {
    logger.error('Export students error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'EXPORT_ERROR',
        message: error.message
      }
    });
  }
};

/**
 * Export grade report to Excel
 * GET /api/admin/export/grades
 */
exports.exportGrades = async (req, res) => {
  try {
    const { course_id, semester, academic_year } = req.query;

    const where = {};
    if (course_id) where.course_id = course_id;
    if (semester) where.semester = semester;
    if (academic_year) where.academic_year = academic_year;

    const grades = await StudentGrade.findAll({
      where,
      include: [
        {
          model: Student,
          as: 'student',
          include: [{
            model: User,
            as: 'user',
            attributes: ['full_name']
          }],
          attributes: ['student_code']
        },
        {
          model: Course,
          as: 'course',
          attributes: ['code', 'name']
        }
      ],
      order: [['course_id', 'ASC'], ['student_id', 'ASC']]
    });

    // Create Excel workbook
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Bảng điểm');

    // Add title
    worksheet.mergeCells('A1:I1');
    worksheet.getCell('A1').value = 'BÁO CÁO KẾT QUẢ HỌC TẬP';
    worksheet.getCell('A1').font = { size: 16, bold: true };
    worksheet.getCell('A1').alignment = { horizontal: 'center' };

    // Add semester info
    worksheet.mergeCells('A2:I2');
    worksheet.getCell('A2').value = `Học kỳ ${semester || '...'} - Năm học ${academic_year || '...'}`;
    worksheet.getCell('A2').alignment = { horizontal: 'center' };

    worksheet.addRow([]); // Empty row

    // Add headers
    const headerRow = worksheet.addRow([
      'STT',
      'Mã sinh viên',
      'Họ tên',
      'Mã môn',
      'Tên môn',
      'Điểm GK',
      'Điểm CK',
      'Điểm TK',
      'Xếp loại',
      'Kết quả'
    ]);

    headerRow.font = { bold: true };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' }
    };

    // Add data rows
    grades.forEach((grade, index) => {
      worksheet.addRow([
        index + 1,
        grade.student.student_code,
        grade.student.user.full_name,
        grade.course.code,
        grade.course.name,
        grade.midterm_score || '',
        grade.final_score || '',
        grade.overall_score,
        grade.letter_grade,
        grade.status === 'passed' ? 'Đạt' : 'Không đạt'
      ]);
    });

    // Auto-fit columns
    worksheet.columns.forEach(column => {
      let maxLength = 0;
      column.eachCell({ includeEmpty: true }, cell => {
        const columnLength = cell.value ? cell.value.toString().length : 10;
        if (columnLength > maxLength) {
          maxLength = columnLength;
        }
      });
      column.width = maxLength < 10 ? 10 : maxLength + 2;
    });

    // Generate buffer and send
    const buffer = await workbook.xlsx.writeBuffer();
    
    res.writeHead(200, {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename=bao-cao-diem-${Date.now()}.xlsx`,
      'Content-Length': buffer.length
    });
    res.end(buffer);

    logger.info(`Admin exported ${grades.length} grade records - ${buffer.length} bytes`);
  } catch (error) {
    logger.error('Export grades error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'EXPORT_ERROR',
        message: error.message
      }
    });
  }
};

/**
 * Export tuition report to Excel
 * GET /api/admin/export/tuition
 */
exports.exportTuition = async (req, res) => {
  try {
    const { semester, academic_year, status } = req.query;

    const where = {};
    if (semester) where.semester = semester;
    if (academic_year) where.academic_year = academic_year;
    if (status) where.status = status;

    const tuitions = await Tuition.findAll({
      where,
      include: [
        {
          model: Student,
          as: 'student',
          include: [{
            model: User,
            as: 'user',
            attributes: ['full_name', 'email']
          }],
          attributes: ['student_code']
        }
      ],
      order: [['student_id', 'ASC']]
    });

    // Create Excel workbook
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Học phí');

    // Add title
    worksheet.mergeCells('A1:H1');
    worksheet.getCell('A1').value = 'BÁO CÁO HỌC PHÍ';
    worksheet.getCell('A1').font = { size: 16, bold: true };
    worksheet.getCell('A1').alignment = { horizontal: 'center' };

    // Add semester info
    worksheet.mergeCells('A2:H2');
    worksheet.getCell('A2').value = `Học kỳ ${semester || '...'} - Năm học ${academic_year || '...'}`;
    worksheet.getCell('A2').alignment = { horizontal: 'center' };

    worksheet.addRow([]); // Empty row

    // Add headers
    const headerRow = worksheet.addRow([
      'STT',
      'Mã SV',
      'Họ tên',
      'Tổng học phí',
      'Đã đóng',
      'Còn nợ',
      'Hạn đóng',
      'Trạng thái'
    ]);

    headerRow.font = { bold: true };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' }
    };

    // Add data rows
    let totalAmount = 0;
    let totalPaid = 0;
    let totalDebt = 0;

    tuitions.forEach((tuition, index) => {
      const remaining = parseFloat(tuition.total_amount) - parseFloat(tuition.paid_amount);
      
      totalAmount += parseFloat(tuition.total_amount);
      totalPaid += parseFloat(tuition.paid_amount);
      totalDebt += remaining;

      const statusMap = {
        unpaid: 'Chưa đóng',
        partial: 'Đóng 1 phần',
        paid: 'Đã đóng',
        overdue: 'Quá hạn'
      };

      worksheet.addRow([
        index + 1,
        tuition.student.student_code,
        tuition.student.user.full_name,
        parseFloat(tuition.total_amount).toLocaleString('vi-VN'),
        parseFloat(tuition.paid_amount).toLocaleString('vi-VN'),
        remaining.toLocaleString('vi-VN'),
        new Date(tuition.due_date).toLocaleDateString('vi-VN'),
        statusMap[tuition.status] || tuition.status
      ]);
    });

    // Add summary row
    worksheet.addRow([]); // Empty row
    const summaryRow = worksheet.addRow([
      '',
      '',
      'TỔNG CỘNG:',
      totalAmount.toLocaleString('vi-VN'),
      totalPaid.toLocaleString('vi-VN'),
      totalDebt.toLocaleString('vi-VN'),
      '',
      ''
    ]);

    summaryRow.font = { bold: true };
    summaryRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFFFF0C0' }
    };

    // Auto-fit columns
    worksheet.columns.forEach(column => {
      let maxLength = 0;
      column.eachCell({ includeEmpty: true }, cell => {
        const columnLength = cell.value ? cell.value.toString().length : 10;
        if (columnLength > maxLength) {
          maxLength = columnLength;
        }
      });
      column.width = maxLength < 10 ? 10 : maxLength + 2;
    });

    // Generate buffer and send
    const buffer = await workbook.xlsx.writeBuffer();
    
    res.writeHead(200, {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename=bao-cao-hoc-phi-${Date.now()}.xlsx`,
      'Content-Length': buffer.length
    });
    res.end(buffer);

    logger.info(`Admin exported tuition report: ${tuitions.length} records - ${buffer.length} bytes`);
  } catch (error) {
    logger.error('Export tuition error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'EXPORT_ERROR',
        message: error.message
      }
    });
  }
};

/**
 * Export scholarship applications to Excel
 * GET /api/admin/export/scholarships
 */
exports.exportScholarships = async (req, res) => {
  try {
    const { scholarship_id, status, academic_year } = req.query;

    const where = {};
    if (scholarship_id) where.scholarship_id = scholarship_id;
    if (status) where.status = status;

    const applications = await ScholarshipApplication.findAll({
      where,
      include: [
        {
          model: Student,
          as: 'student',
          include: [{
            model: User,
            as: 'user',
            attributes: ['full_name', 'email']
          }],
          attributes: ['student_code', 'gpa']
        },
        {
          model: Scholarship,
          as: 'scholarship',
          attributes: ['name', 'amount', 'academic_year']
        }
      ],
      order: [['created_at', 'DESC']]
    });

    // Create Excel workbook
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Học bổng');

    // Add title
    worksheet.mergeCells('A1:H1');
    worksheet.getCell('A1').value = 'DANH SÁCH ĐĂNG KÝ HỌC BỔNG';
    worksheet.getCell('A1').font = { size: 16, bold: true };
    worksheet.getCell('A1').alignment = { horizontal: 'center' };

    worksheet.addRow([]); // Empty row

    // Add headers
    const headerRow = worksheet.addRow([
      'STT',
      'Mã SV',
      'Họ tên',
      'Học bổng',
      'Số tiền',
      'GPA',
      'Ngày nộp',
      'Trạng thái'
    ]);

    headerRow.font = { bold: true };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' }
    };

    // Add data rows
    applications.forEach((app, index) => {
      const statusMap = {
        pending: 'Chờ duyệt',
        approved: 'Đã duyệt',
        rejected: 'Từ chối',
        awarded: 'Đã trao'
      };

      worksheet.addRow([
        index + 1,
        app.student.student_code,
        app.student.user.full_name,
        app.scholarship.name,
        parseFloat(app.scholarship.amount).toLocaleString('vi-VN'),
        app.student.gpa,
        new Date(app.created_at).toLocaleDateString('vi-VN'),
        statusMap[app.status] || app.status
      ]);
    });

    // Auto-fit columns
    worksheet.columns.forEach(column => {
      let maxLength = 0;
      column.eachCell({ includeEmpty: true }, cell => {
        const columnLength = cell.value ? cell.value.toString().length : 10;
        if (columnLength > maxLength) {
          maxLength = columnLength;
        }
      });
      column.width = maxLength < 10 ? 10 : maxLength + 2;
    });

    // Generate buffer and send
    const buffer = await workbook.xlsx.writeBuffer();
    
    res.writeHead(200, {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename=danh-sach-hoc-bong-${Date.now()}.xlsx`,
      'Content-Length': buffer.length
    });
    res.end(buffer);

    logger.info(`Admin exported ${applications.length} scholarship applications - ${buffer.length} bytes`);
  } catch (error) {
    logger.error('Export scholarships error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'EXPORT_ERROR',
        message: error.message
      }
    });
  }
};

module.exports = exports;
