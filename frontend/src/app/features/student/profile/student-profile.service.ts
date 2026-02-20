import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';

/**
 * Student Profile Service
 * 
 * Service gọi API quản lý profile sinh viên:
 * - GET /api/student/profile - Lấy thông tin profile
 * - PUT /api/student/profile - Cập nhật thông tin
 * - POST /api/student/profile/photo - Upload ảnh đại diện
 * - DELETE /api/student/profile/photo - Xóa ảnh đại diện
 * - PUT /api/student/profile/password - Đổi mật khẩu
 */
@Injectable({
  providedIn: 'root'
})
export class StudentProfileService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/student/profile`;

  /**
   * Get current student profile
   */
  getProfile(): Observable<any> {
    return this.http.get<any>(this.apiUrl);
  }

  /**
   * Update student profile
   */
  updateProfile(data: {
    full_name?: string;
    phone?: string;
    date_of_birth?: string;
    gender?: string;
    address?: string;
  }): Observable<any> {
    return this.http.put<any>(this.apiUrl, data);
  }

  /**
   * Upload profile avatar
   */
  uploadAvatar(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('avatar', file);

    return this.http.post<any>(`${this.apiUrl}/avatar`, formData);
  }

  /**
   * Change password
   */
  changePassword(data: {
    current_password?: string;
    old_password?: string;
    new_password: string;
  }): Observable<any> {
    const payload = {
      current_password: data.current_password ?? data.old_password, // backend student-api expects current_password
      old_password: data.old_password ?? data.current_password,     // backend profile.controller expects old_password
      new_password: data.new_password
    };
    return this.http.put<any>(`${this.apiUrl}/password`, payload);
  }

  /**
   * Get activity log (optional - if backend supports)
   */
  getActivityLog(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/activity-log`);
  }
}
