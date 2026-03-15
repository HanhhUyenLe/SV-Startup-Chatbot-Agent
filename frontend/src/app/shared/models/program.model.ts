/**
 * Program Model - Chương trình đào tạo
 * Table: programs
 */

export interface Program {
  id: number;
  code: string;
  name: string;
  faculty_id: number;
  level?: 'bachelor' | 'master' | 'phd';
  duration_years?: number;
  total_credits?: number;  // Match backend schema
  description?: string;
  status: 'active' | 'inactive';
  created_at?: Date;
  updated_at?: Date;

  // Relations
  faculty?: {
    id: number;
    name: string;
    code: string;
  };
  courses?: Course[];
}

export interface Course {
  id: number;
  code: string;
  name: string;
  credits: number;
}

/**
 * Create Program DTO
 */
export interface CreateProgramDTO {
  code: string;
  name: string;
  faculty_id: number;
  level?: 'bachelor' | 'master' | 'phd';
  duration_years?: number;
  total_credits?: number;  // Match backend schema
  description?: string;
  status?: 'active' | 'inactive';
}

/**
 * Update Program DTO
 */
export interface UpdateProgramDTO {
  code?: string;
  name?: string;
  faculty_id?: number;
  level?: 'bachelor' | 'master' | 'phd';
  duration_years?: number;
  total_credits?: number;  // Match backend schema
  description?: string;
  status?: 'active' | 'inactive';
}
