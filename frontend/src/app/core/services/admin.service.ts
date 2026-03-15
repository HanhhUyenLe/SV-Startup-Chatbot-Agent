/**
 * Admin Service - Service for admin dashboard and management
 * Handles all /api/admin/* endpoints
 */

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../../shared/models';

// ============= INTERFACES =============

export interface Student {
  id: number;
  user_id: number;
  student_code: string;
  major_id: number;
  phone?: string;
  address?: string;
  date_of_birth?: Date;
  gender?: 'male' | 'female' | 'other';
  status: 'active' | 'inactive' | 'graduated' | 'suspended';
  gpa?: number;
  enrollment_year: number;
  created_at: Date;
  updated_at: Date;
  user?: {
    full_name: string;
    email: string;
  };
  major?: {
    major_name: string;
  };
}

export interface Faculty {
  id: number;
  faculty_name: string;
  faculty_code: string;
  description?: string;
  phone?: string;
  email?: string;
  office_location?: string;
  status: 'active' | 'inactive';
  created_at: Date;
  updated_at: Date;
}

export interface Major {
  id: number;
  faculty_id: number;
  major_name: string;
  major_code: string;
  description?: string;
  total_credits?: number;
  duration_years?: number;
  status: 'active' | 'inactive';
  created_at: Date;
  updated_at: Date;
  faculty?: Faculty;
}

export interface Instructor {
  id: number;
  user_id: number;
  employee_id: string;
  department: string;
  position: string;
  specialization?: string;
  office_location?: string;
  hire_date: Date;
  status: 'active' | 'inactive';
  created_at: Date;
  updated_at: Date;
  user?: {
    full_name: string;
    email: string;
  };
}

export interface Schedule {
  id: number;
  course_id: number;
  instructor_id: number;
  semester: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  room: string;
  max_students: number;
  enrolled_count: number;
  status: 'active' | 'inactive' | 'cancelled';
  created_at: Date;
  updated_at: Date;
  course?: {
    course_code: string;
    course_name: string;
  };
  instructor?: {
    user?: {
      full_name: string;
    };
  };
}

export interface Attendance {
  id: number;
  schedule_id: number;
  student_id: number;
  date: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  notes?: string;
  recorded_by: number;
  created_at: Date;
  updated_at: Date;
}

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private readonly apiUrl = `${environment.apiUrl}/admin`;

  constructor(private http: HttpClient) {}

  // ============= STUDENTS =============

  getStudents(params?: {
    page?: number;
    limit?: number;
    search?: string;
    major_id?: number;
    status?: string;
  }): Observable<ApiResponse<Student[]>> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        const value = (params as any)[key];
        if (value !== undefined && value !== null) {
          httpParams = httpParams.set(key, value.toString());
        }
      });
    }
    return this.http.get<ApiResponse<Student[]>>(
      `${this.apiUrl}/students`,
      { params: httpParams }
    );
  }

  getStudentById(id: number): Observable<ApiResponse<Student>> {
    return this.http.get<ApiResponse<Student>>(`${this.apiUrl}/students/${id}`);
  }

  createStudent(student: Partial<Student>): Observable<ApiResponse<Student>> {
    return this.http.post<ApiResponse<Student>>(`${this.apiUrl}/students`, student);
  }

  updateStudent(id: number, student: Partial<Student>): Observable<ApiResponse<Student>> {
    return this.http.put<ApiResponse<Student>>(`${this.apiUrl}/students/${id}`, student);
  }

  deleteStudent(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/students/${id}`);
  }

  batchUpdateStudents(data: { 
    student_ids: number[]; 
    updates: Partial<Student> 
  }): Observable<ApiResponse<any>> {
    return this.http.patch<ApiResponse<any>>(`${this.apiUrl}/students/batch`, data);
  }

  batchDeleteStudents(student_ids: number[]): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.apiUrl}/students/batch`, {
      body: { student_ids }
    });
  }

  exportStudents(params?: any): Observable<Blob> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key]) httpParams = httpParams.set(key, params[key]);
      });
    }
    return this.http.get(`${this.apiUrl}/students/export`, {
      params: httpParams,
      responseType: 'blob'
    });
  }

  // ============= FACULTIES =============

  getFaculties(params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
  }): Observable<ApiResponse<Faculty[]>> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        const value = (params as any)[key];
        if (value !== undefined && value !== null) {
          httpParams = httpParams.set(key, value.toString());
        }
      });
    }
    return this.http.get<ApiResponse<Faculty[]>>(
      `${this.apiUrl}/faculties`,
      { params: httpParams }
    );
  }

  getFacultyById(id: number): Observable<ApiResponse<Faculty>> {
    return this.http.get<ApiResponse<Faculty>>(`${this.apiUrl}/faculties/${id}`);
  }

  createFaculty(faculty: Partial<Faculty>): Observable<ApiResponse<Faculty>> {
    return this.http.post<ApiResponse<Faculty>>(`${this.apiUrl}/faculties`, faculty);
  }

  updateFaculty(id: number, faculty: Partial<Faculty>): Observable<ApiResponse<Faculty>> {
    return this.http.put<ApiResponse<Faculty>>(`${this.apiUrl}/faculties/${id}`, faculty);
  }

  deleteFaculty(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/faculties/${id}`);
  }

  getFacultyStatistics(id: number): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.apiUrl}/faculties/${id}/statistics`);
  }

  // ============= MAJORS =============

  getMajors(params?: {
    page?: number;
    limit?: number;
    search?: string;
    faculty_id?: number;
    status?: string;
  }): Observable<ApiResponse<Major[]>> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        const value = (params as any)[key];
        if (value !== undefined && value !== null) {
          httpParams = httpParams.set(key, value.toString());
        }
      });
    }
    return this.http.get<ApiResponse<Major[]>>(
      `${this.apiUrl}/majors`,
      { params: httpParams }
    );
  }

  getMajorById(id: number): Observable<ApiResponse<Major>> {
    return this.http.get<ApiResponse<Major>>(`${this.apiUrl}/majors/${id}`);
  }

  createMajor(major: Partial<Major>): Observable<ApiResponse<Major>> {
    return this.http.post<ApiResponse<Major>>(`${this.apiUrl}/majors`, major);
  }

  updateMajor(id: number, major: Partial<Major>): Observable<ApiResponse<Major>> {
    return this.http.put<ApiResponse<Major>>(`${this.apiUrl}/majors/${id}`, major);
  }

  deleteMajor(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/majors/${id}`);
  }

  getMajorStatistics(id: number): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.apiUrl}/majors/${id}/statistics`);
  }

  // ============= INSTRUCTORS =============

  getInstructors(params?: {
    page?: number;
    limit?: number;
    search?: string;
    department?: string;
    status?: string;
  }): Observable<ApiResponse<Instructor[]>> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        const value = (params as any)[key];
        if (value !== undefined && value !== null) {
          httpParams = httpParams.set(key, value.toString());
        }
      });
    }
    return this.http.get<ApiResponse<Instructor[]>>(
      `${this.apiUrl}/instructors`,
      { params: httpParams }
    );
  }

  getInstructorById(id: number): Observable<ApiResponse<Instructor>> {
    return this.http.get<ApiResponse<Instructor>>(`${this.apiUrl}/instructors/${id}`);
  }

  createInstructor(instructor: Partial<Instructor>): Observable<ApiResponse<Instructor>> {
    return this.http.post<ApiResponse<Instructor>>(`${this.apiUrl}/instructors`, instructor);
  }

  updateInstructor(id: number, instructor: Partial<Instructor>): Observable<ApiResponse<Instructor>> {
    return this.http.put<ApiResponse<Instructor>>(`${this.apiUrl}/instructors/${id}`, instructor);
  }

  deleteInstructor(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/instructors/${id}`);
  }

  // ============= SCHEDULES =============

  getSchedules(params?: {
    page?: number;
    limit?: number;
    course_id?: number;
    instructor_id?: number;
    semester?: string;
    day_of_week?: number;
    status?: string;
  }): Observable<ApiResponse<Schedule[]>> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        const value = (params as any)[key];
        if (value !== undefined && value !== null) {
          httpParams = httpParams.set(key, value.toString());
        }
      });
    }
    return this.http.get<ApiResponse<Schedule[]>>(
      `${this.apiUrl}/schedules`,
      { params: httpParams }
    );
  }

  getScheduleById(id: number): Observable<ApiResponse<Schedule>> {
    return this.http.get<ApiResponse<Schedule>>(`${this.apiUrl}/schedules/${id}`);
  }

  createSchedule(schedule: Partial<Schedule>): Observable<ApiResponse<Schedule>> {
    return this.http.post<ApiResponse<Schedule>>(`${this.apiUrl}/schedules`, schedule);
  }

  updateSchedule(id: number, schedule: Partial<Schedule>): Observable<ApiResponse<Schedule>> {
    return this.http.put<ApiResponse<Schedule>>(`${this.apiUrl}/schedules/${id}`, schedule);
  }

  deleteSchedule(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/schedules/${id}`);
  }

  // ============= ATTENDANCE =============

  getAttendance(params?: {
    page?: number;
    limit?: number;
    schedule_id?: number;
    student_id?: number;
    status?: string;
    date_from?: string;
    date_to?: string;
  }): Observable<ApiResponse<Attendance[]>> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        const value = (params as any)[key];
        if (value !== undefined && value !== null) {
          httpParams = httpParams.set(key, value.toString());
        }
      });
    }
    return this.http.get<ApiResponse<Attendance[]>>(
      `${this.apiUrl}/attendance`,
      { params: httpParams }
    );
  }

  recordAttendance(data: Partial<Attendance>): Observable<ApiResponse<Attendance>> {
    return this.http.post<ApiResponse<Attendance>>(`${this.apiUrl}/attendance`, data);
  }

  updateAttendance(id: number, data: Partial<Attendance>): Observable<ApiResponse<Attendance>> {
    return this.http.put<ApiResponse<Attendance>>(`${this.apiUrl}/attendance/${id}`, data);
  }

  bulkRecordAttendance(data: {
    schedule_id: number;
    date: string;
    attendance_list: Array<{
      student_id: number;
      status: string;
      notes?: string;
    }>;
  }): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/attendance/bulk`, data);
  }
}
