/**
 * Student Home API Service
 * Service cho student home page - gọi các API của sinh viên đã đăng nhập
 */

import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, forkJoin } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ApiResponse,
  StudentProfile,
  UpdateProfileRequest,
  PhotoUploadResponse,
  CourseSchedule,
  AttendanceStats,
  AcademicStats,
  TuitionInfo,
  ExamSchedule
} from '../../shared/models/student-home.model';

@Injectable({
  providedIn: 'root'
})
export class StudentHomeService {
  private apiUrl = `${environment.apiUrl}/student`;

  constructor(private http: HttpClient) {}

  /**
   * Lấy token từ localStorage
   */
  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  /**
   * 1. GET /api/student/profile
   * Lấy thông tin profile của sinh viên
   */
  getProfile(): Observable<ApiResponse<StudentProfile>> {
    return this.http.get<ApiResponse<StudentProfile>>(
      `${this.apiUrl}/profile`,
      { headers: this.getHeaders() }
    );
  }

  /**
   * 2. PUT /api/student/profile
   * Cập nhật thông tin profile
   */
  updateProfile(data: UpdateProfileRequest): Observable<ApiResponse<StudentProfile>> {
    return this.http.put<ApiResponse<StudentProfile>>(
      `${this.apiUrl}/profile`,
      data,
      { headers: this.getHeaders() }
    );
  }

  /**
   * 3. POST /api/student/profile/photo
   * Upload ảnh đại diện
   */
  uploadPhoto(file: File): Observable<ApiResponse<PhotoUploadResponse>> {
    const formData = new FormData();
    formData.append('student_photo', file);

    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
      // Don't set Content-Type for FormData - browser will set it with boundary
    });

    return this.http.post<ApiResponse<PhotoUploadResponse>>(
      `${this.apiUrl}/profile/photo`,
      formData,
      { headers }
    );
  }

  /**
   * 4. GET /api/student/schedule
   * Lấy lịch học
   */
  getSchedule(params?: {
    date?: string;
    week?: string;
    semester?: string;
    day_of_week?: number;
  }): Observable<ApiResponse<CourseSchedule[]>> {
    let url = `${this.apiUrl}/schedule`;
    
    if (params) {
      const queryParams = new URLSearchParams();
      if (params.date) queryParams.set('date', params.date);
      if (params.week) queryParams.set('week', params.week);
      if (params.semester) queryParams.set('semester', params.semester);
      if (params.day_of_week !== undefined) {
        queryParams.set('day_of_week', params.day_of_week.toString());
      }
      
      if (queryParams.toString()) {
        url += `?${queryParams.toString()}`;
      }
    }

    return this.http.get<ApiResponse<CourseSchedule[]>>(
      url,
      { headers: this.getHeaders() }
    );
  }

  /**
   * 5. GET /api/student/attendance
   * Lấy thống kê điểm danh
   */
  getAttendance(): Observable<ApiResponse<AttendanceStats>> {
    return this.http.get<ApiResponse<AttendanceStats>>(
      `${this.apiUrl}/attendance`,
      { headers: this.getHeaders() }
    );
  }

  /**
   * 6. GET /api/student/academic-stats
   * Lấy thống kê học tập (GPA, tín chỉ, lịch sử học kỳ)
   */
  getAcademicStats(): Observable<ApiResponse<AcademicStats>> {
    return this.http.get<ApiResponse<AcademicStats>>(
      `${this.apiUrl}/academic-stats`,
      { headers: this.getHeaders() }
    );
  }

  /**
   * 7. GET /api/student/tuition
   * Lấy thông tin học phí
   */
  getTuition(): Observable<ApiResponse<TuitionInfo>> {
    return this.http.get<ApiResponse<TuitionInfo>>(
      `${this.apiUrl}/tuition`,
      { headers: this.getHeaders() }
    );
  }

  /**
   * 8. GET /api/student/exam-schedule
   * Lấy lịch thi
   */
  getExamSchedule(): Observable<ApiResponse<ExamSchedule>> {
    return this.http.get<ApiResponse<ExamSchedule>>(
      `${this.apiUrl}/exam-schedule`,
      { headers: this.getHeaders() }
    );
  }

  /**
   * Load all data for student home page
   * Tải tất cả dữ liệu cần thiết cho trang chủ sinh viên
   */
  loadAllHomeData(): Observable<{
    profile: ApiResponse<StudentProfile>;
    schedule: ApiResponse<CourseSchedule[]>;
    attendance: ApiResponse<AttendanceStats>;
    academicStats: ApiResponse<AcademicStats>;
    tuition: ApiResponse<TuitionInfo>;
    examSchedule: ApiResponse<ExamSchedule>;
  }> {
    return forkJoin({
      profile: this.getProfile(),
      schedule: this.getSchedule(),
      attendance: this.getAttendance(),
      academicStats: this.getAcademicStats(),
      tuition: this.getTuition(),
      examSchedule: this.getExamSchedule()
    });
  }
}
