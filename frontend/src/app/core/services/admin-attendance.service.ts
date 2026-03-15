import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';

// API Response wrapper
interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

// Student attendance record
export interface StudentAttendanceRecord {
  attendanceId: number;
  studentId: string;
  studentName: string;
  courseId: number;
  courseCode: string;
  courseName: string;
  date: string;
  sessionNumber: number;
  status: 'present' | 'absent' | 'late' | 'excused';
  notes?: string;
  updatedBy?: string;
  updatedAt?: string;
}

// Student attendance summary
export interface StudentAttendanceSummary {
  studentId: string;
  studentName: string;
  className: string;
  courses: CourseAttendanceDetail[];
  overallStatistics: {
    totalCourses: number;
    totalSessions: number;
    presentCount: number;
    absentCount: number;
    lateCount: number;
    excusedCount: number;
    averageAttendanceRate: number;
  };
  atRiskCourses: AtRiskCourse[];
}

export interface CourseAttendanceDetail {
  courseId: number;
  courseCode: string;
  courseName: string;
  instructorName: string;
  totalSessions: number;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  excusedCount: number;
  attendanceRate: number;
}

export interface AtRiskCourse {
  courseId: number;
  courseCode: string;
  courseName: string;
  attendanceRate: number;
  absentCount: number;
  totalSessions: number;
  warningLevel: 'warning' | 'danger';
}

// At-risk students
export interface AtRiskStudent {
  studentId: string;
  studentName: string;
  className: string;
  email?: string;
  atRiskCoursesCount: number;
  overallAttendanceRate: number;
  courses: {
    courseCode: string;
    courseName: string;
    attendanceRate: number;
    absentCount: number;
    warningLevel: 'warning' | 'danger';
  }[];
}

export interface AtRiskStudentsResponse {
  students: AtRiskStudent[];
  totalAtRisk: number;
  thresholdRate: number;
}

// Attendance statistics
export interface AttendanceStatistics {
  totalStudents: number;
  totalCourses: number;
  totalSessions: number;
  overallAttendanceRate: number;
  statusBreakdown: {
    present: number;
    absent: number;
    late: number;
    excused: number;
  };
  atRiskCount: number;
  trendData?: {
    date: string;
    rate: number;
  }[];
}

@Injectable({
  providedIn: 'root'
})
export class AdminAttendanceService {
  private apiUrl = `${environment.apiUrl}/v2/admin/attendance`;

  constructor(private http: HttpClient) {}

  /**
   * Get attendance summary for a specific student
   */
  getStudentAttendance(studentId: string): Observable<ApiResponse<StudentAttendanceSummary>> {
    return this.http.get<ApiResponse<StudentAttendanceSummary>>(
      `${this.apiUrl}/student/${studentId}`
    );
  }

  /**
   * Get list of at-risk students
   * @param thresholdRate Minimum attendance rate (default: 80%)
   */
  getAtRiskStudents(thresholdRate: number = 80): Observable<ApiResponse<AtRiskStudentsResponse>> {
    const params = new HttpParams().set('thresholdRate', thresholdRate.toString());
    return this.http.get<ApiResponse<AtRiskStudentsResponse>>(
      `${this.apiUrl}/at-risk`,
      { params }
    );
  }

  /**
   * Get overall attendance statistics
   * @param startDate Optional start date (YYYY-MM-DD)
   * @param endDate Optional end date (YYYY-MM-DD)
   */
  getAttendanceStatistics(
    startDate?: string,
    endDate?: string
  ): Observable<ApiResponse<AttendanceStatistics>> {
    let params = new HttpParams();
    if (startDate) params = params.set('startDate', startDate);
    if (endDate) params = params.set('endDate', endDate);
    
    return this.http.get<ApiResponse<AttendanceStatistics>>(
      `${this.apiUrl}/statistics`,
      { params }
    );
  }

  /**
   * Update a student's attendance record
   * @param attendanceId Attendance record ID
   * @param data Updated data (status, notes)
   */
  updateAttendanceRecord(
    attendanceId: number,
    data: {
      status?: 'present' | 'absent' | 'late' | 'excused';
      notes?: string;
    }
  ): Observable<ApiResponse<StudentAttendanceRecord>> {
    return this.http.put<ApiResponse<StudentAttendanceRecord>>(
      `${this.apiUrl}/${attendanceId}`,
      data
    );
  }

  /**
   * Search students by name or ID
   * @param searchTerm Search query
   */
  searchStudents(searchTerm: string): Observable<ApiResponse<{ studentId: string; studentName: string; className: string }[]>> {
    const params = new HttpParams().set('search', searchTerm);
    return this.http.get<ApiResponse<{ studentId: string; studentName: string; className: string }[]>>(
      `${this.apiUrl}/search-students`,
      { params }
    );
  }
}
