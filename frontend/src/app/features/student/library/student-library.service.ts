import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';

/**
 * Student Library Service
 * 
 * Service quản lý thư viện tài liệu số
 */
@Injectable({
  providedIn: 'root'
})
export class StudentLibraryService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/student/library`;

  /**
   * Get all library resources
   */
  getResources(params?: {
    category?: string;
    semester?: string;
    search?: string;
    course_code?: string;
  }): Observable<any> {
    let httpParams = new HttpParams();
    
    if (params?.category) httpParams = httpParams.set('category', params.category);
    if (params?.semester) httpParams = httpParams.set('semester', params.semester);
    if (params?.search) httpParams = httpParams.set('search', params.search);
    if (params?.course_code) httpParams = httpParams.set('course_code', params.course_code);

    return this.http.get<any>(this.apiUrl, { params: httpParams });
  }

  /**
   * Get resource by ID
   */
  getResourceById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  /**
   * Download resource file
   */
  downloadResource(id: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${id}/download`, {
      responseType: 'blob'
    });
  }

  /**
   * Get recent resources
   */
  getRecentResources(limit: number = 10): Observable<any> {
    const params = new HttpParams().set('limit', limit.toString());
    return this.http.get<any>(`${this.apiUrl}/recent`, { params });
  }

  /**
   * Get resources by course
   */
  getResourcesByCourse(courseCode: string): Observable<any> {
    const params = new HttpParams().set('course_code', courseCode);
    return this.http.get<any>(this.apiUrl, { params });
  }
}
