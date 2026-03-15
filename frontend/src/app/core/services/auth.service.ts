/**
 * Auth Service - Xử lý authentication & authorization
 */

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { 
  User, 
  LoginRequest, 
  LoginResponse, 
  RegisterRequest,
  ApiResponse 
} from '../../shared/models';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  private readonly apiUrl = environment.apiUrl;

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    // Khôi phục user từ token khi khởi động
    this.loadUserFromToken();
  }

  /**
   * Đăng nhập
   */
  login(credentials: LoginRequest): Observable<ApiResponse<LoginResponse>> {
    return this.http.post<ApiResponse<LoginResponse>>(
      `${this.apiUrl}/auth/login`,
      credentials
    ).pipe(
      tap(response => {
        if (response.success && response.data) {
          this.handleAuthSuccess(response.data);
        }
      })
    );
  }

  /**
   * Đăng ký
   */
  register(data: RegisterRequest): Observable<ApiResponse<LoginResponse>> {
    return this.http.post<ApiResponse<LoginResponse>>(
      `${this.apiUrl}/auth/register`,
      data
    ).pipe(
      tap(response => {
        if (response.success && response.data) {
          this.handleAuthSuccess(response.data);
        }
      })
    );
  }

  /**
   * Đăng xuất
   */
  logout(): void {
    localStorage.removeItem(environment.jwtTokenKey);
    localStorage.removeItem(environment.tokenExpiryKey);
    localStorage.removeItem('current_user');
    this.currentUserSubject.next(null);
    this.router.navigate(['/auth/login']);
  }

  /**
   * Kiểm tra đã đăng nhập chưa
   */
  isAuthenticated(): boolean {
    const token = localStorage.getItem(environment.jwtTokenKey);
    const expiry = localStorage.getItem(environment.tokenExpiryKey);
    
    if (!token || !expiry) {
      return false;
    }

    // Kiểm tra token đã hết hạn chưa
    const expiryTime = parseInt(expiry, 10);
    if (Date.now() >= expiryTime) {
      this.logout();
      return false;
    }

    return true;
  }

  /**
   * Lấy user hiện tại
   */
  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  /**
   * Fetch current user from API
   * Used to refresh user data with full details (including student info)
   */
  fetchCurrentUser(): Observable<ApiResponse<User>> {
    return this.http.get<ApiResponse<User>>(`${this.apiUrl}/auth/me`).pipe(
      tap(response => {
        if (response.success && response.data) {
          // Update current user with full details
          localStorage.setItem('current_user', JSON.stringify(response.data));
          this.currentUserSubject.next(response.data);
        }
      })
    );
  }

  /**
   * Kiểm tra role của user
   */
  hasRole(role: string): boolean {
    const user = this.getCurrentUser();
    return user?.role === role;
  }

  /**
   * Kiểm tra có phải admin không
   */
  isAdmin(): boolean {
    return this.hasRole('admin');
  }

  /**
   * Xử lý sau khi đăng nhập thành công
   */
  private handleAuthSuccess(loginResponse: LoginResponse): void {
    // Lưu token
    localStorage.setItem(environment.jwtTokenKey, loginResponse.token);
    
    // Tính thời gian hết hạn (mặc định 24h nếu không có expires_in)
    const expiresIn = loginResponse.expires_in || 24 * 60 * 60; // seconds
    const expiryTime = Date.now() + (expiresIn * 1000);
    localStorage.setItem(environment.tokenExpiryKey, expiryTime.toString());
    
    // Lưu user
    localStorage.setItem('current_user', JSON.stringify(loginResponse.user));
    this.currentUserSubject.next(loginResponse.user);
  }

  /**
   * Load user từ token khi khởi động app
   */
  private loadUserFromToken(): void {
    if (this.isAuthenticated()) {
      const userJson = localStorage.getItem('current_user');
      if (userJson) {
        try {
          const user = JSON.parse(userJson);
          this.currentUserSubject.next(user);
        } catch (error) {
          console.error('Failed to parse user from localStorage:', error);
          this.logout();
        }
      }
    }
  }
}
