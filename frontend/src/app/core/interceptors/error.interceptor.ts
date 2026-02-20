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
        if (error.status === 400) {
          // Bad Request - Validation errors
          if (error.error?.error?.details && Array.isArray(error.error.error.details)) {
            // Format validation errors into readable message
            const validationErrors = error.error.error.details
              .map((detail: any) => {
                if (typeof detail === 'string') {
                  return detail;
                } else if (detail.field && detail.message) {
                  return `${detail.field}: ${detail.message}`;
                } else if (detail.message) {
                  return detail.message;
                } else {
                  return JSON.stringify(detail);
                }
              })
              .join(', ');
            errorMessage = `Lỗi xác thực: ${validationErrors}`;
          } else if (error.error?.error?.message) {
            errorMessage = error.error.error.message;
          } else if (error.error?.message) {
            errorMessage = error.error.message;
          } else {
            errorMessage = 'Dữ liệu không hợp lệ. Vui lòng kiểm tra lại.';
          }
        } else if (error.status === 401) {
          // Unauthorized
          // CHỈ clear localStorage và redirect NẾU KHÔNG PHẢI login endpoint
          const isLoginRequest = req.url.includes('/auth/login');
          
          if (!isLoginRequest) {
            // Token expired or invalid - clear and redirect
            localStorage.clear();
            router.navigate(['/auth/login']);
            errorMessage = 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.';
          } else {
            // Login failed - wrong credentials
            errorMessage = error.error?.message || 'Email hoặc mật khẩu không đúng';
          }
        } else if (error.status === 403) {
          // Forbidden
          errorMessage = 'Bạn không có quyền truy cập chức năng này.';
        } else if (error.status === 404) {
          // Not Found
          errorMessage = 'Không tìm thấy dữ liệu yêu cầu.';
        } else if (error.status === 409) {
          // Conflict - Business logic error (e.g., cannot delete with dependencies)
          errorMessage = error.error?.error?.message || error.error?.message || 'Xung đột dữ liệu.';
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
      
      // Only log unexpected errors (not business logic errors like 409)
      const isBusinessError = [400, 401, 403, 404, 409].includes(error.status);
      if (!isBusinessError) {
        console.error('HTTP Error:', {
          status: error.status,
          message: errorMessage,
          error: error.error
        });
      }
      
      return throwError(() => new Error(errorMessage));
    })
  );
};
