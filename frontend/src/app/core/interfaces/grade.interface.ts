// ========================================
// GRADE INTERFACES - UPDATED
// After database optimization (student_grades table)
// Matches new backend API response format
// ========================================

/**
 * Individual grade record for a course
 * Maps to student_grades table
 */
export interface StudentGrade {
  courseId: number;
  courseCode: string;
  courseName: string;
  credits: number;
  
  // Scores (DECIMAL(3,2) - range 0.00 to 10.00)
  attendanceScore?: number | null; // optional: điểm chuyên cần (nếu backend trả về)
  midtermScore: number | null;
  finalScore: number | null;
  overallScore: number; // Auto-calculated: 40% midterm + 60% final
  
  // Letter grade (A+, A, B+, B, C+, C, D+, D, F)
  grade: string;
  
  // Helper fields from backend
  passed: boolean; // overallScore >= 4.0
  gradeColor: 'success' | 'primary' | 'warning' | 'secondary' | 'danger';
}

/**
 * Semester data with courses and GPA
 * Groups grades by semester and year
 */
export interface SemesterGrades {
  year: number; // Academic year (e.g., 2024)
  semester: number; // Semester number (1, 2, 3)
  semesterDisplay: string; // Display format "HK1 - 2024"
  
  courses: StudentGrade[];
  
  // Semester statistics
  semesterGPA: number; // Weighted GPA for this semester
  semesterCredits: number; // Total credits in semester
}

/**
 * Complete grades response with statistics
 * From GET /api/students/grades
 */
export interface GradesResponse {
  semesters: SemesterGrades[];
  statistics: GradeStatistics;
  totalRecords: number;
}

/**
 * Overall grade statistics
 */
export interface GradeStatistics {
  performance: {
    totalCourses: number;
    passedCourses: number;
    failedCourses: number;
    passRate: number;
  };
  scoreStatistics: {
    averageScore: number;
    highestScore: number;
    lowestScore: number;
  };
  credits: {
    totalCreditsEarned: number;
    totalCreditsRequired: number;
  };
  gpa: {
    cumulativeGPA: number;
    classification: string;
  };
}

/**
 * GPA history item for progression chart
 * From GET /api/students/grades/gpa-history
 */
export interface GPAHistoryItem {
  year: number;
  semester: number;
  semesterDisplay: string; // "HK1 - 2024"
  
  semesterGPA: number; // GPA for this semester only
  cumulativeGPA: number; // Cumulative GPA up to this semester
  
  creditsEarned: number; // Credits earned in this semester
  totalCreditsToDate: number; // Total credits up to this semester
}

/**
 * GPA history response
 */
export interface GPAHistoryResponse {
  history: GPAHistoryItem[];
  statistics: {
    currentGPA: number;
    highestSemesterGPA: number;
    lowestSemesterGPA: number;
    averageSemesterGPA: number;
    totalSemesters: number;
  };
}

/**
 * Complete academic transcript
 * From GET /api/students/grades/transcript
 */
export interface Transcript {
  studentInfo: {
    studentCode: string;
    fullName: string;
    majorName: string;
    enrollmentYear: number;
  };
  
  transcript: TranscriptSemester[];
  
  summary: {
    totalCourses: number;
    totalCreditsEarned: number;
    cumulativeGPA: string; // Formatted as string (e.g., "3.45")
    gradeDistribution: GradeDistribution;
  };
}

/**
 * Semester entry in transcript
 */
export interface TranscriptSemester {
  year: number;
  semester: number;
  semesterDisplay: string;
  
  courses: TranscriptCourse[];
  
  semesterGPA: string; // Formatted as string
  totalCredits: number;
}

/**
 * Course entry in transcript
 */
export interface TranscriptCourse {
  courseCode: string;
  courseName: string;
  credits: number;
  midtermScore: number | null;
  finalScore: number | null;
  overallScore: number;
  grade: string;
}

/**
 * Grade distribution across all semesters
 */
export interface GradeDistribution {
  'A+': number;
  'A': number;
  'B+': number;
  'B': number;
  'C+': number;
  'C': number;
  'D+': number;
  'D': number;
  'F': number;
}

/**
 * Semester grades response
 * From GET /api/students/grades/semester/:semester
 */
export interface SemesterGradesResponse {
  semester: number;
  year: number;
  semesterDisplay: string;
  
  courses: StudentGrade[];
  
  statistics: {
    totalCourses: number;
    semesterGPA: number;
    totalCredits: number;
    passedCourses: number;
    failedCourses: number;
  };
}

/**
 * Grade statistics response
 * From GET /api/students/grades/statistics
 */
export interface GradeStatisticsResponse {
  gradeDistribution: GradeDistribution;
  
  performance: {
    totalCourses: number;
    passedCourses: number;
    failedCourses: number;
    passRate: number; // Percentage (0-100)
  };
  
  scoreStatistics: {
    averageScore: number;
    highestScore: number;
    lowestScore: number;
  };

  credits?: {
    totalCreditsEarned: number;
    totalCreditsRequired: number;
  };

  gpa?: {
    cumulativeGPA: number;
    classification: string;
  };
}

/**
 * API Response wrapper
 */
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

/**
 * Helper type for semester filter
 */
export type SemesterType = 1 | 2 | 3;

/**
 * Helper type for grade colors (Material colors)
 */
export type GradeColorType = 'success' | 'primary' | 'warn' | 'accent' | '';

/**
 * Chart data for GPA visualization
 */
export interface GPAChartData {
  labels: string[]; // ["HK1 - 2023", "HK2 - 2023", ...]
  semesterGPAs: number[];
  cumulativeGPAs: number[];
}
