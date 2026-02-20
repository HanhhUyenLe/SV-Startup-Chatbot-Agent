import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';
import { ApiResponse } from '@shared/models';

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused' | '';

export interface AttendanceRecord {
  id: number;
  student_id: number;
  schedule_id: number;
  date: string;
  status: AttendanceStatus;
  note?: string;
  notes?: string;
  student?: {
    id: number;
    student_code: string;
    user: {
      full_name: string;
      email: string;
    };
  };
  course?: {
    id: number;
    code: string;
    name: string;
    credits: number;
  };
}

export interface AttendanceRosterRow {
  student_id: number;
  student_code: string;
  full_name: string;
  email?: string;
  phone?: string;
  major?: string;
  status: AttendanceStatus;
  note?: string;
}

export interface RosterResponse {
  roster: AttendanceRosterRow[];
  schedule: {
    id: number;
    date: string;
    course?: {
      id: number;
      code: string;
      name: string;
      credits: number;
    };
  };
}

export interface AttendanceSummary {
  student_id: number;
  total_sessions: number;
  present_count: number;
  absent_count: number;
  late_count: number;
  student: {
    id: number;
    student_code: string;
    user: {
      full_name: string;
      email: string;
    };
  };
}

export interface RecordAttendanceRequest {
  schedule_id: number;
  date: string;
  students: {
    student_id: number;
    status: AttendanceStatus;
    note?: string;
  }[];
}

@Injectable({
  providedIn: 'root'
})
export class InstructorAttendanceService {
  private apiUrl = `${environment.apiUrl}/instructors/attendance`;

  constructor(private http: HttpClient) {}

  /**
   * Get attendance records
   */
  getAttendanceRecords(params?: {
    schedule_id?: number;
    course_id?: number;
    date_from?: string;
    date_to?: string;
    student_id?: number;
    status?: string;
  }): Observable<ApiResponse<{ records: AttendanceRecord[]; total: number }>> {
    return this.http.get<ApiResponse<{ records: AttendanceRecord[]; total: number }>>(
      this.apiUrl,
      { params: params as any }
    );
  }

  /**
   * Get roster + existing attendance for a schedule/date
   */
  getRoster(scheduleId: number, date: string, search?: string): Observable<ApiResponse<RosterResponse>> {
    const params: any = { schedule_id: scheduleId, date };
    if (search) params.search = search;

    return this.http.get<ApiResponse<RosterResponse>>(`${this.apiUrl}/roster`, { params });
  }

  /**
   * Record attendance for students
   */
  recordAttendance(data: RecordAttendanceRequest): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(this.apiUrl, data);
  }

  /**
   * Get attendance summary for a course
   */
  getAttendanceSummary(scheduleId: number, cacheBust?: number): Observable<ApiResponse<{ summary: AttendanceSummary[] }>> {
    const params = cacheBust ? { params: { t: cacheBust } } : undefined;
    return this.http.get<ApiResponse<{ summary: AttendanceSummary[] }>>(
      `${this.apiUrl}/summary/${scheduleId}`,
      params
    );
  }

  /**
   * Export attendance to Excel
   */
  exportAttendance(scheduleId: number, params?: { date_from?: string; date_to?: string }): Observable<Blob> {
    return this.http.get(
      `${this.apiUrl}/export/${scheduleId}`,
      {
        params: params as any,
        responseType: 'blob'
      }
    );
  }

}
