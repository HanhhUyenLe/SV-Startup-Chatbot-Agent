import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';
import { ApiResponse, PaginatedResponse } from '@shared/models/api-response.model';
import { Program, CreateProgramDTO, UpdateProgramDTO } from '@shared/models/program.model';

@Injectable({
  providedIn: 'root'
})
export class ProgramService {
  private apiUrl = `${environment.apiUrl}/admin/programs`;

  constructor(private http: HttpClient) {}

  /**
   * Get all programs with filters and pagination
   */
  getPrograms(params?: {
    page?: number;
    limit?: number;
    search?: string;
    faculty_id?: number;
    level?: string;
    status?: string;
    sort_by?: string;
    sort_order?: 'ASC' | 'DESC';
  }): Observable<ApiResponse<PaginatedResponse<Program>>> {
    let httpParams = new HttpParams();

    if (params) {
      if (params.page) httpParams = httpParams.set('page', params.page.toString());
      if (params.limit) httpParams = httpParams.set('limit', params.limit.toString());
      if (params.search) httpParams = httpParams.set('search', params.search);
      if (params.faculty_id) httpParams = httpParams.set('faculty_id', params.faculty_id.toString());
      if (params.level) httpParams = httpParams.set('level', params.level);
      if (params.status) httpParams = httpParams.set('status', params.status);
      if (params.sort_by) httpParams = httpParams.set('sort_by', params.sort_by);
      if (params.sort_order) httpParams = httpParams.set('sort_order', params.sort_order);
    }

    return this.http.get<ApiResponse<PaginatedResponse<Program>>>(this.apiUrl, { params: httpParams });
  }

  /**
   * Get program by ID
   */
  getProgramById(id: number): Observable<ApiResponse<Program>> {
    return this.http.get<ApiResponse<Program>>(`${this.apiUrl}/${id}`);
  }

  /**
   * Create new program
   */
  createProgram(data: CreateProgramDTO): Observable<ApiResponse<Program>> {
    return this.http.post<ApiResponse<Program>>(this.apiUrl, data);
  }

  /**
   * Update program
   */
  updateProgram(id: number, data: UpdateProgramDTO): Observable<ApiResponse<Program>> {
    return this.http.put<ApiResponse<Program>>(`${this.apiUrl}/${id}`, data);
  }

  /**
   * Delete program
   */
  deleteProgram(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`);
  }

  /**
   * Toggle program status (active/inactive)
   */
  toggleStatus(id: number, status: 'active' | 'inactive'): Observable<ApiResponse<Program>> {
    return this.updateProgram(id, { status });
  }
}
