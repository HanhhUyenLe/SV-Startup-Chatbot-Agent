/**
 * Student Model - Tương ứng với bảng students trong database
 */

import { User } from './user.model';
import { Major } from './major.model';

export interface Student {
  id: number;
  user_id: number;
  student_code: string;
  major_id?: number;
  phone?: string;
  address?: string;
  date_of_birth?: Date;
  gender?: Gender;
  status: StudentStatus;
  gpa?: number;
  enrollment_year: number;
  photo_url?: string;
  created_at: Date;
  updated_at: Date;
  
  // Relations
  user?: User;
  major?: Major;
}

export type Gender = 'male' | 'female' | 'other';
export type StudentStatus = 'active' | 'inactive' | 'graduated' | 'suspended';

export interface CreateStudentRequest {
  email: string;
  full_name: string;
  student_code: string;
  major_id?: number;
  phone?: string;
  address?: string;
  date_of_birth?: Date;
  gender?: Gender;
  enrollment_year: number;
}

export interface UpdateStudentRequest {
  full_name?: string;
  major_id?: number;
  phone?: string;
  address?: string;
  date_of_birth?: Date;
  gender?: Gender;
  status?: StudentStatus;
  gpa?: number;
  enrollment_year?: number;
}

export interface BatchUpdateRequest {
  student_ids: number[];
  updates: UpdateStudentRequest;
}

export interface ImportResult {
  total_rows: number;
  imported_count: number;
  skipped_count: number;
  errors: ImportError[];
}

export interface ImportError {
  row: number;
  student_code: string;
  error: string;
}
