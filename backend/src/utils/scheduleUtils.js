// ========================================
// SCHEDULE UTILITIES
// Helper functions for schedule operations
// ========================================

const { Op } = require('sequelize');

/**
 * Check for schedule conflicts
 * @param {Array} schedules - Array of schedule objects
 * @returns {Array} Array of conflict pairs
 */
const detectScheduleConflicts = (schedules) => {
  const conflicts = [];
  
  for (let i = 0; i < schedules.length; i++) {
    for (let j = i + 1; j < schedules.length; j++) {
      const schedule1 = schedules[i];
      const schedule2 = schedules[j];
      
      // Check if same day
      if (schedule1.day_of_week !== schedule2.day_of_week) {
        continue;
      }
      
      // Parse times
      const start1 = timeToMinutes(schedule1.start_time);
      const end1 = timeToMinutes(schedule1.end_time);
      const start2 = timeToMinutes(schedule2.start_time);
      const end2 = timeToMinutes(schedule2.end_time);
      
      // Check for overlap
      if (!(end1 <= start2 || end2 <= start1)) {
        conflicts.push({
          schedule1: {
            id: schedule1.id,
            course: schedule1.course?.name || schedule1.course_id,
            day: schedule1.day_of_week,
            time: `${schedule1.start_time} - ${schedule1.end_time}`,
            room: schedule1.room
          },
          schedule2: {
            id: schedule2.id,
            course: schedule2.course?.name || schedule2.course_id,
            day: schedule2.day_of_week,
            time: `${schedule2.start_time} - ${schedule2.end_time}`,
            room: schedule2.room
          },
          conflictType: 'TIME_OVERLAP'
        });
      }
    }
  }
  
  return conflicts;
};

/**
 * Convert time string to minutes
 * @param {String} timeStr - Time in HH:MM:SS or HH:MM format
 * @returns {Number} Minutes from midnight
 */
const timeToMinutes = (timeStr) => {
  if (!timeStr) return 0;
  const parts = timeStr.split(':');
  return parseInt(parts[0]) * 60 + parseInt(parts[1]);
};

/**
 * Get day name from JavaScript day number (0-6)
 * @param {Number} dayNum - JavaScript day (0=Sunday, 1=Monday, ...)
 * @returns {String} Day name
 */
const getDayName = (dayNum) => {
  const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  return dayNames[dayNum];
};

/**
 * Get day number from day name
 * @param {String} dayName - Day name (monday, tuesday, ...)
 * @returns {Number} Day number (1-7, where 1=Monday, 7=Sunday)
 */
const getDayNumber = (dayName) => {
  const dayNameToNumber = {
    'monday': 1,
    'tuesday': 2,
    'wednesday': 3,
    'thursday': 4,
    'friday': 5,
    'saturday': 6,
    'sunday': 7
  };
  return dayNameToNumber[dayName?.toLowerCase()] || 0;
};

/**
 * Calculate duration in minutes between two times
 * @param {String} startTime - Start time HH:MM:SS
 * @param {String} endTime - End time HH:MM:SS
 * @returns {Number} Duration in minutes
 */
const calculateDuration = (startTime, endTime) => {
  const start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);
  return end - start;
};

/**
 * Format time for display
 * @param {String} timeStr - Time string HH:MM:SS
 * @returns {String} Formatted time HH:MM
 */
const formatTime = (timeStr) => {
  if (!timeStr) return '';
  return timeStr.substring(0, 5);
};

/**
 * Check if a schedule is currently active (happening now)
 * @param {Object} schedule - Schedule object with day_of_week, start_time, end_time
 * @returns {Boolean} True if currently active
 */
const isScheduleActive = (schedule) => {
  const now = new Date();
  const currentDay = getDayName(now.getDay());
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  
  if (schedule.day_of_week !== currentDay) {
    return false;
  }
  
  const startMinutes = timeToMinutes(schedule.start_time);
  const endMinutes = timeToMinutes(schedule.end_time);
  
  return currentMinutes >= startMinutes && currentMinutes <= endMinutes;
};

/**
 * Get next class from current time
 * @param {Array} schedules - Array of schedule objects
 * @returns {Object|null} Next schedule or null
 */
const getNextClass = (schedules) => {
  const now = new Date();
  const currentDay = now.getDay();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  
  // Sort schedules by day and time
  const sorted = schedules.slice().sort((a, b) => {
    const dayA = getDayNumber(a.day_of_week);
    const dayB = getDayNumber(b.day_of_week);
    if (dayA !== dayB) return dayA - dayB;
    return timeToMinutes(a.start_time) - timeToMinutes(b.start_time);
  });
  
  // Find next class today
  const currentDayName = getDayName(currentDay);
  const todayClasses = sorted.filter(s => s.day_of_week === currentDayName);
  
  for (const schedule of todayClasses) {
    const startMinutes = timeToMinutes(schedule.start_time);
    if (startMinutes > currentMinutes) {
      return schedule;
    }
  }
  
  // If no class today, find first class in upcoming days
  const currentDayNum = getDayNumber(currentDayName);
  for (let i = 1; i <= 7; i++) {
    const nextDayNum = ((currentDayNum + i - 1) % 7) + 1;
    const nextDayName = Object.keys(getDayNumber).find(key => getDayNumber[key] === nextDayNum);
    const nextDayClasses = sorted.filter(s => getDayNumber(s.day_of_week) === nextDayNum);
    
    if (nextDayClasses.length > 0) {
      return nextDayClasses[0];
    }
  }
  
  return null;
};

/**
 * Calculate schedule statistics
 * @param {Array} schedules - Array of schedule objects
 * @returns {Object} Statistics object
 */
const calculateScheduleStats = (schedules) => {
  const stats = {
    totalClasses: schedules.length,
    uniqueCourses: new Set(schedules.map(s => s.course_id)).size,
    totalMinutesPerWeek: 0,
    classesByDay: {},
    busiestDay: null,
    averageDuration: 0
  };
  
  // Calculate total minutes and classes by day
  schedules.forEach(s => {
    const duration = calculateDuration(s.start_time, s.end_time);
    stats.totalMinutesPerWeek += duration;
    
    const day = s.day_of_week;
    stats.classesByDay[day] = (stats.classesByDay[day] || 0) + 1;
  });
  
  // Find busiest day
  let maxClasses = 0;
  Object.entries(stats.classesByDay).forEach(([day, count]) => {
    if (count > maxClasses) {
      maxClasses = count;
      stats.busiestDay = day;
    }
  });
  
  // Calculate averages
  stats.totalHoursPerWeek = (stats.totalMinutesPerWeek / 60).toFixed(1);
  stats.averageDuration = schedules.length > 0 
    ? Math.round(stats.totalMinutesPerWeek / schedules.length) 
    : 0;
  stats.averageClassesPerDay = (schedules.length / 7).toFixed(1);
  
  return stats;
};

module.exports = {
  detectScheduleConflicts,
  timeToMinutes,
  getDayName,
  getDayNumber,
  calculateDuration,
  formatTime,
  isScheduleActive,
  getNextClass,
  calculateScheduleStats
};
