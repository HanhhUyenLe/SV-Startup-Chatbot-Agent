/**
 * Attendance Helper Functions
 * Các hàm helper để tính toán thống kê attendance theo tuần/tháng
 */

/**
 * Group attendance records by week
 * @param {Array} records - Attendance records
 * @returns {Object} - Grouped by week with statistics
 */
function groupByWeek(records) {
  const weeks = {};
  
  records.forEach(record => {
    const date = new Date(record.date);
    // Get week number (ISO 8601: Monday as start of week)
    const weekStart = new Date(date);
    weekStart.setDate(date.getDate() - date.getDay() + 1); // Monday
    const weekKey = weekStart.toISOString().split('T')[0];
    
    if (!weeks[weekKey]) {
      weeks[weekKey] = {
        week_start: weekKey,
        records: [],
        stats: {
          total: 0,
          present: 0,
          absent: 0,
          late: 0,
          excused: 0
        }
      };
    }
    
    weeks[weekKey].records.push(record);
    weeks[weekKey].stats.total++;
    weeks[weekKey].stats[record.status]++;
  });
  
  // Calculate attendance rate for each week
  Object.keys(weeks).forEach(weekKey => {
    const {stats} = weeks[weekKey];
    stats.attendance_rate = stats.total > 0 
      ? parseFloat(((stats.present / stats.total) * 100).toFixed(2))
      : 0;
  });
  
  return weeks;
}

/**
 * Group attendance records by month
 * @param {Array} records - Attendance records
 * @returns {Object} - Grouped by month with statistics
 */
function groupByMonth(records) {
  const months = {};
  
  records.forEach(record => {
    const date = new Date(record.date);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    
    if (!months[monthKey]) {
      months[monthKey] = {
        month: monthKey,
        records: [],
        stats: {
          total: 0,
          present: 0,
          absent: 0,
          late: 0,
          excused: 0
        }
      };
    }
    
    months[monthKey].records.push(record);
    months[monthKey].stats.total++;
    months[monthKey].stats[record.status]++;
  });
  
  // Calculate attendance rate for each month
  Object.keys(months).forEach(monthKey => {
    const {stats} = months[monthKey];
    stats.attendance_rate = stats.total > 0 
      ? parseFloat(((stats.present / stats.total) * 100).toFixed(2))
      : 0;
  });
  
  return months;
}

/**
 * Get attendance trend (last 4 weeks)
 * @param {Array} records - Attendance records
 * @returns {Array} - Trend data
 */
function getAttendanceTrend(records) {
  const weeks = groupByWeek(records);
  const weekKeys = Object.keys(weeks).sort().reverse().slice(0, 4).reverse();
  
  return weekKeys.map(weekKey => ({
    week: weekKey,
    attendance_rate: weeks[weekKey].stats.attendance_rate,
    total: weeks[weekKey].stats.total,
    present: weeks[weekKey].stats.present
  }));
}

module.exports = {
  groupByWeek,
  groupByMonth,
  getAttendanceTrend
};
