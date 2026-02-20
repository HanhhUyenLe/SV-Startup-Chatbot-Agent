import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';
import { ApiResponse } from '@shared/models';

export interface AttendanceRecord {
  id: number;
  date: Date;
  startTime: string;
  endTime: string;
  room: string;
  building: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  checkedInAt?: Date;
  notes?: string;
}

export interface CourseAttendance {
  courseId: number;
  courseCode: string;
  courseName: string;
  credits?: number;
  instructorName?: string;
  totalSessions: number;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  excusedCount?: number;
  attendanceRate: number;
  attendanceScore?: number;
  records?: AttendanceRecord[];
}

export interface AttendanceSummary {
  totalCourses: number;
  totalSessions: number;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  excusedCount: number;
  averageAttendanceRate: number;
  courses: CourseAttendance[];
}

export interface AttendanceWarning {
  course_id: number;
  course_code: string;
  course_name: string;
  attendance_rate: number;
  absent_count: number;
  absences_allowed: number;
  threshold: number;
  warning_level: 'danger' | 'warning';
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class AttendanceService {
  private apiUrl = `${environment.apiUrl}/v2/students/attendance`;

  constructor(private http: HttpClient) {}

  /**
   * Get student attendance summary
   */
  getAttendance(semester?: number, year?: string, courseId?: number, status?: string): Observable<ApiResponse<AttendanceSummary>> {
    let params = new HttpParams();
    if (semester) params = params.set('semester', semester.toString());
    if (year) params = params.set('year', year);
    if (courseId) params = params.set('courseId', courseId.toString());
    if (status) params = params.set('status', status);

    return this.http.get<ApiResponse<AttendanceSummary>>(`${this.apiUrl}/summary`, { params });
  }

  /**
   * Get attendance for specific course
   */
  getAttendanceByCourse(courseId: number, semester?: number, year?: string): Observable<ApiResponse<CourseAttendance>> {
    let params = new HttpParams();
    if (semester) params = params.set('semester', semester.toString());
    if (year) params = params.set('year', year);

    return this.http.get<ApiResponse<CourseAttendance>>(`${this.apiUrl}/course/${courseId}`, { params });
  }

  /**
   * Get attendance statistics
   */
  getStatistics(semester?: number, year?: string): Observable<ApiResponse<AttendanceSummary>> {
    return this.getAttendance(semester, year);
  }

  /**
   * Get attendance warnings (< 80% or < 70%)
   */
  getAttendanceWarnings(): Observable<ApiResponse<{ warnings: AttendanceWarning[] }>> {
    return this.http.get<ApiResponse<{ warnings: AttendanceWarning[] }>>(`${this.apiUrl}/warnings`);
  }

  /**
   * Submit excuse for absence
   */
  submitExcuse(attendanceRecordId: number, reason: string, attachmentUrl?: string): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/excuse`, {
      attendanceRecordId,
      reason,
      attachmentUrl
    });
  }
}
