/**
 * Chuẩn API Response từ backend
 * Theo chuẩn trong Copilot Instructions
 */

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T | null;
  error?: ApiError;
  meta?: ApiMeta;
}

export interface ApiError {
  code: string;
  message: string;
  details?: any[];
  stack?: string; // Only in development
}

export interface ApiMeta {
  pagination?: PaginationMeta;
  timestamp?: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

/**
 * Paginated Response (for data arrays with pagination)
 */
export interface PaginatedResponse<T> {
  programs?: T[];
  faculties?: T[];
  majors?: T[];
  students?: T[];
  courses?: T[];
  news?: T[];
  pagination: PaginationMeta;
}
