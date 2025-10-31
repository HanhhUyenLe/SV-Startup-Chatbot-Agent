/**
 * Auth Interceptor - Tự động thêm JWT token vào headers
 */

import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Lấy token từ localStorage
  const token = localStorage.getItem(environment.jwtTokenKey);
  
  // Nếu không có token hoặc request là login/register, bỏ qua
  if (!token || req.url.includes('/auth/login') || req.url.includes('/auth/register')) {
    return next(req);
  }
  
  // Clone request và thêm Authorization header
  const authReq = req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`
    }
  });
  
  return next(authReq);
};
