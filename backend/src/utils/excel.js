/**
 * Excel Import/Export Utilities
 * 
 * Handles Excel file parsing, validation, and generation for bulk student operations.
 * Supports .xlsx and .xls formats with comprehensive validation.
 */

const XLSX = require('xlsx');
const ExcelJS = require('exceljs');

/**
 * Parse Excel file from buffer
 * 
 * @param {Buffer} fileBuffer - Excel file buffer from multer
 * @param {Object} options - Parse options
 * @param {number} options.sheetIndex - Sheet index to parse (default: 0)
 * @param {number} options.headerRow - Header row index (default: 1)
 * @returns {Array<Object>} Parsed data array
 */
const parseExcelFile = (fileBuffer, options = {}) => {
  try {
    const { sheetIndex = 0 } = options;

    // Read workbook from buffer
    const workbook = XLSX.read(fileBuffer, { type: 'buffer' });

    // Get sheet name
    const sheetName = workbook.SheetNames[sheetIndex];
    if (!sheetName) {
      throw new Error(`Sheet at index ${sheetIndex} not found`);
    }

    // Get worksheet
    const worksheet = workbook.Sheets[sheetName];

    // Convert to JSON - use first row as header automatically
    const data = XLSX.utils.sheet_to_json(worksheet, {
      defval: null, // Default value for empty cells
      blankrows: false, // Skip blank rows
      raw: false // Convert dates/numbers to strings for validation
    });

    return data;
  } catch (error) {
    throw new Error(`Failed to parse Excel file: ${error.message}`);
  }
};

/**
 * Validate student data from Excel
 * 
 * Validation rules:
 * - student_code: required, 10 digits, unique
 * - full_name: required, max 255 chars
 * - email: required, valid format, unique, @ntt.edu.vn domain
 * - major_code: optional, must exist in database
 * - enrollment_year: optional, 2000-2026
 * - phone: optional, 10 digits
 * - date_of_birth: optional, valid date
 * - gender: optional, male/female/other
 * 
 * @param {Array<Object>} data - Parsed Excel data
 * @param {Object} existingData - Existing database data for uniqueness check
 * @param {Array<string>} existingData.studentCodes - Existing student codes
 * @param {Array<string>} existingData.emails - Existing emails
 * @param {Array<string>} existingData.majorCodes - Valid major codes
 * @returns {Object} Validation result { valid: [], errors: [] }
 */
const validateStudentData = (data, existingData = {}) => {
  const {
    studentCodes = [],
    emails = [],
    majorCodes = []
  } = existingData;

  const validRecords = [];
  const errors = [];

  // Track codes/emails in current batch
  const batchCodes = new Set();
  const batchEmails = new Set();

  data.forEach((row, index) => {
    const rowNumber = index + 2; // +2 for Excel row (1-based + header)
    const rowErrors = [];

    // Validate student_code
    if (!row.student_code) {
      rowErrors.push({ field: 'student_code', error: 'Student code is required' });
    } else {
      const code = String(row.student_code).trim();
      
      // Check format (10 digits)
      if (!/^\d{10}$/.test(code)) {
        rowErrors.push({ field: 'student_code', error: 'Student code must be 10 digits' });
      }
      
      // Check uniqueness in database
      if (studentCodes.includes(code)) {
        rowErrors.push({ field: 'student_code', error: 'Student code already exists in database' });
      }
      
      // Check uniqueness in current batch
      if (batchCodes.has(code)) {
        rowErrors.push({ field: 'student_code', error: 'Duplicate student code in import file' });
      } else {
        batchCodes.add(code);
      }
      
      row.student_code = code;
    }

    // Validate full_name
    if (!row.full_name) {
      rowErrors.push({ field: 'full_name', error: 'Full name is required' });
    } else {
      const name = String(row.full_name).trim();
      if (name.length > 255) {
        rowErrors.push({ field: 'full_name', error: 'Full name must be less than 255 characters' });
      }
      row.full_name = name;
    }

    // Validate email
    if (!row.email) {
      rowErrors.push({ field: 'email', error: 'Email is required' });
    } else {
      const email = String(row.email).trim().toLowerCase();
      
      // Check format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        rowErrors.push({ field: 'email', error: 'Invalid email format' });
      }
      
      // Check domain
      if (!email.endsWith('@ntt.edu.vn')) {
        rowErrors.push({ field: 'email', error: 'Email must be @ntt.edu.vn domain' });
      }
      
      // Check uniqueness in database
      if (emails.includes(email)) {
        rowErrors.push({ field: 'email', error: 'Email already exists in database' });
      }
      
      // Check uniqueness in current batch
      if (batchEmails.has(email)) {
        rowErrors.push({ field: 'email', error: 'Duplicate email in import file' });
      } else {
        batchEmails.add(email);
      }
      
      row.email = email;
    }

    // Validate major_code (optional)
    if (row.major_code) {
      const code = String(row.major_code).trim();
      if (!majorCodes.includes(code)) {
        rowErrors.push({ field: 'major_code', error: 'Major code not found in database' });
      }
      row.major_code = code;
    }

    // Validate enrollment_year (optional)
    if (row.enrollment_year) {
      const year = parseInt(row.enrollment_year);
      if (isNaN(year) || year < 2000 || year > 2026) {
        rowErrors.push({ field: 'enrollment_year', error: 'Enrollment year must be between 2000 and 2026' });
      }
      row.enrollment_year = year;
    }

    // Validate phone (optional)
    if (row.phone) {
      // Convert to string and pad with leading zeros if needed
      let phone = String(row.phone).trim();
      
      // If phone is a number (lost leading zero), pad to 10 digits
      if (/^\d+$/.test(phone) && phone.length === 9) {
        phone = `0${  phone}`; // Add leading zero
      }
      
      if (!/^\d{10}$/.test(phone)) {
        rowErrors.push({ field: 'phone', error: 'Phone must be 10 digits' });
      }
      row.phone = phone;
    }

    // Validate date_of_birth (optional)
    if (row.date_of_birth) {
      const date = new Date(row.date_of_birth);
      if (isNaN(date.getTime())) {
        rowErrors.push({ field: 'date_of_birth', error: 'Invalid date format' });
      } else {
        // Check reasonable range (18-60 years old)
        const age = (new Date() - date) / (365.25 * 24 * 60 * 60 * 1000);
        if (age < 18 || age > 60) {
          rowErrors.push({ field: 'date_of_birth', error: 'Age must be between 18 and 60 years' });
        }
        row.date_of_birth = date;
      }
    }

    // Validate gender (optional)
    if (row.gender) {
      const gender = String(row.gender).trim().toLowerCase();
      if (!['male', 'female', 'other'].includes(gender)) {
        rowErrors.push({ field: 'gender', error: 'Gender must be male, female, or other' });
      }
      row.gender = gender;
    }

    // Add to results
    if (rowErrors.length > 0) {
      errors.push({ row: rowNumber, errors: rowErrors, data: row });
    } else {
      validRecords.push({ row: rowNumber, data: row });
    }
  });

  return { valid: validRecords, errors };
};

/**
 * Generate error report for failed validations
 * 
 * @param {Array<Object>} errors - Validation errors
 * @returns {Object} Error summary
 */
const generateErrorReport = (errors) => {
  const errorSummary = {
    total: errors.length,
    byField: {},
    details: []
  };

  errors.forEach(({ row, errors: rowErrors, data }) => {
    rowErrors.forEach(({ field, error }) => {
      // Count by field
      if (!errorSummary.byField[field]) {
        errorSummary.byField[field] = 0;
      }
      errorSummary.byField[field]++;
    });

    // Add details
    errorSummary.details.push({
      row,
      errors: rowErrors,
      sample: {
        student_code: data.student_code,
        full_name: data.full_name,
        email: data.email
      }
    });
  });

  return errorSummary;
};

/**
 * Generate Excel export file
 * 
 * @param {Array<Object>} data - Data to export
 * @param {Object} options - Export options
 * @param {string} options.filename - Output filename
 * @param {Array<string>} options.columns - Column names to include
 * @param {boolean} options.includeHeader - Include header row (default: true)
 * @returns {Promise<Buffer>} Excel file buffer
 */
const generateExcelFile = async (data, options = {}) => {
  try {
    const {
      filename = 'export.xlsx',
      columns = null,
      includeHeader = true
    } = options;

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Students');

    // Determine columns
    let exportColumns = columns;
    if (!exportColumns && data.length > 0) {
      exportColumns = Object.keys(data[0]);
    }

    // Add header row
    if (includeHeader) {
      worksheet.columns = exportColumns.map(col => ({
        header: col,
        key: col,
        width: 20
      }));

      // Style header
      worksheet.getRow(1).font = { bold: true };
      worksheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE0E0E0' }
      };
    }

    // Add data rows
    data.forEach(row => {
      const rowData = {};
      exportColumns.forEach(col => {
        rowData[col] = row[col] || '';
      });
      worksheet.addRow(rowData);
    });

    // Generate buffer
    const buffer = await workbook.xlsx.writeBuffer();
    return buffer;
  } catch (error) {
    throw new Error(`Failed to generate Excel file: ${error.message}`);
  }
};

/**
 * Generate Excel template for student import
 * 
 * @returns {Promise<Buffer>} Template Excel file buffer
 */
const generateImportTemplate = async () => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Students');

  // Define columns with examples
  worksheet.columns = [
    { header: 'student_code', key: 'student_code', width: 15 },
    { header: 'full_name', key: 'full_name', width: 25 },
    { header: 'email', key: 'email', width: 30 },
    { header: 'major_code', key: 'major_code', width: 15 },
    { header: 'enrollment_year', key: 'enrollment_year', width: 15 },
    { header: 'phone', key: 'phone', width: 15 },
    { header: 'date_of_birth', key: 'date_of_birth', width: 15 },
    { header: 'gender', key: 'gender', width: 10 }
  ];

  // Style header
  worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF4472C4' }
  };

  // Add example row
  worksheet.addRow({
    student_code: '2148101001',
    full_name: 'Nguyen Van A',
    email: 'a.nguyen@ntt.edu.vn',
    major_code: 'CNTT',
    enrollment_year: 2021,
    phone: '0901234567',
    date_of_birth: '2003-01-15',
    gender: 'male'
  });

  // Add instructions
  worksheet.addRow({});
  worksheet.addRow({ student_code: 'INSTRUCTIONS:' });
  worksheet.addRow({ student_code: '- student_code: 10 digits, required, unique' });
  worksheet.addRow({ student_code: '- full_name: required, max 255 characters' });
  worksheet.addRow({ student_code: '- email: required, unique, must be @ntt.edu.vn' });
  worksheet.addRow({ student_code: '- major_code: optional, must exist in database' });
  worksheet.addRow({ student_code: '- enrollment_year: optional, 2000-2026' });
  worksheet.addRow({ student_code: '- phone: optional, 10 digits' });
  worksheet.addRow({ student_code: '- date_of_birth: optional, format YYYY-MM-DD' });
  worksheet.addRow({ student_code: '- gender: optional, male/female/other' });

  // Style instructions
  worksheet.getRow(3).font = { bold: true, color: { argb: 'FFFF0000' } };
  
  const buffer = await workbook.xlsx.writeBuffer();
  return buffer;
};

module.exports = {
  parseExcelFile,
  validateStudentData,
  generateErrorReport,
  generateExcelFile,
  generateImportTemplate
};
