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
import { GradesService } from '@core/services/grades.service';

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
    MatChipsModule
  ],
  templateUrl: './grades.component.html',
  styleUrl: './grades.component.scss'
})
export class GradesComponent implements OnInit {
  isLoading = false;
  semesters: any[] = [];
  selectedSemester: any = null;
  gpaHistory: any[] = [];
  statistics: any = null;
  displayedColumns = ['courseCode', 'courseName', 'credits', 'midterm', 'final', 'overall', 'letterGrade', 'status'];

  constructor(private gradesService: GradesService) {}

  ngOnInit(): void {
    this.loadGrades();
    this.loadGPAHistory();
    this.loadStatistics();
  }

  loadGrades(): void {
    this.isLoading = true;
    this.gradesService.getGrades().subscribe({
      next: (response) => {
        if (response.success) {
          this.semesters = response.data.semesters;
          if (this.semesters.length > 0) {
            this.selectedSemester = this.semesters[0];
          }
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Lỗi khi tải điểm:', error);
        this.isLoading = false;
      }
    });
  }

  loadGPAHistory(): void {
    this.gradesService.getGPAHistory().subscribe({
      next: (response) => {
        if (response.success) {
          this.gpaHistory = response.data.history;
        }
      },
      error: (error) => console.error('Lỗi khi tải GPA history:', error)
    });
  }

  loadStatistics(): void {
    this.gradesService.getStatistics().subscribe({
      next: (response) => {
        if (response.success) {
          this.statistics = response.data;
        }
      },
      error: (error) => console.error('Lỗi khi tải statistics:', error)
    });
  }

  getGradeColor(letterGrade: string): string {
    if (letterGrade === 'A' || letterGrade === 'A+') return 'primary';
    if (letterGrade === 'B' || letterGrade === 'B+') return 'accent';
    if (letterGrade === 'F') return 'warn';
    return '';
  }

  getStatusColor(status: string): string {
    return status === 'passed' ? 'primary' : 'warn';
  }
}
