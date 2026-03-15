import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';

// DTO Interfaces for API responses
export interface CourseSchedule {
  id: number;
  course_code: string;
  course_name: string;
  room: string;
  building: string;
  instructor: string;
  start_time: string;
  end_time: string;
  period: string;
  credits: number;
}

export interface TodayScheduleResponse {
  date: string;
  day_of_week: string;
  schedules: CourseSchedule[];
  total_classes: number;
}

export interface AttendanceStats {
  current_semester: {
    semester: number;
    year: number;
    total_sessions: number;
    attended: number;
    absent: number;
    late: number;
    attendance_rate: number;
    status: 'good' | 'warning' | 'danger';
  };
  by_course: {
    course_code: string;
    course_name: string;
    total_sessions: number;
    attended: number;
    absent: number;
    late: number;
    attendance_rate: number;
    status: 'good' | 'warning' | 'danger';
  }[];
  alerts: {
    course_code: string;
    course_name: string;
    message: string;
    severity: 'info' | 'warning' | 'danger';
  }[];
}

export interface Exam {
  id: number;
  course_code: string;
  course_name: string;
  exam_type: 'midterm' | 'final';
  exam_date: string;
  exam_time: string;
  duration_minutes: number;
  room: string;
  building: string;
  note?: string;
  days_until: number;
}

export interface UpcomingExamsResponse {
  exams: Exam[];
  total: number;
  nearest_exam: Exam | null;
}

export interface TuitionInfo {
  current_semester: {
    semester: number;
    year: number;
    total_fee: number;
    paid: number;
    debt: number;
    payment_deadline: string;
    days_until_deadline: number;
    status: 'paid' | 'partial' | 'unpaid' | 'overdue';
    payment_history: {
      id: number;
      amount: number;
      payment_date: string;
      payment_method: string;
      transaction_code: string;
    }[];
  };
  total_debt: number;
  upcoming_deadline: {
    semester: number;
    year: number;
    amount: number;
    deadline: string;
    days_remaining: number;
  } | null;
  alerts: {
    message: string;
    severity: 'info' | 'warning' | 'danger';
    action_url?: string;
  }[];
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class StudentHomeService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/student-home`;

  /**
   * Get today's class schedule
   */
  getTodaySchedule(): Observable<TodayScheduleResponse> {
    return this.http
      .get<ApiResponse<TodayScheduleResponse>>(`${this.apiUrl}/schedule/today`)
      .pipe(map(response => response.data));
  }

  /**
   * Get attendance statistics
   */
  getAttendanceStats(): Observable<AttendanceStats> {
    return this.http
      .get<ApiResponse<AttendanceStats>>(`${this.apiUrl}/attendance/stats`)
      .pipe(map(response => response.data));
  }

  /**
   * Get upcoming exams
   * @param limit Number of exams to retrieve (default: 5)
   */
  getUpcomingExams(limit: number = 5): Observable<UpcomingExamsResponse> {
    const params = new HttpParams().set('limit', limit.toString());

    return this.http
      .get<ApiResponse<UpcomingExamsResponse>>(`${this.apiUrl}/exams/upcoming`, { params })
      .pipe(map(response => response.data));
  }

  /**
   * Get tuition payment status
   */
  getTuitionStatus(): Observable<TuitionInfo> {
    return this.http
      .get<ApiResponse<TuitionInfo>>(`${this.apiUrl}/tuition/status`)
      .pipe(map(response => response.data));
  }
}
