export interface Instructor {
  id: number;
  user_id: number;
  instructor_code: string;
  department: string | null;
  specialization: string[];
  degree: 'bachelor' | 'master' | 'phd' | 'professor' | 'associate_professor';
  employment_type: 'full-time' | 'part-time' | 'visiting' | 'contract';
  status: 'active' | 'inactive' | 'on-leave' | 'retired';
  office_location: string | null;
  office_hours: any;
  phone: string | null;
  bio: string | null;
  research_interests: string | null;
  publications: any[];
  teaching_experience_years: number;
  created_at: Date;
  updated_at: Date;
  
  // Relations
  user?: {
    id: number;
    email: string;
    full_name: string;
    role: string;
    status: string;
  };
}
