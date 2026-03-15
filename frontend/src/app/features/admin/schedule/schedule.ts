import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';
import { Schedule, ScheduleFilters, BulkCreateResult, ApiResponse } from './models/schedule.model';

/**
 * Schedule Service
 * Handles all API calls for schedule management
 */
@Injectable({
  providedIn: 'root'
})
export class ScheduleService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/admin/schedules`;

  /**
   * Get schedules list with filters and pagination
   */
  getSchedules(filters: ScheduleFilters = {}): Observable<ApiResponse<{ schedules: Schedule[] }>> {
    let params = new HttpParams();
    
    // Add all non-empty filter parameters
    Object.keys(filters).forEach(key => {
      const value = (filters as any)[key];
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, value.toString());
      }
    });

    return this.http.get<ApiResponse<{ schedules: Schedule[] }>>(this.apiUrl, { params });
  }

  /**
   * Get schedule by ID
   */
  getScheduleById(id: number): Observable<ApiResponse<Schedule>> {
    return this.http.get<ApiResponse<Schedule>>(`${this.apiUrl}/${id}`);
  }

  /**
   * Create new schedule
   */
  createSchedule(data: Partial<Schedule>): Observable<ApiResponse<Schedule>> {
    return this.http.post<ApiResponse<Schedule>>(this.apiUrl, data);
  }

  /**
   * Update existing schedule
   */
  updateSchedule(id: number, data: Partial<Schedule>): Observable<ApiResponse<Schedule>> {
    return this.http.put<ApiResponse<Schedule>>(`${this.apiUrl}/${id}`, data);
  }

  /**
   * Delete schedule
   */
  deleteSchedule(id: number): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.apiUrl}/${id}`);
  }

  /**
   * Bulk create multiple schedules
   */
  bulkCreate(schedules: Partial<Schedule>[]): Observable<ApiResponse<BulkCreateResult>> {
    return this.http.post<ApiResponse<BulkCreateResult>>(`${this.apiUrl}/bulk`, { schedules });
  }

  /**
   * Check for schedule conflicts
   */
  checkConflicts(data: {
    room: string;
    day_of_week: string;
    start_time: string;
    end_time: string;
    instructor_id?: number;
    course_id?: number;
  }): Observable<ApiResponse<{ has_conflicts: boolean; conflicts: any[] }>> {
    return this.http.post<ApiResponse<{ has_conflicts: boolean; conflicts: any[] }>>(
      `${this.apiUrl}/check-conflicts`,
      data
    );
  }

  /**
   * Get courses list for dropdown
   */
  getCourses(): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${environment.apiUrl}/courses`);
  }

  /**
   * Get instructors list for dropdown
   */
  getInstructors(): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${environment.apiUrl}/instructors`);
  }
}
