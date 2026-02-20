// backend/src/controllers/student/profile.controller.js
const Student = require('../../models/student.model');
const User = require('../../models/user.model');
const Major = require('../../models/major.model');
const logger = require('../../config/logger');

/**
 * Get student profile
 * GET /api/student/profile
 */
exports.getProfile = async (req, res) => {
  try {
    const studentId = req.user.student_id;

    if (!studentId) {
      return res.status(400).json({
        success: false,
        message: 'Student ID not found in session',
        data: null
      });
    }

    const student = await Student.findOne({
      where: { id: studentId },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'email', 'full_name', 'role', 'status', 'last_login', 'created_at']
        },
        {
          model: Major,
          as: 'major',
          attributes: ['id', 'name', 'code']
        }
      ]
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
        data: null
      });
    }

    res.status(200).json({
      success: true,
      message: 'Profile retrieved successfully',
      data: {
        id: student.id,
        student_code: student.student_code,
        phone: student.phone,
        address: student.address,
        date_of_birth: student.date_of_birth,
        gender: student.gender,
        status: student.status,
        photo_url: student.photo_url,
        gpa: student.gpa,
        enrollment_year: student.enrollment_year,
        user: student.user ? {
          id: student.user.id,
          email: student.user.email,
          full_name: student.user.full_name,
          role: student.user.role,
          last_login: student.user.last_login
        } : null,
        major: student.major ? {
          id: student.major.id,
          name: student.major.name,
          code: student.major.code
        } : null,
        created_at: student.created_at,
        updated_at: student.updated_at
      }
    });

  } catch (error) {
    logger.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve profile',
      data: null,
      error: {
        code: 'PROFILE_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * Update student profile
 * PUT /api/student/profile
 */
exports.updateProfile = async (req, res) => {
  try {
    const studentId = req.user.student_id;
    const userId = req.user.id;

    if (!studentId) {
      return res.status(400).json({
        success: false,
        message: 'Student ID not found in session',
        data: null
      });
    }

    // Get allowed fields from request
    const {
      full_name,
      phone,
      address,
      date_of_birth,
      gender
    } = req.body;

    // Find student
    const student = await Student.findOne({
      where: { id: studentId },
      include: [{ model: User, as: 'user' }]
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
        data: null
      });
    }

    // Update student fields
    const studentUpdates = {};
    if (phone !== undefined) studentUpdates.phone = phone;
    if (address !== undefined) studentUpdates.address = address;
    if (date_of_birth !== undefined) studentUpdates.date_of_birth = date_of_birth;
    if (gender !== undefined) {
      // Validate gender
      if (!['male', 'female', 'other'].includes(gender)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid gender value. Must be: male, female, or other',
          data: null
        });
      }
      studentUpdates.gender = gender;
    }

    // Update student record
    if (Object.keys(studentUpdates).length > 0) {
      await student.update(studentUpdates);
    }

    // Update user full_name if provided
    if (full_name !== undefined && student.user) {
      await student.user.update({ full_name });
    }

    // Fetch updated student
    const updatedStudent = await Student.findOne({
      where: { id: studentId },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'email', 'full_name', 'role']
        },
        {
          model: Major,
          as: 'major',
          attributes: ['id', 'name', 'code']
        }
      ]
    });

    logger.info(`Student profile updated: ${student.student_code}`);

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        id: updatedStudent.id,
        student_code: updatedStudent.student_code,
        phone: updatedStudent.phone,
        address: updatedStudent.address,
        date_of_birth: updatedStudent.date_of_birth,
        gender: updatedStudent.gender,
        photo_url: updatedStudent.photo_url,
        user: updatedStudent.user ? {
          id: updatedStudent.user.id,
          email: updatedStudent.user.email,
          full_name: updatedStudent.user.full_name
        } : null,
        major: updatedStudent.major ? {
          id: updatedStudent.major.id,
          name: updatedStudent.major.name
        } : null
      }
    });

  } catch (error) {
    logger.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
      data: null,
      error: {
        code: 'UPDATE_PROFILE_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * Change password
 * PUT /api/student/password
 */
exports.changePassword = async (req, res) => {
  try {
    const userId = req.user.id;
    const { old_password, new_password } = req.body;

    // Validate input
    if (!old_password || !new_password) {
      return res.status(400).json({
        success: false,
        message: 'Old password and new password are required',
        data: null
      });
    }

    // Validate new password length
    if (new_password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long',
        data: null
      });
    }

    // Find user
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
        data: null
      });
    }

    // Verify old password
    const isPasswordValid = await user.comparePassword(old_password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect',
        data: null,
        error: {
          code: 'INVALID_PASSWORD'
        }
      });
    }

    // Update password (plaintext for now - ⚠️ should use bcrypt in production)
    await user.update({ password: new_password });

    logger.info(`Password changed for user: ${user.email}`);

    res.status(200).json({
      success: true,
      message: 'Password changed successfully',
      data: null
    });

  } catch (error) {
    logger.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to change password',
      data: null,
      error: {
        code: 'CHANGE_PASSWORD_ERROR',
        details: [error.message]
      }
    });
  }
};

/**
 * Upload avatar
 * POST /api/student/avatar
 */
exports.uploadAvatar = async (req, res) => {
  try {
    const studentId = req.user.student_id;

    if (!studentId) {
      return res.status(400).json({
        success: false,
        message: 'Student ID not found in session',
        data: null
      });
    }

    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded',
        data: null,
        error: {
          code: 'NO_FILE'
        }
      });
    }

    const student = await Student.findByPk(studentId);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
        data: null
      });
    }

    // Build photo URL (relative path for storage)
    const photoUrl = `/uploads/avatars/${req.file.filename}`;

    // Update student photo_url
    await student.update({ photo_url: photoUrl });

    logger.info(`Avatar uploaded for student: ${student.student_code}`);

    res.status(200).json({
      success: true,
      message: 'Avatar uploaded successfully',
      data: {
        photo_url: photoUrl,
        filename: req.file.filename,
        size: req.file.size
      }
    });

  } catch (error) {
    logger.error('Upload avatar error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload avatar',
      data: null,
      error: {
        code: 'UPLOAD_AVATAR_ERROR',
        details: [error.message]
      }
    });
  }
};
