import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';
import { ApiResponse, PaginatedResponse } from '@shared/models/api-response.model';
import { Course, CreateCourseDTO, UpdateCourseDTO } from '@shared/models/course.model';

@Injectable({
  providedIn: 'root'
})
export class CourseService {
  private apiUrl = `${environment.apiUrl}/admin/courses`;

  constructor(private http: HttpClient) {}

  /**
   * Get all courses with filters and pagination
   */
  getCourses(params?: {
    page?: number;
    limit?: number;
    search?: string;
    program_id?: number;
    semester?: number;
    is_required?: boolean;
    status?: string;
    sort_by?: string;
    sort_order?: 'ASC' | 'DESC';
  }): Observable<ApiResponse<PaginatedResponse<Course>>> {
    let httpParams = new HttpParams();

    if (params) {
      if (params.page) httpParams = httpParams.set('page', params.page.toString());
      if (params.limit) httpParams = httpParams.set('limit', params.limit.toString());
      if (params.search) httpParams = httpParams.set('search', params.search);
      if (params.program_id) httpParams = httpParams.set('program_id', params.program_id.toString());
      if (params.semester) httpParams = httpParams.set('semester', params.semester.toString());
      if (params.is_required !== undefined) httpParams = httpParams.set('is_required', params.is_required.toString());
      if (params.status) httpParams = httpParams.set('status', params.status);
      if (params.sort_by) httpParams = httpParams.set('sort_by', params.sort_by);
      if (params.sort_order) httpParams = httpParams.set('sort_order', params.sort_order);
    }

    return this.http.get<ApiResponse<PaginatedResponse<Course>>>(this.apiUrl, { params: httpParams });
  }

  /**
   * Get course by ID
   */
  getCourseById(id: number): Observable<ApiResponse<Course>> {
    return this.http.get<ApiResponse<Course>>(`${this.apiUrl}/${id}`);
  }

  /**
   * Create new course
   */
  createCourse(data: CreateCourseDTO): Observable<ApiResponse<Course>> {
    return this.http.post<ApiResponse<Course>>(this.apiUrl, data);
  }

  /**
   * Update course
   */
  updateCourse(id: number, data: UpdateCourseDTO): Observable<ApiResponse<Course>> {
    return this.http.put<ApiResponse<Course>>(`${this.apiUrl}/${id}`, data);
  }

  /**
   * Delete course
   */
  deleteCourse(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`);
  }

  /**
   * Toggle course status (active/inactive) using dedicated endpoint
   */
  toggleStatus(id: number, status?: 'active' | 'inactive'): Observable<ApiResponse<Course>> {
    if (status) {
      // Set specific status
      return this.http.patch<ApiResponse<Course>>(`${this.apiUrl}/${id}/status`, { status });
    } else {
      // Toggle current status
      return this.http.patch<ApiResponse<Course>>(`${this.apiUrl}/${id}/toggle-status`, {});
    }
  }

  /**
   * Batch delete courses
   */
  batchDeleteCourses(courseIds: number[]): Observable<ApiResponse<{ deleted_count: number }>> {
    return this.http.delete<ApiResponse<{ deleted_count: number }>>(`${this.apiUrl}/batch`, {
      body: { course_ids: courseIds }
    });
  }
}
