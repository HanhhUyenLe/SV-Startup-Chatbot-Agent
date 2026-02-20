// ========================================
// GRADES SERVICE - UPDATED
// After database optimization (student_grades table)
// Uses new API endpoints with GradeService backend
// ========================================

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '@env/environment';
import {
  ApiResponse,
  GradesResponse,
  GPAHistoryResponse,
  Transcript,
  SemesterGradesResponse,
  GradeStatisticsResponse,
  SemesterType,
  GPAChartData
} from '@core/interfaces/grade.interface';

@Injectable({
  providedIn: 'root'
})
export class GradesService {
  private apiUrl = `${environment.apiUrl}/students/grades`;

  constructor(private http: HttpClient) {}

  /**
   * Get all grades for authenticated student with optional filters
   * @param semester - Filter by semester (1, 2, 3) [optional]
   * @param year - Filter by academic year (e.g., 2024) [optional]
   * @param courseId - Filter by specific course [optional]
   * @returns Observable of GradesResponse
   */
  getGrades(semester?: SemesterType, year?: number, courseId?: number): Observable<GradesResponse> {
    let params = new HttpParams();
    if (semester) params = params.set('semester', semester.toString());
    if (year) params = params.set('year', year.toString());
    if (courseId) params = params.set('courseId', courseId.toString());

    return this.http.get<ApiResponse<GradesResponse>>(`${this.apiUrl}`, { params })
      .pipe(map(response => response.data));
  }

  /**
   * Get complete academic transcript with all semesters
   * @returns Observable of Transcript
   */
  getTranscript(): Observable<Transcript> {
    return this.http.get<ApiResponse<Transcript>>(`${this.apiUrl}/transcript`)
      .pipe(map(response => response.data));
  }

  /**
   * Get GPA progression over all semesters
   * @returns Observable of GPAHistoryResponse
   */
  getGPAHistory(): Observable<GPAHistoryResponse> {
    return this.http.get<ApiResponse<GPAHistoryResponse>>(`${this.apiUrl}/gpa-history`)
      .pipe(map(response => response.data));
  }

  /**
   * Get grades for specific semester and year
   * @param semester - Semester number (1, 2, 3)
   * @param year - Academic year (e.g., 2024)
   * @returns Observable of SemesterGradesResponse
   */
  getGradesBySemester(semester: SemesterType, year: number): Observable<SemesterGradesResponse> {
    const params = new HttpParams().set('year', year.toString());
    return this.http.get<ApiResponse<SemesterGradesResponse>>(`${this.apiUrl}/semester/${semester}`, { params })
      .pipe(map(response => response.data));
  }

  /**
   * Get grade distribution and performance statistics
   * @returns Observable of GradeStatisticsResponse
   */
  getStatistics(): Observable<GradeStatisticsResponse> {
    return this.http.get<ApiResponse<GradeStatisticsResponse>>(`${this.apiUrl}/statistics`)
      .pipe(map(response => response.data));
  }

  // ========================================
  // HELPER METHODS
  // ========================================

  /**
   * Convert semester number to display format
   * @param semester - Semester number (1, 2, 3)
   * @returns Semester display string (e.g., "HK1")
   */
  getSemesterDisplay(semester: number): string {
    return `HK${semester}`;
  }

  /**
   * Get color class for grade badge
   * @param grade - Letter grade (A+, A, B+, etc.)
   * @returns Material color class
   */
  getGradeColor(grade: string): 'primary' | 'accent' | 'warn' | '' {
    if (['A+', 'A'].includes(grade)) return 'primary';
    if (['B+', 'B'].includes(grade)) return 'accent';
    if (grade === 'F') return 'warn';
    return '';
  }

  /**
   * Get status color for passed/failed badge
   * @param passed - Whether the course was passed
   * @returns Material color class
   */
  getStatusColor(passed: boolean): 'primary' | 'warn' {
    return passed ? 'primary' : 'warn';
  }

  /**
   * Convert GPA history to chart data format
   * @param history - GPA history items
   * @returns Chart data with labels and datasets
   */
  convertToChartData(history: GPAHistoryResponse): GPAChartData {
    return {
      labels: history.history.map(item => item.semesterDisplay),
      semesterGPAs: history.history.map(item => item.semesterGPA),
      cumulativeGPAs: history.history.map(item => item.cumulativeGPA)
    };
  }

  /**
   * Calculate academic standing based on GPA
   * @param gpa - Current cumulative GPA
   * @returns Academic standing label
   */
  getAcademicStanding(gpa: number): string {
    if (gpa >= 3.6) return 'Xuất sắc';
    if (gpa >= 3.2) return 'Giỏi';
    if (gpa >= 2.5) return 'Khá';
    if (gpa >= 2.0) return 'Trung bình';
    return 'Yếu';
  }

  /**
   * Get grade point for letter grade (for GPA calculation)
   * @param grade - Letter grade
   * @returns Grade point (0.0 - 4.0)
   */
  getGradePoint(grade: string): number {
    const gradePoints: { [key: string]: number } = {
      'A+': 4.0,
      'A': 3.7,
      'B+': 3.5,
      'B': 3.0,
      'C+': 2.5,
      'C': 2.0,
      'D+': 1.5,
      'D': 1.0,
      'F': 0.0
    };
    return gradePoints[grade] || 0.0;
  }

  /**
   * Format GPA for display (2 decimal places)
   * @param gpa - GPA value
   * @returns Formatted string (e.g., "3.45")
   */
  formatGPA(gpa: number | string | null | undefined): string {
    if (gpa === null || gpa === undefined) {
      return '0.00';
    }

    const numericGPA = typeof gpa === 'string' ? parseFloat(gpa) : gpa;
    if (isNaN(numericGPA)) {
      return '0.00';
    }

    return numericGPA.toFixed(2);
  }

  /**
   * Check if student is at risk (GPA < 2.0)
   * @param gpa - Current cumulative GPA
   * @returns Whether student is at academic risk
   */
  isAtRisk(gpa: number): boolean {
    return gpa < 2.0;
  }

  /**
   * Get risk level classification
   * @param gpa - Current cumulative GPA
   * @returns Risk level (HIGH, MEDIUM, LOW, NONE)
   */
  getRiskLevel(gpa: number): 'HIGH' | 'MEDIUM' | 'LOW' | 'NONE' {
    if (gpa < 1.5) return 'HIGH';
    if (gpa < 2.0) return 'MEDIUM';
    if (gpa < 2.5) return 'LOW';
    return 'NONE';
  }

  /**
   * Export grades to Excel file
   * Downloads Excel file with complete grade transcript
   */
  exportToExcel(): void {
    const token = localStorage.getItem(environment.jwtTokenKey);
    if (!token) {
      console.error('❌ [Export] No authentication token found');
      alert('Vui lòng đăng nhập để xuất file Excel');
      return;
    }

    console.log('📊 [Export] Starting Excel export...');
    
    // Use transcript endpoint with format=excel query param
    const exportUrl = `${this.apiUrl}/transcript?format=excel`;
    console.log('📊 [Export] Fetching from:', exportUrl);

    // Create download link with auth header via fetch
    fetch(exportUrl, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    .then(response => {
      console.log('📊 [Export] Response status:', response.status, response.statusText);
      if (!response.ok) {
        throw new Error(`Export failed: ${response.status} ${response.statusText}`);
      }
      return response.blob();
    })
    .then(blob => {
      console.log('📊 [Export] File size:', blob.size, 'bytes');
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const timestamp = new Date().getTime();
      link.download = `BangDiem_${timestamp}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      console.log('✅ [Export] Excel file downloaded successfully:', link.download);
    })
    .catch(error => {
      console.error('❌ [Export] Error:', error);
      alert('Khong the xuat file Excel. Vui long thu lai.');
    });
  }

  /**
   * Import grades from Excel file
   * @param file - Excel file (.xlsx/.xls) following exported format
   */
  importFromExcel(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/import`, formData);
  }
}
