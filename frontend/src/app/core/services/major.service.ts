import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../../shared/models/api-response.model';
import { Major } from '../../shared/models/major.model';
import { QueryParams } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class MajorService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;
  private endpoint = '/majors';

  /**
   * Lấy tất cả ngành học (không phân trang)
   */
  getAllMajors(): Observable<ApiResponse<Major[]>> {
    return this.http.get<ApiResponse<Major[]>>(`${this.apiUrl}${this.endpoint}`, {
      params: { limit: '1000' }
    });
  }

  /**
   * Lấy danh sách ngành học với pagination
   */
  getMajors(params?: QueryParams): Observable<ApiResponse<Major[]>> {
    return this.http.get<ApiResponse<Major[]>>(`${this.apiUrl}${this.endpoint}`, { params });
  }

  /**
   * Lấy thông tin chi tiết ngành học
   */
  getMajorById(id: number): Observable<ApiResponse<Major>> {
    return this.http.get<ApiResponse<Major>>(`${this.apiUrl}${this.endpoint}/${id}`);
  }

  /**
   * Lấy danh sách sinh viên theo ngành
   */
  getStudentsByMajor(
    majorId: number,
    params?: QueryParams
  ): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}${this.endpoint}/${majorId}/students`, { params });
  }
}

