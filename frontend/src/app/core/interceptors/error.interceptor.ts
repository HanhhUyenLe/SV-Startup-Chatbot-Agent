/**
 * Error Interceptor - Xử lý lỗi HTTP tập trung
 */

import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { Router } from '@angular/router';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let errorMessage = 'Đã xảy ra lỗi không xác định';
      
      if (error.error instanceof ErrorEvent) {
        // Lỗi phía client
        errorMessage = `Lỗi: ${error.error.message}`;
      } else {
        // Lỗi phía server
        if (error.status === 401) {
          // Unauthorized - Xóa token và redirect về login
          localStorage.clear();
          router.navigate(['/auth/login']);
          errorMessage = 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.';
        } else if (error.status === 403) {
          // Forbidden
          errorMessage = 'Bạn không có quyền truy cập chức năng này.';
        } else if (error.status === 404) {
          // Not Found
          errorMessage = 'Không tìm thấy dữ liệu yêu cầu.';
        } else if (error.status === 500) {
          // Server Error
          errorMessage = 'Lỗi máy chủ. Vui lòng thử lại sau.';
        } else if (error.error?.error?.message) {
          // Backend error message (chuẩn API response)
          errorMessage = error.error.error.message;
        } else if (error.error?.message) {
          // Fallback message
          errorMessage = error.error.message;
        }
      }
      
      console.error('HTTP Error:', {
        status: error.status,
        message: errorMessage,
        error: error.error
      });
      
      return throwError(() => new Error(errorMessage));
    })
  );
};
