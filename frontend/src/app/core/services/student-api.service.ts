/**
 * Student API Service - API calls for authenticated students
 * Service gọi API cho sinh viên đã đăng nhập (không phải admin)
 */

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';

// Models
export interface StudentProfile {
  id: number;
  user_id: number;
  student_code: string;
  major_id: number;
  gpa: number;
  enrollment_year: number;
  status: 'active' | 'inactive' | 'graduated' | 'suspended';
  phone?: string;
  address?: string;
  date_of_birth?: string;
  gender?: 'male' | 'female' | 'other';
  photo_url?: string;
  user: {
    email: string;
    full_name: string;
    phone?: string;
  };
  major: {
    code: string;        // Changed from major_code
    name: string;        // Changed from major_name
    degree_type: string;
    faculty: {
      faculty_name: string;
      phone?: string;
    };
  };
}

export interface Schedule {
  id: number;
  course_id: number;
  day_of_week: number; // 2-7 (Mon-Sun)
  start_time: string;
  end_time: string;
  room: string;
  semester: string;
  status: 'ongoing' | 'upcoming' | 'completed';
  course: {
    code: string;        // Changed from course_code
    name: string;        // Changed from course_name
    credits: number;
  };
  instructor: {
    degree: string;      // From instructor model
    department?: string;
    phone?: string;
    user: {              // Nested user data
      full_name: string;
      email: string;
    };
  };
}

export interface AttendanceRecord {
  id: number;
  schedule_id: number;
  date: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  notes?: string;
  schedule: {
    course: {
      code: string;    // Changed from course_code
      name: string;    // Changed from course_name
    };
  };
}

export interface AttendanceStatistics {
  total: number;
  present: number;
  absent: number;
  late: number;
  excused: number;
  attendance_rate: number; // Percentage
}

export interface AcademicStats {
  gpa: number;
  gpa_semester: number;
  total_credits: number;
  required_credits: number;
  credits_progress: number; // Percentage
  current_semester: number;
  total_semesters: number;
  enrollment_year: number;
  classification: string; // Giỏi, Khá, Trung bình, Yếu
}

export interface Notification {
  id: number;
  type: 'deadline' | 'grade' | 'announcement' | 'event';
  title: string;
  message: string;
  priority: 'high' | 'medium' | 'low';
  timestamp: string;
  read: boolean;
}

export interface TuitionInfo {
  semester: string;
  amount: number;
  paid: boolean;
  paid_amount: number;
  remaining: number;
  deadline: string;
  days_left: number;
  payment_methods: Array<{
    id: number;
    name: string;
    account?: string;
    location?: string;
    url?: string;
  }>;
  history: Array<{
    semester: string;
    amount: number;
    paid: boolean;
    paid_date?: string;
    payment_method?: string;
  }>;
}

export interface ExamSchedule {
  id: number;
  course_code: string;  // Keep as is - mock data uses this
  course_name: string;  // Keep as is - mock data uses this
  exam_date: string;
  start_time: string;
  end_time: string;
  room: string;
  exam_type: string;
  notes?: string;
  days_left: number;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

@Injectable({
  providedIn: 'root'
})
export class StudentApiService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/student`;

  /**
   * Lấy thông tin profile sinh viên hiện tại
   * GET /api/student/profile
   */
  getProfile(): Observable<ApiResponse<StudentProfile>> {
    return this.http.get<ApiResponse<StudentProfile>>(`${this.apiUrl}/profile`);
  }

  /**
   * Cập nhật thông tin profile sinh viên
   * PUT /api/student/profile
   */
  updateProfile(data: {
    phone?: string;
    address?: string;
    date_of_birth?: string;
    gender?: 'male' | 'female' | 'other';
  }): Observable<ApiResponse<StudentProfile>> {
    return this.http.put<ApiResponse<StudentProfile>>(`${this.apiUrl}/profile`, data);
  }

  /**
   * Lấy lịch học (hôm nay hoặc theo ngày)
   * GET /api/student/schedule
   */
  getSchedule(params?: {
    date?: string; // YYYY-MM-DD
    week?: 'current' | 'next';
  }): Observable<ApiResponse<{
    schedules: Schedule[];
    date: string;
    day_of_week: number;
  }>> {
    return this.http.get<ApiResponse<{
      schedules: Schedule[];
      date: string;
      day_of_week: number;
    }>>(`${this.apiUrl}/schedule`, { params: params as any });
  }

  /**
   * Lấy danh sách điểm danh
   * GET /api/student/attendance
   */
  getAttendance(params?: {
    semester?: string;
    course_id?: number;
  }): Observable<ApiResponse<{
    records: AttendanceRecord[];
    statistics: AttendanceStatistics;
  }>> {
    return this.http.get<ApiResponse<{
      records: AttendanceRecord[];
      statistics: AttendanceStatistics;
    }>>(`${this.apiUrl}/attendance`, { params: params as any });
  }

  /**
   * Lấy thống kê học tập (GPA, tín chỉ, xếp loại)
   * GET /api/student/academic-stats
   */
  getAcademicStats(): Observable<ApiResponse<AcademicStats>> {
    return this.http.get<ApiResponse<AcademicStats>>(`${this.apiUrl}/academic-stats`);
  }

  /**
   * Lấy thông báo và alerts
   * GET /api/student/notifications
   */
  getNotifications(): Observable<ApiResponse<{
    notifications: Notification[];
    unread_count: number;
  }>> {
    return this.http.get<ApiResponse<{
      notifications: Notification[];
      unread_count: number;
    }>>(`${this.apiUrl}/notifications`);
  }

  /**
   * Lấy thông tin học phí
   * GET /api/student/tuition
   */
  getTuition(): Observable<ApiResponse<TuitionInfo>> {
    return this.http.get<ApiResponse<TuitionInfo>>(`${this.apiUrl}/tuition`);
  }

  /**
   * Lấy lịch thi
   * GET /api/student/exam-schedule
   */
  getExamSchedule(): Observable<ApiResponse<{
    exams: ExamSchedule[];
    total: number;
    upcoming: number;
  }>> {
    return this.http.get<ApiResponse<{
      exams: ExamSchedule[];
      total: number;
      upcoming: number;
    }>>(`${this.apiUrl}/exam-schedule`);
  }
}
