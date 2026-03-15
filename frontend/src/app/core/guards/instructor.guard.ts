/**
 * Instructor Guard - Bảo vệ routes chỉ dành cho giảng viên
 */

import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const instructorGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    router.navigate(['/auth/login']);
    return false;
  }

  const user = authService.getCurrentUser();
  
  // Admin cũng có thể truy cập instructor routes
  if (user?.role === 'instructor' || user?.role === 'admin') {
    return true;
  }

  // Không có quyền instructor, redirect về trang phù hợp
  if (user?.role === 'student') {
    router.navigate(['/student/home']);
  } else {
    router.navigate(['/auth/login']);
  }
  
  return false;
};
