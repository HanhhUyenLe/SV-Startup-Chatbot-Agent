import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';

/**
 * Faculty Model
 */
export interface Faculty {
  id: number;
  name: string;
  code: string;
  established_year?: number;
  description?: string;
  dean_name?: string;
  email?: string;
  phone?: string;
  office_location?: string;
  website?: string;
  status: 'active' | 'inactive';
  total_majors?: number;
  total_programs?: number;
  total_students?: number;
  created_at?: string;
}

/**
 * API Response Interface
 */
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

/**
 * Pagination Interface
 */
export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

/**
 * Faculty List Response
 */
export interface FacultyListResponse {
  faculties: Faculty[];
  pagination: PaginationMeta;
}

/**
 * Faculty Service
 * Quản lý các khoa trong hệ thống
 */
@Injectable({
  providedIn: 'root'
})
export class FacultyService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/admin/faculties`;

  /**
   * Get list of faculties with optional filters
   */
  getFaculties(params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: 'active' | 'inactive';
  }): Observable<ApiResponse<FacultyListResponse>> {
    let httpParams = new HttpParams();

    if (params?.page) {
      httpParams = httpParams.set('page', params.page.toString());
    }
    if (params?.limit) {
      httpParams = httpParams.set('limit', params.limit.toString());
    }
    if (params?.search) {
      httpParams = httpParams.set('search', params.search);
    }
    if (params?.status) {
      httpParams = httpParams.set('status', params.status);
    }

    return this.http.get<ApiResponse<FacultyListResponse>>(this.apiUrl, {
      params: httpParams
    });
  }

  /**
   * Get faculty by ID
   */
  getFacultyById(id: number): Observable<ApiResponse<Faculty>> {
    return this.http.get<ApiResponse<Faculty>>(`${this.apiUrl}/${id}`);
  }

  /**
   * Create new faculty
   */
  createFaculty(faculty: Partial<Faculty>): Observable<ApiResponse<Faculty>> {
    return this.http.post<ApiResponse<Faculty>>(this.apiUrl, faculty);
  }

  /**
   * Update existing faculty
   */
  updateFaculty(id: number, updates: Partial<Faculty>): Observable<ApiResponse<Faculty>> {
    return this.http.put<ApiResponse<Faculty>>(`${this.apiUrl}/${id}`, updates);
  }

  /**
   * Delete faculty
   */
  deleteFaculty(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`);
  }

  /**
   * Toggle faculty status (active/inactive)
   */
  toggleFacultyStatus(id: number, currentStatus: string): Observable<ApiResponse<Faculty>> {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    return this.http.put<ApiResponse<Faculty>>(`${this.apiUrl}/${id}`, {
      status: newStatus
    });
  }

  /**
   * Get faculty statistics
   */
  getFacultyStatistics(id: number): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.apiUrl}/${id}/statistics`);
  }
}
