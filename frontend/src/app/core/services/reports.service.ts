/**
 * Reports Service - Service for admin reports and analytics
 * Handles all /api/admin/reports/* endpoints
 */

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../../shared/models';

// ============= INTERFACES =============

export interface DashboardSummary {
  overview: {
    total_students: number;
    total_instructors: number;
    total_courses: number;
    total_faculties: number;
    attendance_rate_30d: number;
  };
  enrollment_by_faculty: Array<{
    id: number;
    faculty_name: string;
    student_count: number;
  }>;
}

export interface StudentPerformance {
  student_id: number;
  student_code: string;
  full_name: string;
  email: string;
  major: string;
  status: string;
  attendance: {
    total_sessions: number;
    present: number;
    late: number;
    absent: number;
    excused: number;
    attendance_rate: number;
  };
}

export interface CoursePerformance {
  course_id: number;
  course_code: string;
  course_name: string;
  credits: number;
  total_sections: number;
  total_enrolled: number;
  attendance_rate: number;
  total_attendance_records: number;
  instructors: string[];
}

export interface InstructorWorkload {
  instructor_id: number;
  employee_id: string;
  full_name: string;
  email: string;
  department: string;
  position: string;
  workload: {
    total_courses: number;
    total_sections: number;
    total_credits: number;
    total_students: number;
    estimated_teaching_hours: number;
  };
  courses: string[];
}

export interface AttendanceSummary {
  overall_statistics: {
    total_records: number;
    present: number;
    late: number;
    absent: number;
    excused: number;
    overall_attendance_rate: number;
  };
  trend_by_date: Array<{
    date: string;
    total: number;
    present: number;
    late: number;
    absent: number;
    excused: number;
    attendance_rate: number;
  }>;
  by_course: Array<{
    course_id: number;
    course_code: string;
    course_name: string;
    total: number;
    present: number;
    late: number;
    absent: number;
    excused: number;
    attendance_rate: number;
  }>;
  filters_applied: any;
}

export interface EnrollmentTrends {
  trends: Array<{
    year: number;
    total: number;
    active: number;
    inactive: number;
    graduated: number;
    suspended: number;
    by_major: { [majorName: string]: number };
  }>;
  filters_applied: any;
}

export interface FacultyStatistics {
  faculties: Array<{
    faculty_id: number;
    faculty_name: string;
    faculty_code: string;
    description?: string;
    statistics: {
      total_majors: number;
      total_programs: number;
      total_students: number;
      active_students: number;
      inactive_students: number;
      average_students_per_major: number;
    };
    majors: Array<{
      major_id: number;
      major_name: string;
      student_count: number;
    }>;
  }>;
  filters_applied: any;
}

export interface GradeDistribution {
  overview: {
    total_students: number;
    passed: number;
    failed: number;
    pass_rate: number;
    average_grade: number;
  };
  distribution: Array<{
    grade_range: string;
    label: string;
    count: number;
    percentage: number;
  }>;
  by_course: Array<{
    course_code: string;
    course_name: string;
    average_grade: number;
    pass_rate: number;
    total_students: number;
  }>;
  note?: string;
  filters_applied: any;
}

export interface SystemOverview {
  statistics: {
    students: {
      total: number;
      active: number;
      inactive: number;
      graduated: number;
    };
    instructors: {
      total: number;
      active: number;
    };
    courses: {
      total: number;
      active: number;
    };
    faculties: {
      total: number;
      active: number;
    };
    attendance: {
      total_records: number;
      attendance_rate: number;
    };
  };
  filters_applied: any;
}

@Injectable({
  providedIn: 'root'
})
export class ReportsService {
  private readonly apiUrl = `${environment.apiUrl}/admin/reports`;

  constructor(private http: HttpClient) {}

  /**
   * Get dashboard summary with overall metrics
   * GET /api/admin/reports/dashboard
   */
  getDashboard(): Observable<ApiResponse<DashboardSummary>> {
    return this.http.get<ApiResponse<DashboardSummary>>(`${this.apiUrl}/dashboard`);
  }

  /**
   * Get student performance report
   * GET /api/admin/reports/student-performance
   */
  getStudentPerformance(params?: {
    student_id?: number;
    major_id?: number;
    semester?: string;
    status?: string;
  }): Observable<ApiResponse<{ students: StudentPerformance[]; filters_applied: any }>> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        const value = (params as any)[key];
        if (value !== undefined && value !== null) {
          httpParams = httpParams.set(key, value.toString());
        }
      });
    }
    return this.http.get<ApiResponse<{ students: StudentPerformance[]; filters_applied: any }>>(
      `${this.apiUrl}/student-performance`,
      { params: httpParams }
    );
  }

  /**
   * Get course performance report
   * GET /api/admin/reports/course-performance
   */
  getCoursePerformance(params?: {
    course_id?: number;
    semester?: string;
    faculty_id?: number;
  }): Observable<ApiResponse<{ courses: CoursePerformance[]; filters_applied: any }>> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        const value = (params as any)[key];
        if (value !== undefined && value !== null) {
          httpParams = httpParams.set(key, value.toString());
        }
      });
    }
    return this.http.get<ApiResponse<{ courses: CoursePerformance[]; filters_applied: any }>>(
      `${this.apiUrl}/course-performance`,
      { params: httpParams }
    );
  }

  /**
   * Get instructor workload report
   * GET /api/admin/reports/instructor-workload
   */
  getInstructorWorkload(params?: {
    instructor_id?: number;
    semester?: string;
    department?: string;
  }): Observable<ApiResponse<{ instructors: InstructorWorkload[]; filters_applied: any }>> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        const value = (params as any)[key];
        if (value !== undefined && value !== null) {
          httpParams = httpParams.set(key, value.toString());
        }
      });
    }
    return this.http.get<ApiResponse<{ instructors: InstructorWorkload[]; filters_applied: any }>>(
      `${this.apiUrl}/instructor-workload`,
      { params: httpParams }
    );
  }

  /**
   * Get attendance summary report
   * GET /api/admin/reports/attendance-summary
   */
  getAttendanceSummary(params?: {
    date_from?: string;
    date_to?: string;
    semester?: string;
    course_id?: number;
    faculty_id?: number;
  }): Observable<ApiResponse<AttendanceSummary>> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        const value = (params as any)[key];
        if (value !== undefined && value !== null) {
          httpParams = httpParams.set(key, value.toString());
        }
      });
    }
    return this.http.get<ApiResponse<AttendanceSummary>>(
      `${this.apiUrl}/attendance-summary`,
      { params: httpParams }
    );
  }

  /**
   * Get enrollment trends report
   * GET /api/admin/reports/enrollment-trends
   */
  getEnrollmentTrends(params?: {
    year_from?: number;
    year_to?: number;
    major_id?: number;
    faculty_id?: number;
  }): Observable<ApiResponse<EnrollmentTrends>> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        const value = (params as any)[key];
        if (value !== undefined && value !== null) {
          httpParams = httpParams.set(key, value.toString());
        }
      });
    }
    return this.http.get<ApiResponse<EnrollmentTrends>>(
      `${this.apiUrl}/enrollment-trends`,
      { params: httpParams }
    );
  }

  /**
   * Get faculty statistics report
   * GET /api/admin/reports/faculty-statistics
   */
  getFacultyStatistics(params?: {
    faculty_id?: number;
  }): Observable<ApiResponse<FacultyStatistics>> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        const value = (params as any)[key];
        if (value !== undefined && value !== null) {
          httpParams = httpParams.set(key, value.toString());
        }
      });
    }
    return this.http.get<ApiResponse<FacultyStatistics>>(
      `${this.apiUrl}/faculty-statistics`,
      { params: httpParams }
    );
  }

  /**
   * Get grade distribution report
   * GET /api/admin/reports/grade-distribution
   */
  getGradeDistribution(params?: {
    course_id?: number;
    semester?: string;
    major_id?: number;
  }): Observable<ApiResponse<GradeDistribution>> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        const value = (params as any)[key];
        if (value !== undefined && value !== null) {
          httpParams = httpParams.set(key, value.toString());
        }
      });
    }
    return this.http.get<ApiResponse<GradeDistribution>>(
      `${this.apiUrl}/grade-distribution`,
      { params: httpParams }
    );
  }

  /**
   * Get comprehensive system overview
   * GET /api/admin/reports/overview
   */
  getSystemOverview(params?: {
    semester?: string;
  }): Observable<ApiResponse<SystemOverview>> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        const value = (params as any)[key];
        if (value !== undefined && value !== null) {
          httpParams = httpParams.set(key, value.toString());
        }
      });
    }
    return this.http.get<ApiResponse<SystemOverview>>(
      `${this.apiUrl}/overview`,
      { params: httpParams }
    );
  }
}
