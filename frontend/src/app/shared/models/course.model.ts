/**
 * Course Model - Môn học
 * Table: courses
 */

export interface Course {
  id: number;
  code: string;
  name: string;
  description?: string;
  credits: number;
  program_id?: number;
  semester?: number;
  is_required?: boolean;
  status: 'active' | 'inactive';
  created_at?: Date;
  updated_at?: Date;

  // Relations
  program?: {
    id: number;
    name: string;
    code: string;
  };
}

/**
 * Create Course DTO
 */
export interface CreateCourseDTO {
  code: string;
  name: string;
  description?: string;
  credits: number;
  program_id?: number;
  semester?: number;
  is_required?: boolean;
  status?: 'active' | 'inactive';
}

/**
 * Update Course DTO
 */
export interface UpdateCourseDTO {
  code?: string;
  name?: string;
  description?: string;
  credits?: number;
  program_id?: number;
  semester?: number;
  is_required?: boolean;
  status?: 'active' | 'inactive';
}
