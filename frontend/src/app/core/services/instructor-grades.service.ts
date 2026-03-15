import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';
import { ApiResponse } from '@shared/models';

export interface GradeRecord {
  id: number;
  student_id: number;
  course_id: number;
  semester: string;
  academic_year: number;
  midterm_score?: number;
  final_score?: number;
  overall_score: number;
  letter_grade: string;
  status: 'passed' | 'failed';
  note?: string;
  student?: {
    id: number;
    student_code: string;
    user: {
      full_name: string;
      email: string;
    };
  };
  course?: {
    id: number;
    code: string;
    name: string;
    credits: number;
  };
}

export interface GradeStatistics {
  total_students: number;
  statistics: {
    highest_score: string;
    lowest_score: string;
    average_score: string;
    passed_count: number;
    failed_count: number;
    pass_rate: string;
  };
  grade_distribution: {
    [key: string]: number;
  };
}

export interface InputGradesRequest {
  course_id: number;
  semester: string;
  academic_year: number;
  students: {
    student_id: number;
    midterm_score?: number;
    final_score?: number;
    overall_score: number;
    note?: string;
  }[];
}

@Injectable({
  providedIn: 'root'
})
export class InstructorGradesService {
  private apiUrl = `${environment.apiUrl}/instructors/grades`;

  constructor(private http: HttpClient) {}

  /**
   * Get grades
   */
  getGrades(params?: {
    course_id?: number;
    semester?: string;
    academic_year?: number;
    student_id?: number;
  }): Observable<ApiResponse<{ grades: GradeRecord[]; total: number }>> {
    return this.http.get<ApiResponse<{ grades: GradeRecord[]; total: number }>>(
      this.apiUrl,
      { params: params as any }
    );
  }

  /**
   * Input/Update grades
   */
  inputGrades(data: InputGradesRequest): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(this.apiUrl, data);
  }

  /**
   * Get grade statistics
   */
  getGradeStatistics(
    courseId: number,
    params?: { semester?: string; academic_year?: number }
  ): Observable<ApiResponse<GradeStatistics>> {
    return this.http.get<ApiResponse<GradeStatistics>>(
      `${this.apiUrl}/statistics/${courseId}`,
      { params: params as any }
    );
  }

  /**
   * Export grades to Excel
   */
  exportGrades(
    courseId: number,
    params?: { semester?: string; academic_year?: number }
  ): Observable<Blob> {
    return this.http.get(
      `${this.apiUrl}/export/${courseId}`,
      {
        params: params as any,
        responseType: 'blob'
      }
    );
  }
}
