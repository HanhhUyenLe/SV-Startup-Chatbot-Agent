/**
 * Student Service - Xử lý các API liên quan đến students
 */

import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService, QueryParams } from './api.service';
import { 
  Student, 
  CreateStudentRequest, 
  UpdateStudentRequest,
  BatchUpdateRequest,
  ImportResult,
  ApiResponse 
} from '../../shared/models';

@Injectable({
  providedIn: 'root'
})
export class StudentService extends ApiService {
  /**
   * Lấy danh sách students với pagination & filters
   */
  getStudents(params?: QueryParams): Observable<ApiResponse<Student[]>> {
    return this.get<Student[]>('/students', params);
  }

  /**
   * Lấy thông tin 1 student
   */
  getStudentById(id: number): Observable<ApiResponse<Student>> {
    return this.get<Student>(`/students/${id}`);
  }

  /**
   * Tạo student mới
   */
  createStudent(data: CreateStudentRequest): Observable<ApiResponse<Student>> {
    return this.post<Student>('/students', data);
  }

  /**
   * Cập nhật student
   */
  updateStudent(id: number, data: UpdateStudentRequest): Observable<ApiResponse<Student>> {
    return this.put<Student>(`/students/${id}`, data);
  }

  /**
   * Xóa student
   */
  deleteStudent(id: number): Observable<ApiResponse<void>> {
    return this.delete<void>(`/students/${id}`);
  }

  /**
   * Batch update students
   */
  batchUpdateStudents(data: BatchUpdateRequest): Observable<ApiResponse<any>> {
    return this.patch<any>('/students/batch', data);
  }

  /**
   * Batch delete students
   */
  batchDeleteStudents(studentIds: number[]): Observable<ApiResponse<any>> {
    return this.delete<any>(`/students/batch?student_ids=${studentIds.join(',')}`);
  }

  /**
   * Upload student photo
   */
  uploadPhoto(studentId: number, file: File): Observable<ApiResponse<Student>> {
    const formData = new FormData();
    formData.append('photo', file);
    return this.upload<Student>(`/students/${studentId}/photo`, formData);
  }

  /**
   * Import students từ Excel
   */
  importStudents(
    file: File, 
    mode: 'validate' | 'import' = 'import',
    skipErrors: boolean = false
  ): Observable<ApiResponse<ImportResult>> {
    const formData = new FormData();
    formData.append('file', file);
    
    const params = new URLSearchParams();
    params.set('mode', mode);
    if (skipErrors) {
      params.set('skip_errors', 'true');
    }
    
    return this.upload<ImportResult>(`/students/import?${params.toString()}`, formData);
  }

  /**
   * Export students ra Excel
   */
  exportStudents(params?: QueryParams): Observable<Blob> {
    return this.download('/students/export', params);
  }

  /**
   * Tìm kiếm students
   */
  searchStudents(searchTerm: string, params?: QueryParams): Observable<ApiResponse<Student[]>> {
    return this.get<Student[]>('/students', {
      ...params,
      search: searchTerm
    });
  }
}
