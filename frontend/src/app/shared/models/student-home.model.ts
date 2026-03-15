/**
 * Student Home API Models
 * Interfaces cho student home page APIs
 */

// Profile
export interface StudentProfile {
  id: number;
  user_id: number;
  student_code: string;
  phone?: string;
  address?: string;
  date_of_birth?: string;
  gender?: 'male' | 'female' | 'other';
  photo_url?: string;
  status: 'active' | 'inactive' | 'graduated' | 'suspended';
  enrollment_year: number;
  major_id: number;
  created_at: string;
  updated_at: string;
  user: {
    id: number;
    email: string;
    full_name: string;
  };
  major?: {
    id: number;
    name: string;
    code: string;
    faculty?: {
      id: number;
      name: string;
    };
  };
}

export interface UpdateProfileRequest {
  phone?: string;
  address?: string;
  date_of_birth?: string;
  gender?: 'male' | 'female' | 'other';
}

export interface PhotoUploadResponse {
  photo_url: string;
  full_url: string;
  filename: string;
  size: number;
  mimetype: string;
}

// Schedule
export interface CourseSchedule {
  id: number;
  course_code: string;
  course_name: string;
  credits: number;
  day_of_week: number;
  start_time: string;
  end_time: string;
  room: string;
  building?: string;
  instructor_name: string;
  enrollment_info?: {
    status: string;
    grade?: string;
    total_score?: number;
  };
}

// Attendance
export interface AttendanceStats {
  total_sessions: number;
  attended_sessions: number;
  absent_sessions: number;
  late_sessions: number;
  excused_sessions: number;
  attendance_rate: number;
  weekly_stats?: WeeklyStats[];
  monthly_stats?: MonthlyStats[];
  by_course?: CourseAttendance[];
  trend?: AttendanceTrend;
}

export interface WeeklyStats {
  week: string;
  attended: number;
  absent: number;
  total: number;
  rate: number;
}

export interface MonthlyStats {
  month: string;
  attended: number;
  absent: number;
  total: number;
  rate: number;
}

export interface CourseAttendance {
  course_code: string;
  course_name: string;
  attended: number;
  absent: number;
  total: number;
  rate: number;
}

export interface AttendanceTrend {
  improving: boolean;
  recent_rate: number;
  previous_rate: number;
  change: number;
}

// Academic Stats
export interface AcademicStats {
  gpa: number;
  gpa_semester: number;
  completed_credits: number;
  enrolled_credits: number;
  total_credits: number;
  required_credits: number;
  credits_progress: number;
  classification: string;
  current_semester: number;
  total_semesters: number;
  enrollment_year: number;
  status: string;
  course_stats: {
    total: number;
    completed: number;
    enrolled: number;
    failed: number;
    retakes: number;
  };
  major: {
    name: string;
    code: string;
    faculty: string;
  };
  semester_history: SemesterHistory[];
}

export interface SemesterHistory {
  semester: string;
  total_credits: number;
  avg_score: number;
  gpa: number;
  credits_earned: number;
  credits_enrolled: number;
  courses_count: number;
  courses: CourseInSemester[];
}

export interface CourseInSemester {
  code: string;
  name: string;
  credits: number;
  score?: number;
  grade?: string;
  status: string;
}

// Tuition
export interface TuitionInfo {
  current?: CurrentTuition;
  history: TuitionHistory[];
  payment_methods: PaymentMethod[];
  summary: TuitionSummary;
}

export interface CurrentTuition {
  id: number;
  semester: string;
  total_amount: number;
  paid_amount: number;
  remaining_amount: number;
  discount: number;
  due_date: string;
  days_left: number;
  is_overdue: boolean;
  status: 'unpaid' | 'partial' | 'paid' | 'overdue';
  payment_count: number;
  notes?: string;
}

export interface TuitionHistory {
  id: number;
  semester: string;
  total_amount: number;
  paid_amount: number;
  remaining_amount: number;
  discount: number;
  status: string;
  payments: Payment[];
}

export interface Payment {
  id: number;
  amount: number;
  payment_date: string;
  payment_method: string;
  transaction_code?: string;
}

export interface PaymentMethod {
  id: number;
  name: string;
  bank?: string;
  account_number?: string;
  account?: string;
  location?: string;
  hours?: string;
  url?: string;
  qr_code?: string;
}

export interface TuitionSummary {
  total_semesters: number;
  total_amount: number;
  total_paid: number;
  total_remaining: number;
  paid_semesters: number;
  unpaid_semesters: number;
  total_discount: number;
}

// Exam Schedule
export interface ExamSchedule {
  exams: Exam[];
  total: number;
  upcoming: number;
  this_week: number;
  next_week: number;
  today: number;
  semester: string;
}

export interface Exam {
  id: number;
  course_code: string;
  course_name: string;
  course_credits: number;
  exam_type: 'midterm' | 'final' | 'practical' | 'quiz' | 'makeup';
  exam_type_text: string;
  exam_date: string;
  start_time: string;
  end_time: string;
  duration: number;
  room: string;
  building?: string;
  max_students?: number;
  notes?: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'postponed';
  days_left: number;
  is_past: boolean;
  is_today: boolean;
  is_this_week: boolean;
  is_next_week: boolean;
  urgency: 'past' | 'today' | 'urgent' | 'soon' | 'normal' | 'far';
}

// API Response wrapper
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
}
