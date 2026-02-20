import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

// ============================================
// RESPONSE INTERFACES (Real Database)
// ============================================

export interface ScheduleByDay {
  monday: DaySchedule[];
  tuesday: DaySchedule[];
  wednesday: DaySchedule[];
  thursday: DaySchedule[];
  friday: DaySchedule[];
  saturday: DaySchedule[];
  sunday: DaySchedule[];
}

export interface DaySchedule {
  id: number;
  course_code: string;
  course_name: string;
  credits: number;
  start_time: string;
  end_time: string;
  room: string;
  building: string;
  instructor_name?: string;
  instructor?: string;
}

export interface WeeklyScheduleResponse {
  schedule_by_day: ScheduleByDay;
  total_courses: number;
  semester: number;
  year: number;
}

export interface AttendanceSummary {
  total_classes: number;
  present: number;
  absent: number;
  late: number;
  attendance_rate: number;
  status: 'good' | 'warning' | 'critical';
}

export interface CourseAttendance {
  course_id: number;
  course_code: string;
  course_name: string;
  total: number;
  present: number;
  absent: number;
  late: number;
  attendance_rate: number;
  status: 'good' | 'warning' | 'critical';
}

export interface AttendanceRecord {
  date: string;
  course: string;
  status: string;
  notes?: string;
}

export interface AttendanceResponse {
  summary: AttendanceSummary;
  by_course: CourseAttendance[];
  recent_records: AttendanceRecord[];
}

export interface ExamInfo {
  course_code: string;
  course_name: string;
  exam_type: string;
  exam_date: string;
  exam_time: string;
  duration: number;
  room: string;
  building: string;
  notes?: string;
  days_until: number;
  is_soon: boolean;
}

export interface ExamsResponse {
  exams: ExamInfo[];
  total: number;
  upcoming_count: number;
}

export interface TuitionRecord {
  semester: string;
  academic_year: number;
  total_amount: number;
  paid_amount: number;
  debt_amount: number;
  due_date: string;
  status: string;
  is_overdue: boolean;
  notes?: string;
}

export interface TuitionSummary {
  total_fee: number;
  total_paid: number;
  total_debt: number;
  status: 'paid' | 'partial' | 'overdue';
  payment_rate: number;
}

export interface TuitionResponse {
  summary: TuitionSummary;
  records: TuitionRecord[];
}

export interface GradeRecord {
  id: number;
  course_code: string;
  course_name: string;
  credits: number;
  midterm_grade: number;
  final_grade: number;
  total_grade: number;
  letter_grade: string;
  semester: number;
  year: number;
  status: 'pass' | 'fail' | 'incomplete';
}

export interface GradesResponse {
  gpa: number;
  total_credits: number;
  total_courses: number;
  recent_grades: GradeRecord[];
  all_grades: GradeRecord[];
  semester?: number;
  year?: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

// ============================================
// SERVICE
// ============================================

/**
 * Student Dashboard Service
 * Handles real database API calls for student dashboard widgets
 * Uses new /api/student/dashboard endpoints (NOT mock data)
 */
@Injectable({
  providedIn: 'root'
})
export class StudentDashboardService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/student/dashboard`;

  /**
   * Get student's weekly schedule from course_schedules table
   * @param semester Optional semester (default: current)
   * @param year Optional year (default: current)
   */
  getWeeklySchedule(semester?: number, year?: number): Observable<WeeklyScheduleResponse> {
    let params = new HttpParams();
    if (semester) params = params.set('semester', semester.toString());
    if (year) params = params.set('year', year.toString());

    return this.http
      .get<ApiResponse<WeeklyScheduleResponse>>(`${this.apiUrl}/schedule`, { params })
      .pipe(map(response => response.data));
  }

  /**
   * Get student's attendance summary with statistics
   * @param semester Optional semester (default: current)
   * @param year Optional year (default: current)
   */
  getAttendanceSummary(semester?: number, year?: number): Observable<AttendanceResponse> {
    let params = new HttpParams();
    if (semester) params = params.set('semester', semester.toString());
    if (year) params = params.set('year', year.toString());

    return this.http
      .get<ApiResponse<AttendanceResponse>>(`${this.apiUrl}/attendance`, { params })
      .pipe(map(response => response.data));
  }

  /**
   * Get upcoming exams for enrolled courses
   * @param semester Optional semester filter
   * @param year Optional year filter
   * @param limit Optional limit on number of exams
   */
  getUpcomingExams(semester?: number, year?: number, limit?: number): Observable<ExamsResponse> {
    let params = new HttpParams();
    if (semester) params = params.set('semester', semester.toString());
    if (year) params = params.set('year', year.toString());
    if (limit) params = params.set('limit', limit.toString());

    return this.http
      .get<ApiResponse<ExamsResponse>>(`${this.apiUrl}/exams`, { params })
      .pipe(map(response => response.data));
  }

  /**
   * Get tuition payment status
   * @param semester Optional semester filter
   * @param year Optional year filter
   */
  getTuitionStatus(semester?: number, year?: number): Observable<TuitionResponse> {
    let params = new HttpParams();
    if (semester) params = params.set('semester', semester.toString());
    if (year) params = params.set('year', year.toString());

    return this.http
      .get<ApiResponse<TuitionResponse>>(`${this.apiUrl}/tuition`, { params })
      .pipe(map(response => response.data));
  }

  /**
   * Get student's grades and GPA
   * @param semester Optional semester filter
   * @param year Optional year filter
   */
  getStudentGrades(semester?: number, year?: number): Observable<GradesResponse> {
    let params = new HttpParams();
    if (semester) params = params.set('semester', semester.toString());
    if (year) params = params.set('year', year.toString());

    return this.http
      .get<ApiResponse<GradesResponse>>(`${this.apiUrl}/grades`, { params })
      .pipe(map(response => response.data));
  }
}
