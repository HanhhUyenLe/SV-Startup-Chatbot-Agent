/**
 * Migration: Add major_id to library_resources table
 * Date: November 20, 2025
 * Purpose: Enable filtering library resources by major for students
 */

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('library_resources', 'major_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
      after: 'course_name',
      references: {
        model: 'majors',
        key: 'id'
      },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE',
      comment: 'Ngành học liên quan (để lọc tài liệu theo ngành)'
    });

    // Add index for performance
    await queryInterface.addIndex('library_resources', ['major_id'], {
      name: 'idx_major_id'
    });

    console.log('✅ Added major_id column to library_resources table');

    // Optional: Update existing data based on course_code pattern
    // This assumes courses table has major_id already
    await queryInterface.sequelize.query(`
      UPDATE library_resources lr
      JOIN courses c ON lr.course_code = c.code
      SET lr.major_id = c.major_id
      WHERE lr.course_code IS NOT NULL
        AND c.major_id IS NOT NULL;
    `);

    console.log('✅ Updated existing library resources with major_id based on course mapping');
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeIndex('library_resources', 'idx_major_id');
    await queryInterface.removeColumn('library_resources', 'major_id');
    console.log('✅ Removed major_id column from library_resources table');
  }
};
