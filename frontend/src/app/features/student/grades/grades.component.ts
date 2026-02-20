// ========================================
// GRADES COMPONENT - UPDATED
// After database optimization (student_grades table)
// Uses new GradesService with optimized API
// ========================================

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { GradesService } from '@core/services/grades.service';
import {
  SemesterGrades,
  GradeStatisticsResponse,
  GPAHistoryResponse,
  StudentGrade,
  SemesterType
} from '@core/interfaces/grade.interface';

@Component({
  selector: 'app-grades',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatTableModule,
    MatSelectModule,
    MatFormFieldModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatSnackBarModule,
    MatTooltipModule
  ],
  templateUrl: './grades.component.html',
  styleUrl: './grades.component.scss'
})
export class GradesComponent implements OnInit {
  // Loading state
  isLoading = false;
  isLoadingGPA = false;
  isLoadingStats = false;

  // Data
  semesters: SemesterGrades[] = [];
  selectedSemester: SemesterGrades | null = null;
  gpaHistory: GPAHistoryResponse | null = null;
  statistics: GradeStatisticsResponse | null = null;

  // Cumulative GPA for summary display
  cumulativeGPA = 0;
  totalCredits = 0;
  academicStanding = '';

  // Import
  isImporting = false;
  importMessage = '';
  importError = '';

  // Table configuration
  displayedColumns = ['courseCode', 'courseName', 'credits', 'midterm', 'final', 'overall', 'letterGrade', 'status'];

  // UI-only: chia bảng điểm tĩnh thành 3 kỳ (không đổi API)
  threeTerms: { title: string; courses: StudentGrade[] }[] = [];

  constructor(private gradesService: GradesService, private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.loadGrades();
    this.loadGPAHistory();
    this.loadStatistics();
  }

  /**
   * Load all grades grouped by semester
   */
  loadGrades(): void {
    this.isLoading = true;
    this.gradesService.getGrades().subscribe({
      next: (response) => {
        this.semesters = response.semesters;

        // Set most recent semester as selected
        if (this.semesters.length > 0) {
          this.selectedSemester = this.semesters[0];
        }

        // Update cumulative stats - USE NEW NESTED STRUCTURE
        this.cumulativeGPA = response.statistics.gpa?.cumulativeGPA || 0;
        this.totalCredits = response.statistics.credits?.totalCreditsEarned || 0;
        this.academicStanding = response.statistics.gpa?.classification || this.gradesService.getAcademicStanding(this.cumulativeGPA);

        // Build static 3-term view by chia đều số môn (UI-only)
        const allCourses = (this.semesters || []).flatMap(s => s.courses || []);
        this.threeTerms = this.buildThreeTerms(allCourses);

        this.isLoading = false;
      },
      error: (error) => {
        console.error('❌ Error loading grades:', error);
        this.isLoading = false;
      }
    });
  }

  /**
   * Load GPA history for chart
   */
  loadGPAHistory(): void {
    this.isLoadingGPA = true;
    this.gradesService.getGPAHistory().subscribe({
      next: (response) => {
        this.gpaHistory = response;
        this.isLoadingGPA = false;
      },
      error: (error) => {
        console.error('❌ Error loading GPA history:', error);
        this.isLoadingGPA = false;
      }
    });
  }

  /**
   * Load grade statistics for summary cards
   */
  loadStatistics(): void {
    this.isLoadingStats = true;
    this.gradesService.getStatistics().subscribe({
      next: (response) => {
        const defaultDistribution = {
          'A+': 0,
          'A': 0,
          'B+': 0,
          'B': 0,
          'C+': 0,
          'C': 0,
          'D+': 0,
          'D': 0,
          'F': 0
        };

        const defaultPerformance = {
          totalCourses: 0,
          passedCourses: 0,
          failedCourses: 0,
          passRate: 0,
          cumulativeGPA: 0,
          totalCredits: 0
        };

        const defaultScoreStats = {
          averageScore: 0,
          highestScore: 0,
          lowestScore: 0
        };

        this.statistics = {
          gradeDistribution: {
            ...defaultDistribution,
            ...(response?.gradeDistribution ?? {})
          },
          performance: {
            ...defaultPerformance,
            ...(response?.performance ?? {})
          },
          scoreStatistics: {
            ...defaultScoreStats,
            ...(response?.scoreStatistics ?? {})
          }
        };
        this.isLoadingStats = false;
      },
      error: (error) => {
        console.error('❌ Error loading statistics:', error);
        this.isLoadingStats = false;
      }
    });
  }

  /**
   * Filter grades by specific semester
   * @param semester - Semester number (1, 2, 3)
   * @param year - Academic year
   */
  filterBySemester(semester: SemesterType, year: number): void {
    this.isLoading = true;
    this.gradesService.getGrades(semester, year).subscribe({
      next: (response) => {
        this.semesters = response.semesters;
        if (this.semesters.length > 0) {
          this.selectedSemester = this.semesters[0];
        }
        // Rebuild 3-term view after filter
        const allCourses = (this.semesters || []).flatMap(s => s.courses || []);
        this.threeTerms = this.buildThreeTerms(allCourses);
        this.isLoading = false;
      },
      error: (error) => {
        console.error('❌ Error filtering grades:', error);
        this.isLoading = false;
      }
    });
  }

  /**
   * Get CSS class for grade badge
   * @param grade - Letter grade (A+, A, B+, etc.)
   */
  getGradeClass(grade: string): string {
    const gradeMap: { [key: string]: string } = {
      'A+': 'grade-a-plus',
      'A': 'grade-a',
      'B+': 'grade-b-plus',
      'B': 'grade-b',
      'C+': 'grade-c-plus',
      'C': 'grade-c',
      'D+': 'grade-d-plus',
      'D': 'grade-d',
      'F': 'grade-f'
    };
    return gradeMap[grade] || '';
  }

  /**
   * Get CSS class for status badge
   * @param passed - Whether course was passed
   */
  getStatusClass(passed: boolean): string {
    return passed ? 'status-passed' : 'status-failed';
  }

  /**
   * Get semester display string
   * @param semester - Semester number
   */
  getSemesterDisplay(semester: number): string {
    return this.gradesService.getSemesterDisplay(semester);
  }

  /**
   * Format GPA for display
   * @param gpa - GPA value
   */
  formatGPA(gpa: number | string): string {
    return this.gradesService.formatGPA(gpa);
  }

  /**
   * Chia đều danh sách môn thành 3 kỳ tĩnh để hiển thị
   */
  private buildThreeTerms(courses: StudentGrade[]): { title: string; courses: StudentGrade[] }[] {
    const safeCourses = courses || [];
    if (safeCourses.length === 0) {
      return [];
    }

    const per = Math.ceil(safeCourses.length / 3);
    const chunks: StudentGrade[][] = [
      safeCourses.slice(0, per),
      safeCourses.slice(per, per * 2),
      safeCourses.slice(per * 2)
    ];

    return chunks.map((chunk, idx) => ({
      title: `Kỳ ${idx + 1}`,
      courses: chunk
    }));
  }

  /**
   * Export transcript to Excel
   */
  exportTranscript(): void {
    this.gradesService.exportToExcel();
  }

  /**
   * Import transcript from Excel file
   */
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;
    const file = input.files[0];
    this.importFile(file);
    input.value = '';
  }

  importFile(file: File): void {
    this.isImporting = true;
    this.importMessage = '';
    this.importError = '';
    this.gradesService.importFromExcel(file).subscribe({
      next: (resp) => {
        this.importMessage = resp?.message || 'Import thành công';
        this.snackBar.open(this.importMessage, 'Đóng', { duration: 3000 });
        this.loadGrades();
        this.loadStatistics();
        this.loadGPAHistory();
        this.isImporting = false;
      },
      error: (err) => {
        console.error('❌ Import failed:', err);
        this.importError = err?.error?.error?.message || 'Import thất bại';
        this.snackBar.open(this.importError, 'Đóng', { duration: 4000 });
        this.isImporting = false;
      }
    });
  }

  /**
   * Get grade distribution chart data
   */
  getGradeDistributionData(): { label: string; value: number; color: string }[] {
    if (!this.statistics) return [];

    const distribution = this.statistics.gradeDistribution;
    return [
      { label: 'A+', value: distribution['A+'], color: '#4caf50' },
      { label: 'A', value: distribution['A'], color: '#8bc34a' },
      { label: 'B+', value: distribution['B+'], color: '#2196f3' },
      { label: 'B', value: distribution['B'], color: '#03a9f4' },
      { label: 'C+', value: distribution['C+'], color: '#ff9800' },
      { label: 'C', value: distribution['C'], color: '#ffc107' },
      { label: 'D+', value: distribution['D+'], color: '#9e9e9e' },
      { label: 'D', value: distribution['D'], color: '#757575' },
      { label: 'F', value: distribution['F'], color: '#f44336' }
    ];
  }

  /**
   * Calculate width percentage for grade distribution bar
   */
  getDistributionWidth(value: number): number {
    const total = this.statistics?.performance?.totalCourses ?? 0;
    if (!total) return 0;
    return (value / total) * 100;
  }

  /**
   * Check if student is at academic risk
   */
  isAtRisk(): boolean {
    return this.gradesService.isAtRisk(this.cumulativeGPA);
  }

  /**
   * Get risk level for alert display
   */
  getRiskLevel(): 'HIGH' | 'MEDIUM' | 'LOW' | 'NONE' {
    return this.gradesService.getRiskLevel(this.cumulativeGPA);
  }
}
