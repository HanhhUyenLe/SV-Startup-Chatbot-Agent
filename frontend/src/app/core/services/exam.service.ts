// ========================================
// EXAM SERVICE - ANGULAR TYPESCRIPT
// Student exam schedule service with full type safety
// ========================================

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';

// ========================================
// TYPE DEFINITIONS
// ========================================

export interface Course {
  id: number;
  code: string;
  name: string;
  credits: number;
}

export interface Exam {
  id: number;
  course_id: number;
  exam_type: 'midterm' | 'final' | 'practical' | 'quiz' | 'makeup';
  exam_date: string; // ISO date string
  exam_time: string; // HH:MM:SS
  duration: number; // minutes
  room: string;
  building?: string;
  max_students?: number;
  notes?: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'postponed';
  semester: string;
  academic_year: number;
  created_at: string;
  updated_at: string;
  course?: Course;
}

export interface ExamWithCountdown extends Exam {
  daysUntil: number;
  isUrgent: boolean;
  isToday: boolean;
}

export interface ExamConflict {
  date: string;
  examCount: number;
  exams: Array<{
    id: number;
    courseCode: string;
    courseName: string;
    startTime: string;
    duration: number;
    room: string;
  }>;
}

export interface MonthCalendar {
  month: number;
  year: number;
  monthName: string;
  exams: Exam[];
}

export interface ExamStatistics {
  totalExams: number;
  completedExams: number;
  upcomingExams: number;
  completionRate: string; // percentage as string
  examsByMonth: { [key: string]: number };
  examsByType: { [key: string]: number };
  semester: string;
  year: string;
}

// API Response wrapper
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// Specific response types
export interface AllExamsResponse {
  all: Exam[];
  today: Exam[];
  upcoming: Exam[];
  past: Exam[];
  totalExams: number;
  upcomingCount: number;
  todayCount: number;
}

export interface UpcomingExamsResponse {
  exams: ExamWithCountdown[];
  totalUpcoming: number;
  urgentExams: number;
}

export interface SemesterExamsResponse {
  semester: string;
  year: string;
  exams: Exam[];
  totalExams: number;
}

export interface ExamCalendarResponse {
  year: number;
  calendar: MonthCalendar[];
  totalMonthsWithExams: number;
  totalExams: number;
}

export interface ExamConflictsResponse {
  hasConflicts: boolean;
  conflictCount: number;
  conflicts: ExamConflict[];
  totalExamsChecked: number;
}

// ========================================
// EXAM SERVICE
// ========================================

@Injectable({
  providedIn: 'root'
})
export class ExamService {
  private apiUrl = `${environment.apiUrl}/students/exams`;

  constructor(private http: HttpClient) {}

  // ========================================
  // MAIN API METHODS
  // ========================================

  /**
   * Get all exams for authenticated student
   * @param filters - Optional filters (semester, year, upcoming)
   * @returns Observable of all exams categorized by status
   */
  getMyExams(filters?: {
    semester?: string;
    year?: number;
    upcoming?: boolean;
  }): Observable<ApiResponse<AllExamsResponse>> {
    let params = new HttpParams();
    
    if (filters?.semester) {
      params = params.set('semester', filters.semester);
    }
    if (filters?.year) {
      params = params.set('year', filters.year.toString());
    }
    if (filters?.upcoming) {
      params = params.set('upcoming', 'true');
    }

    return this.http.get<ApiResponse<AllExamsResponse>>(this.apiUrl, { params });
  }

  /**
   * Get upcoming exams (next 30 days)
   * @returns Observable of upcoming exams with countdown
   */
  getUpcomingExams(): Observable<ApiResponse<UpcomingExamsResponse>> {
    return this.http.get<ApiResponse<UpcomingExamsResponse>>(`${this.apiUrl}/upcoming`);
  }

  /**
   * Get exams for specific semester
   * @param semester - Semester number (1, 2, 3)
   * @param year - Optional academic year
   * @returns Observable of semester exams
   */
  getExamsBySemester(
    semester: number,
    year?: number
  ): Observable<ApiResponse<SemesterExamsResponse>> {
    let params = new HttpParams();
    if (year) {
      params = params.set('year', year.toString());
    }

    return this.http.get<ApiResponse<SemesterExamsResponse>>(
      `${this.apiUrl}/semester/${semester}`,
      { params }
    );
  }

  /**
   * Get exam calendar (grouped by month)
   * @param year - Academic year (default: current year)
   * @returns Observable of exam calendar
   */
  getExamCalendar(year?: number): Observable<ApiResponse<ExamCalendarResponse>> {
    let params = new HttpParams();
    if (year) {
      params = params.set('year', year.toString());
    }

    return this.http.get<ApiResponse<ExamCalendarResponse>>(
      `${this.apiUrl}/calendar`,
      { params }
    );
  }

  /**
   * Check for exam conflicts (same day exams)
   * @param filters - Optional filters (semester, year)
   * @returns Observable of exam conflicts
   */
  checkExamConflicts(filters?: {
    semester?: string;
    year?: number;
  }): Observable<ApiResponse<ExamConflictsResponse>> {
    let params = new HttpParams();
    
    if (filters?.semester) {
      params = params.set('semester', filters.semester);
    }
    if (filters?.year) {
      params = params.set('year', filters.year.toString());
    }

    return this.http.get<ApiResponse<ExamConflictsResponse>>(
      `${this.apiUrl}/conflicts`,
      { params }
    );
  }

  /**
   * Get exam statistics summary
   * @param filters - Optional filters (semester, year)
   * @returns Observable of exam statistics
   */
  getExamStatistics(filters?: {
    semester?: string;
    year?: number;
  }): Observable<ApiResponse<ExamStatistics>> {
    let params = new HttpParams();
    
    if (filters?.semester) {
      params = params.set('semester', filters.semester);
    }
    if (filters?.year) {
      params = params.set('year', filters.year.toString());
    }

    return this.http.get<ApiResponse<ExamStatistics>>(
      `${this.apiUrl}/statistics`,
      { params }
    );
  }

  // ========================================
  // HELPER METHODS
  // ========================================

  /**
   * Calculate days until exam
   * @param examDate - Exam date string (ISO format)
   * @returns Number of days until exam
   */
  calculateDaysUntil(examDate: string): number {
    const now = new Date();
    const exam = new Date(examDate);
    const diffTime = exam.getTime() - now.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  /**
   * Check if exam is urgent (within 7 days)
   * @param examDate - Exam date string
   * @returns True if exam is within 7 days
   */
  isExamUrgent(examDate: string): boolean {
    const daysUntil = this.calculateDaysUntil(examDate);
    return daysUntil >= 0 && daysUntil <= 7;
  }

  /**
   * Check if exam is today
   * @param examDate - Exam date string
   * @returns True if exam is today
   */
  isExamToday(examDate: string): boolean {
    const now = new Date();
    const exam = new Date(examDate);
    return now.toDateString() === exam.toDateString();
  }

  /**
   * Format exam date for display
   * @param examDate - Exam date string
   * @returns Formatted date string (e.g., "Thứ 2, 25/12/2024")
   */
  formatExamDate(examDate: string): string {
    const date = new Date(examDate);
    const dayNames = ['Chủ Nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
    const dayName = dayNames[date.getDay()];
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    
    return `${dayName}, ${day}/${month}/${year}`;
  }

  /**
   * Format exam time for display
   * @param examTime - Exam time string (HH:MM:SS)
   * @returns Formatted time string (e.g., "07:00")
   */
  formatExamTime(examTime: string): string {
    return examTime.substring(0, 5); // Get HH:MM
  }

  /**
   * Calculate exam end time
   * @param startTime - Start time string (HH:MM:SS)
   * @param duration - Duration in minutes
   * @returns End time string (HH:MM)
   */
  calculateEndTime(startTime: string, duration: number): string {
    const [hours, minutes] = startTime.split(':').map(Number);
    const totalMinutes = hours * 60 + minutes + duration;
    const endHours = Math.floor(totalMinutes / 60);
    const endMinutes = totalMinutes % 60;
    
    return `${String(endHours).padStart(2, '0')}:${String(endMinutes).padStart(2, '0')}`;
  }

  /**
   * Get exam type display name
   * @param examType - Exam type
   * @returns Vietnamese display name
   */
  getExamTypeDisplayName(examType: Exam['exam_type']): string {
    const typeNames: Record<Exam['exam_type'], string> = {
      midterm: 'Giữa kỳ',
      final: 'Cuối kỳ',
      practical: 'Thực hành',
      quiz: 'Kiểm tra',
      makeup: 'Thi lại'
    };
    
    return typeNames[examType] || examType;
  }

  /**
   * Get exam status display name and color
   * @param status - Exam status
   * @returns Object with display name and color class
   */
  getExamStatusInfo(status: Exam['status']): { name: string; color: string } {
    const statusInfo: Record<Exam['status'], { name: string; color: string }> = {
      scheduled: { name: 'Đã lên lịch', color: 'primary' },
      completed: { name: 'Đã hoàn thành', color: 'success' },
      cancelled: { name: 'Đã hủy', color: 'warn' },
      postponed: { name: 'Hoãn lại', color: 'accent' }
    };
    
    return statusInfo[status] || { name: status, color: 'default' };
  }

  /**
   * Group exams by date
   * @param exams - Array of exams
   * @returns Map of date to exams
   */
  groupExamsByDate(exams: Exam[]): Map<string, Exam[]> {
    const grouped = new Map<string, Exam[]>();
    
    exams.forEach(exam => {
      const dateKey = exam.exam_date.split('T')[0]; // Get YYYY-MM-DD
      const existing = grouped.get(dateKey) || [];
      grouped.set(dateKey, [...existing, exam]);
    });
    
    return grouped;
  }

  /**
   * Group exams by course
   * @param exams - Array of exams
   * @returns Map of course code to exams
   */
  groupExamsByCourse(exams: Exam[]): Map<string, Exam[]> {
    const grouped = new Map<string, Exam[]>();
    
    exams.forEach(exam => {
      if (exam.course) {
        const courseCode = exam.course.code;
        const existing = grouped.get(courseCode) || [];
        grouped.set(courseCode, [...existing, exam]);
      }
    });
    
    return grouped;
  }

  /**
   * Sort exams by date and time
   * @param exams - Array of exams
   * @returns Sorted array
   */
  sortExamsByDateTime(exams: Exam[]): Exam[] {
    return exams.sort((a, b) => {
      const dateCompare = new Date(a.exam_date).getTime() - new Date(b.exam_date).getTime();
      if (dateCompare !== 0) return dateCompare;
      
      // If same date, sort by time
      return a.exam_time.localeCompare(b.exam_time);
    });
  }

  /**
   * Filter exams by date range
   * @param exams - Array of exams
   * @param startDate - Start date
   * @param endDate - End date
   * @returns Filtered array
   */
  filterExamsByDateRange(exams: Exam[], startDate: Date, endDate: Date): Exam[] {
    return exams.filter(exam => {
      const examDate = new Date(exam.exam_date);
      return examDate >= startDate && examDate <= endDate;
    });
  }

  /**
   * Get next upcoming exam
   * @param exams - Array of exams
   * @returns Next exam or undefined
   */
  getNextUpcomingExam(exams: Exam[]): Exam | undefined {
    const now = new Date();
    const upcomingExams = exams.filter(exam => new Date(exam.exam_date) > now);
    const sorted = this.sortExamsByDateTime(upcomingExams);
    return sorted[0];
  }
}
