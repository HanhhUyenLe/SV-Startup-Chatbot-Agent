import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../../shared/models/api-response.model';
import { Instructor } from '../../shared/models/instructor.model';
import { QueryParams } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class InstructorService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;
  private endpoint = '/admin/instructors';

  /**
   * Lấy tất cả giảng viên (không phân trang)
   */
  getAllInstructors(): Observable<ApiResponse<Instructor[]>> {
    return this.http.get<ApiResponse<Instructor[]>>(`${this.apiUrl}${this.endpoint}`, {
      params: { limit: '1000' }
    });
  }

  /**
   * Lấy danh sách giảng viên với pagination
   */
  getInstructors(params?: QueryParams): Observable<ApiResponse<Instructor[]>> {
    return this.http.get<ApiResponse<Instructor[]>>(`${this.apiUrl}${this.endpoint}`, { params });
  }

  /**
   * Lấy thông tin chi tiết giảng viên
   */
  getInstructorById(id: number): Observable<ApiResponse<Instructor>> {
    return this.http.get<ApiResponse<Instructor>>(`${this.apiUrl}${this.endpoint}/${id}`);
  }

  /**
   * Tạo giảng viên mới
   */
  createInstructor(instructorData: Partial<Instructor> & { email: string; password: string; full_name: string }): Observable<ApiResponse<Instructor>> {
    return this.http.post<ApiResponse<Instructor>>(`${this.apiUrl}${this.endpoint}`, instructorData);
  }

  /**
   * Cập nhật thông tin giảng viên
   */
  updateInstructor(id: number, instructorData: Partial<Instructor>): Observable<ApiResponse<Instructor>> {
    return this.http.put<ApiResponse<Instructor>>(`${this.apiUrl}${this.endpoint}/${id}`, instructorData);
  }

  /**
   * Xóa giảng viên
   */
  deleteInstructor(id: number): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.apiUrl}${this.endpoint}/${id}`);
  }
}
