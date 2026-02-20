/**
 * User Model - Tương ứng với bảng users trong database
 */

export interface User {
  id: number;
  email: string;
  password_hash?: string; // Không trả về từ API
  full_name: string;
  role: UserRole;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
  last_login?: Date;
  
  // Relations
  student?: any; // Import Student model sau
  admin?: any;   // Import Admin model sau
}

export type UserRole = 'student' | 'admin' | 'faculty_admin' | 'instructor';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  token: string;
  expires_in: number;
}

export interface RegisterRequest {
  email: string;
  password: string;
  full_name: string;
  student_code?: string;
}
