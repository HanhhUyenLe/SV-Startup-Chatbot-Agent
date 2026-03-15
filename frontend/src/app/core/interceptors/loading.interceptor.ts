/**
 * Loading Interceptor - Hiển thị loading spinner khi có request
 */

import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize } from 'rxjs/operators';
import { LoadingService } from '../services/loading.service';

export const loadingInterceptor: HttpInterceptorFn = (req, next) => {
  const loadingService = inject(LoadingService);
  
  // Bỏ qua loading cho một số request
  if (req.url.includes('/chat') || 
      req.url.includes('/news') ||  // Skip loading for news to prevent overlay
      req.headers.has('X-Skip-Loading')) {
    return next(req);
  }
  
  // Hiển thị loading
  loadingService.show();
  
  return next(req).pipe(
    finalize(() => {
      // Ẩn loading khi request hoàn thành (success hoặc error)
      loadingService.hide();
    })
  );
};
