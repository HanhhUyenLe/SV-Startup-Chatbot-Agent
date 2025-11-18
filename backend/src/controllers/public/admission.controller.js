/**
 * Admission Controller
 * Xử lý các API cho tuyển sinh
 */

const { Sequelize } = require('sequelize');
const { sequelize } = require('../../config/database');
const apiResponse = require('../../utils/apiResponse');
const { success, error } = require('../../utils/apiResponse');
const db = require('../../models');
const logger = require('../../config/logger');

/**
 * @api {get} /api/public/admission/methods Lấy phương thức tuyển sinh
 * @apiName GetAdmissionMethods
 * @apiGroup Public - Admission
 * 
 * @apiSuccess {Array} data Danh sách phương thức tuyển sinh
 */
exports.getAdmissionMethods = async (req, res, next) => {
  try {
    logger.info('Getting admission methods');

    const query = `
      SELECT 
        id, title, icon, description, requirements, subjects, display_order
      FROM admission_methods
      WHERE status = 'active'
      ORDER BY display_order ASC
    `;

    const [methods] = await sequelize.query(query);

    // Parse JSON fields
    const parsedMethods = methods.map(method => ({
      ...method,
      requirements: JSON.parse(method.requirements || '{}'),
      subjects: JSON.parse(method.subjects || '{}')
    }));

    return apiResponse.success(
      res,
      parsedMethods,
      `Retrieved ${parsedMethods.length} admission methods`
    );
  } catch (error) {
    logger.error('Error getting admission methods:', error);
    return apiResponse.serverError(res, 'Failed to get admission methods', error);
  }
};

/**
 * @api {get} /api/public/admission/timeline Lấy lịch tuyển sinh
 * @apiName GetAdmissionTimeline
 * @apiGroup Public - Admission
 * 
 * @apiQuery {Number} [year] Năm tuyển sinh (mặc định: năm hiện tại)
 * 
 * @apiSuccess {Array} data Lịch tuyển sinh theo tháng
 */
exports.getAdmissionTimeline = async (req, res, next) => {
  try {
    const year = parseInt(req.query.year) || new Date().getFullYear();

    logger.info(`Getting admission timeline for year ${year}`);

    const query = `
      SELECT 
        id, year, month, title, description, status, event_order
      FROM admission_timeline
      WHERE year = ?
      ORDER BY event_order ASC
    `;

    const [timeline] = await sequelize.query(query, {
      replacements: [year]
    });

    return apiResponse.success(
      res,
      timeline,
      `Retrieved ${timeline.length} timeline events for ${year}`
    );
  } catch (error) {
    logger.error('Error getting admission timeline:', error);
    return apiResponse.serverError(res, 'Failed to get admission timeline', error);
  }
};

/**
 * @api {get} /api/public/admission/scores Lấy điểm chuẩn
 * @apiName GetAdmissionScores
 * @apiGroup Public - Admission
 * 
 * @apiQuery {Number} [year] Năm tuyển sinh
 * @apiQuery {Number} [major_id] Mã ngành
 * @apiQuery {String} [combination_code] Tổ hợp môn (A00, D01, etc.)
 * 
 * @apiSuccess {Array} data Danh sách điểm chuẩn
 */
exports.getAdmissionScores = async (req, res, next) => {
  try {
    const { year, major_id, combination_code } = req.query;

    logger.info('Getting admission scores', { year, major_id, combination_code });

    let query = `
      SELECT 
        s.id, s.major_id, s.year, s.min_score, s.combination_code, s.notes,
        m.name as major_name, m.code as major_code, m.faculty_id
      FROM admission_scores s
      LEFT JOIN majors m ON s.major_id = m.id
      WHERE 1=1
    `;

    const replacements = [];

    if (year) {
      query += ' AND s.year = ?';
      replacements.push(parseInt(year));
    }

    if (major_id) {
      query += ' AND s.major_id = ?';
      replacements.push(parseInt(major_id));
    }

    if (combination_code) {
      query += ' AND s.combination_code = ?';
      replacements.push(combination_code);
    }

    query += ' ORDER BY s.year DESC, s.major_id ASC, s.combination_code ASC';

    const [scores] = await sequelize.query(query, { replacements });

    return apiResponse.success(
      res,
      scores,
      `Retrieved ${scores.length} admission scores`
    );
  } catch (error) {
    logger.error('Error getting admission scores:', error);
    return apiResponse.serverError(res, 'Failed to get admission scores', error);
  }
};

/**
 * @api {get} /api/public/admission/scores/by-major/:majorId Điểm chuẩn theo ngành
 * @apiName GetAdmissionScoresByMajor
 * @apiGroup Public - Admission
 * 
 * @apiParam {Number} majorId Mã ngành
 * @apiQuery {Number} [years=3] Số năm gần nhất
 * 
 * @apiSuccess {Object} data Điểm chuẩn theo năm
 */
exports.getAdmissionScoresByMajor = async (req, res, next) => {
  try {
    const majorId = parseInt(req.params.majorId);
    const years = parseInt(req.query.years) || 3;

    if (isNaN(majorId)) {
      return apiResponse.validationError(res, [
        { field: 'majorId', message: 'Major ID must be a number' }
      ]);
    }

    logger.info(`Getting admission scores for major ${majorId} (${years} years)`);

    const query = `
      SELECT 
        s.year, s.min_score, s.combination_code, s.notes,
        m.name as major_name, m.code as major_code
      FROM admission_scores s
      INNER JOIN majors m ON s.major_id = m.id
      WHERE s.major_id = ?
      ORDER BY s.year DESC, s.min_score DESC
      LIMIT ?
    `;

    const [scores] = await sequelize.query(query, {
      replacements: [majorId, years * 5] // 5 combinations max per year
    });

    if (scores.length === 0) {
      return apiResponse.notFound(res, 'No admission scores found for this major');
    }

    // Group by year
    const groupedByYear = scores.reduce((acc, score) => {
      if (!acc[score.year]) {
        acc[score.year] = {
          year: score.year,
          major_name: score.major_name,
          major_code: score.major_code,
          combinations: []
        };
      }
      acc[score.year].combinations.push({
        combination_code: score.combination_code,
        min_score: score.min_score,
        notes: score.notes
      });
      return acc;
    }, {});

    const result = Object.values(groupedByYear);

    return apiResponse.success(
      res,
      result,
      `Retrieved admission scores for major ${majorId}`
    );
  } catch (error) {
    logger.error('Error getting admission scores by major:', error);
    return apiResponse.serverError(res, 'Failed to get admission scores', error);
  }
};

/**
 * @api {get} /api/public/admission/scores/comparison Điểm chuẩn so sánh nhiều năm
 * @apiName CompareAdmissionScores
 * @apiGroup Public - Admission
 * 
 * @apiQuery {String} years Danh sách năm (VD: 2022,2023,2024)
 * @apiQuery {String} [combination_code] Tổ hợp môn
 * 
 * @apiSuccess {Array} data Dữ liệu so sánh điểm chuẩn
 */
exports.compareAdmissionScores = async (req, res, next) => {
  try {
    const { years, combination_code } = req.query;

    if (!years) {
      return apiResponse.validationError(res, [
        { field: 'years', message: 'Years parameter is required (e.g., 2022,2023,2024)' }
      ]);
    }

    const yearsList = years.split(',').map(y => parseInt(y.trim()));
    logger.info('Comparing admission scores', { years: yearsList, combination_code });

    let query = `
      SELECT 
        s.year, s.major_id, s.min_score, s.combination_code,
        m.name as major_name, m.code as major_code
      FROM admission_scores s
      INNER JOIN majors m ON s.major_id = m.id
      WHERE s.year IN (?)
    `;

    const replacements = [yearsList];

    if (combination_code) {
      query += ' AND s.combination_code = ?';
      replacements.push(combination_code);
    }

    query += ' ORDER BY m.name ASC, s.year DESC';

    const [scores] = await sequelize.query(query, { replacements });

    // Group by major
    const groupedByMajor = scores.reduce((acc, score) => {
      const key = `${score.major_id}_${score.major_name}`;
      if (!acc[key]) {
        acc[key] = {
          major_id: score.major_id,
          major_name: score.major_name,
          major_code: score.major_code,
          data: []
        };
      }
      acc[key].data.push({
        year: score.year,
        min_score: score.min_score,
        combination_code: score.combination_code
      });
      return acc;
    }, {});

    const result = Object.values(groupedByMajor);

    return apiResponse.success(
      res,
      result,
      `Compared admission scores for ${yearsList.length} years`
    );
  } catch (error) {
    logger.error('Error comparing admission scores:', error);
    return apiResponse.serverError(res, 'Failed to compare admission scores', error);
  }
};
