/**
 * Major & Faculty Models
 */

export interface Faculty {
  id: number;
  faculty_code: string;
  faculty_name: string;
  description?: string;
  created_at: Date;
  updated_at: Date;
  
  // Relations
  majors?: Major[];
}

export interface Major {
  id: number;
  faculty_id: number;
  major_code: string;
  major_name: string;
  description?: string;
  total_credits?: number;
  duration_years?: number;
  created_at: Date;
  updated_at: Date;
  
  // Aliases for easier access
  code?: string;  // Alias for major_code
  name?: string;  // Alias for major_name
  
  // Relations
  faculty?: Faculty;
}
