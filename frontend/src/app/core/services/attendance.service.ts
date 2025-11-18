import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';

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
  credits: number;
  totalSessions: number;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  excusedCount: number;
  attendanceRate: number;
  records: AttendanceRecord[];
}

@Injectable({
  providedIn: 'root'
})
export class AttendanceService {
  private apiUrl = `${environment.apiUrl}/students/attendance`;

  constructor(private http: HttpClient) {}

  getAttendance(semester?: number, year?: string, courseId?: number, status?: string): Observable<any> {
    let params = new HttpParams();
    if (semester) params = params.set('semester', semester.toString());
    if (year) params = params.set('year', year);
    if (courseId) params = params.set('courseId', courseId.toString());
    if (status) params = params.set('status', status);

    return this.http.get(`${this.apiUrl}`, { params });
  }

  getAttendanceByCourse(courseId: number, semester?: number, year?: string): Observable<any> {
    let params = new HttpParams();
    if (semester) params = params.set('semester', semester.toString());
    if (year) params = params.set('year', year);

    return this.http.get(`${this.apiUrl}/course/${courseId}`, { params });
  }

  getStatistics(semester?: number, year?: string): Observable<any> {
    let params = new HttpParams();
    if (semester) params = params.set('semester', semester.toString());
    if (year) params = params.set('year', year);

    return this.http.get(`${this.apiUrl}/statistics`, { params });
  }

  submitExcuse(attendanceRecordId: number, reason: string, attachmentUrl?: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/excuse`, {
      attendanceRecordId,
      reason,
      attachmentUrl
    });
  }
}
