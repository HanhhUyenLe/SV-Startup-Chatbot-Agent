// ========================================
// SCHEDULE SERVICE - ANGULAR/TYPESCRIPT
// Frontend integration for Schedule API
// Copy this to: frontend/src/app/core/services/schedule.service.ts
// ========================================

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';

// ========================================
// INTERFACES
// ========================================

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  error?: {
    code: string;
    details: string[];
  };
}

export interface ScheduleEvent {
  id: number;
  title: string;
  courseCode: string;
  start: string;
  end: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  extendedProps: {
    room: string;
    building: string;
    status: string;
  };
}

export interface WeeklyScheduleResponse {
  events: ScheduleEvent[];
  startDate: string;
  endDate: string;
  view: string;
  totalClasses: number;
}

export interface TodayClass {
  id: number;
  courseName: string;
  courseCode: string;
  startTime: string;
  endTime: string;
  room: string;
  building: string;
  time: string;
}

export interface TodayScheduleResponse {
  date: string;
  classes: TodayClass[];
  totalClasses: number;
}

export interface UpcomingClass {
  date: string;
  dayName: string;
  dayOfWeek: number;
  courseName: string;
  courseCode: string;
  startTime: string;
  endTime: string;
  room: string;
  building: string;
  status: string;
}

export interface UpcomingScheduleResponse {
  classes: UpcomingClass[];
  totalClasses: number;
  days: number;
  startDate: string;
  endDate: string;
}

export interface ScheduleStatistics {
  totalClasses: number;
  uniqueCourses: number;
  totalHoursPerWeek: number;
  averageClassesPerDay: string;
  classesByDay: { [key: string]: number };
  busiestDay: string;
  semester: number;
  year: number;
}

export interface ConflictInfo {
  schedule1: {
    id: number;
    course: string;
    day: string;
    time: string;
    room: string;
  };
  schedule2: {
    id: number;
    course: string;
    day: string;
    time: string;
    room: string;
  };
  conflictType: string;
}

export interface ConflictsResponse {
  conflicts: ConflictInfo[];
  hasConflicts: boolean;
  totalConflicts: number;
}

export interface CurrentClass {
  id: number;
  course: string;
  courseCode: string;
  room: string;
  startTime: string;
  endTime: string;
  instructor: string;
}

export interface CurrentClassResponse {
  currentClass: CurrentClass | null;
  isInClass: boolean;
}

export interface NextClass {
  id: number;
  course: string;
  courseCode: string;
  day: string;
  room: string;
  startTime: string;
  endTime: string;
  instructor: string;
}

export interface NextClassResponse {
  nextClass: NextClass | null;
}

export interface AttendanceInfo {
  status: string;
  date: string | null;
  notes: string | null;
}

export interface ScheduleWithAttendance {
  id: number;
  course: {
    id: number;
    name: string;
    code: string;
    credits: number;
  };
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  room: string;
  instructor: string;
  attendance: AttendanceInfo;
}

export interface AttendanceResponse {
  schedules: ScheduleWithAttendance[];
  totalClasses: number;
  attendanceRecorded: number;
}

export interface FilteredSchedule {
  id: number;
  course: {
    id: number;
    name: string;
    code: string;
    credits: number;
  };
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  room: string;
  instructor: string;
}

export interface FilterResponse {
  schedules: FilteredSchedule[];
  totalResults: number;
  filters: {
    course_id?: number;
    course_code?: string;
    day?: string;
    room?: string;
    instructor?: string;
  };
}

// ========================================
// SERVICE
// ========================================

@Injectable({
  providedIn: 'root'
})
export class ScheduleService {
  private apiUrl = `${environment.apiUrl}/students/schedule`;

  constructor(private http: HttpClient) {}

  // ========================================
  // BASIC ENDPOINTS
  // ========================================

  /**
   * Get weekly/monthly schedule
   * @param view - 'week' or 'month'
   */
  getWeeklySchedule(view: string = 'week'): Observable<ApiResponse<WeeklyScheduleResponse>> {
    const params = new HttpParams().set('view', view);
    return this.http.get<ApiResponse<WeeklyScheduleResponse>>(this.apiUrl, { params });
  }

  /**
   * Get today's classes
   */
  getTodaySchedule(): Observable<ApiResponse<TodayScheduleResponse>> {
    return this.http.get<ApiResponse<TodayScheduleResponse>>(`${this.apiUrl}/today`);
  }

  /**
   * Get upcoming classes (next N days)
   * @param days - Number of days to look ahead (default: 7)
   */
  getUpcomingSchedule(days: number = 7): Observable<ApiResponse<UpcomingScheduleResponse>> {
    const params = new HttpParams().set('days', days.toString());
    return this.http.get<ApiResponse<UpcomingScheduleResponse>>(`${this.apiUrl}/upcoming`, { params });
  }

  /**
   * Get schedule statistics
   */
  getStatistics(): Observable<ApiResponse<ScheduleStatistics>> {
    return this.http.get<ApiResponse<ScheduleStatistics>>(`${this.apiUrl}/statistics`);
  }

  /**
   * Export schedule
   * @param format - 'json' or 'ical'
   */
  exportSchedule(format: string = 'json'): Observable<any> {
    const params = new HttpParams().set('format', format);
    
    if (format === 'ical') {
      return this.http.get(`${this.apiUrl}/export`, {
        params,
        responseType: 'blob'
      });
    }
    
    return this.http.get<ApiResponse<any>>(`${this.apiUrl}/export`, { params });
  }

  // ========================================
  // ADVANCED ENDPOINTS
  // ========================================

  /**
   * Detect schedule conflicts
   */
  getConflicts(): Observable<ApiResponse<ConflictsResponse>> {
    return this.http.get<ApiResponse<ConflictsResponse>>(`${this.apiUrl}/conflicts`);
  }

  /**
   * Get currently active class (happening now)
   */
  getCurrentClass(): Observable<ApiResponse<CurrentClassResponse>> {
    return this.http.get<ApiResponse<CurrentClassResponse>>(`${this.apiUrl}/current`);
  }

  /**
   * Get next upcoming class
   */
  getNextClass(): Observable<ApiResponse<NextClassResponse>> {
    return this.http.get<ApiResponse<NextClassResponse>>(`${this.apiUrl}/next`);
  }

  /**
   * Get schedule with attendance status
   */
  getScheduleWithAttendance(): Observable<ApiResponse<AttendanceResponse>> {
    return this.http.get<ApiResponse<AttendanceResponse>>(`${this.apiUrl}/attendance`);
  }

  /**
   * Filter schedule by various criteria
   * @param filters - Filter options
   */
  filterSchedule(filters: {
    course_id?: number;
    course_code?: string;
    day?: string;
    room?: string;
    instructor?: string;
  }): Observable<ApiResponse<FilterResponse>> {
    let params = new HttpParams();
    
    if (filters.course_id) params = params.set('course_id', filters.course_id.toString());
    if (filters.course_code) params = params.set('course_code', filters.course_code);
    if (filters.day) params = params.set('day', filters.day);
    if (filters.room) params = params.set('room', filters.room);
    if (filters.instructor) params = params.set('instructor', filters.instructor);
    
    return this.http.get<ApiResponse<FilterResponse>>(`${this.apiUrl}/filter`, { params });
  }

  // ========================================
  // HELPER METHODS
  // ========================================

  /**
   * Calculate attendance percentage
   * @param schedules - Schedules with attendance
   */
  calculateAttendanceRate(schedules: ScheduleWithAttendance[]): number {
    if (schedules.length === 0) return 0;
    
    const presentCount = schedules.filter(
      s => s.attendance.status === 'present'
    ).length;
    
    return (presentCount / schedules.length) * 100;
  }

  /**
   * Check if student is at risk of being banned from exam (< 80% attendance)
   * @param schedules - Schedules with attendance
   */
  isAtRiskOfExamBan(schedules: ScheduleWithAttendance[]): boolean {
    const rate = this.calculateAttendanceRate(schedules);
    return rate < 80;
  }

  /**
   * Get classes for specific day
   * @param day - Day name (monday, tuesday, etc.)
   */
  getClassesByDay(day: string): Observable<ApiResponse<FilterResponse>> {
    return this.filterSchedule({ day: day.toLowerCase() });
  }

  /**
   * Get classes by course code
   * @param courseCode - Course code (e.g., 'KTPM')
   */
  getClassesByCourse(courseCode: string): Observable<ApiResponse<FilterResponse>> {
    return this.filterSchedule({ course_code: courseCode });
  }

  /**
   * Get classes in specific room
   * @param room - Room name
   */
  getClassesByRoom(room: string): Observable<ApiResponse<FilterResponse>> {
    return this.filterSchedule({ room });
  }

  /**
   * Get classes by instructor
   * @param instructor - Instructor name
   */
  getClassesByInstructor(instructor: string): Observable<ApiResponse<FilterResponse>> {
    return this.filterSchedule({ instructor });
  }
}
