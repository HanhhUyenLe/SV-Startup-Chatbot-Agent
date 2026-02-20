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
  faculty_id?: number;
  code: string;  // Database field: code
  name: string;  // Database field: name (NOT major_name)
  description?: string;
  duration?: number;  // Database field: duration (INT - years)
  degree_type?: 'bachelor' | 'master' | 'doctor';
  status?: 'active' | 'inactive';
  created_at?: Date;
  updated_at?: Date;
  
  // Relations
  faculty?: Faculty;
}

/**
 * Program Detail - Chi tiết ngành học từ bảng program_details
 */
export interface ProgramDetail {
  id: number;
  major_id: number;
  major_code: string;
  major_name: string;
  
  // Thông tin cơ bản
  faculty_name: string;
  faculty_phone?: string;
  faculty_website?: string;
  degree_type: string;
  duration: string;
  campus_location?: string;
  tuition_fee?: string;
  
  // Nội dung chi tiết
  introduction?: string;
  program_description?: string;
  specializations?: string[];  // JSON array
  career_opportunities?: string;
  learning_environment?: string;
  
  // Xét tuyển
  admission_methods?: string;
  admission_criteria?: string;
  
  // Media
  images?: string[];  // JSON array of URLs
  videos?: string[];  // JSON array of URLs
  
  // Metadata
  views_count?: number;
  status?: 'active' | 'inactive';
  created_at?: Date;
  updated_at?: Date;
  
  // Relations
  major?: Major;
}

/**
 * Program Detail List Item - Cho danh sách programs
 */
export interface ProgramDetailListItem {
  id: number;
  program_code: string;
  major_code?: string;
  program_name: string;
  major_name: string;
  faculty_name: string;
  faculty_id?: number;
  degree_name: string;
  degree_type: string;
  duration: string;
  tuition_fee?: string;
  accreditation?: string;
  total_credits?: number;
  views_count?: number;
  next_intake?: string;
  has_detail?: boolean;
}
