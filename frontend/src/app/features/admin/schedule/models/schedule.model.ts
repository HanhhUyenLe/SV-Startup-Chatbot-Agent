/**
 * Schedule Management Models
 * Task 6: Week 2 - Schedule Management
 */

export interface Schedule {
  id: number;
  course_id: number;
  instructor_id?: number;
  room: string;
  day_of_week: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';
  start_time: string; // "HH:MM:SS" or "HH:MM"
  end_time: string;   // "HH:MM:SS" or "HH:MM"
  semester?: string;
  academic_year?: string;
  status: 'scheduled' | 'ongoing' | 'completed' | 'cancelled';
  created_at: Date;
  updated_at: Date;
  
  // Populated associations from backend
  course?: {
    id: number;
    code: string;
    name: string;
    credits: number;
  };
  instructor?: {
    id: number;
    instructor_code: string;
    department: string;
    user: {
      id: number;
      full_name: string;
      email?: string;
    };
  };
}

export interface ScheduleFilters {
  page?: number;
  limit?: number;
  course_id?: number;
  instructor_id?: number;
  room?: string;
  day_of_week?: string;
  semester?: string;
  status?: string;
  sort_by?: string;
  sort_order?: 'ASC' | 'DESC';
}

export interface ScheduleConflict {
  type: 'ROOM_CONFLICT' | 'INSTRUCTOR_CONFLICT';
  message: string;
  conflicting_schedules: Schedule[];
}

export interface BulkCreateResult {
  created_count: number;
  error_count: number;
  created: Schedule[];
  errors: Array<{
    index: number;
    data: any;
    error: string;
    conflicts?: ScheduleConflict[];
  }>;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  pagination?: {
    total: number;
    page: number;
    limit: number;
    total_pages: number;
  };
  error?: {
    code: string;
    message?: string;
    details?: any[];
    conflicts?: ScheduleConflict[];
  };
}
