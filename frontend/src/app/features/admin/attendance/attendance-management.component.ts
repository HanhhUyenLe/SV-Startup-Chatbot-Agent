import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatTableModule } from '@angular/material/table';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTabsModule } from '@angular/material/tabs';
import { MatExpansionModule } from '@angular/material/expansion';
import { AdminAttendanceService, AtRiskStudent, AttendanceStatistics } from '@core/services/admin-attendance.service';

@Component({
  selector: 'app-attendance-management',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatInputModule,
    MatTableModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatSnackBarModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatTabsModule,
    MatExpansionModule
  ],
  templateUrl: './attendance-management.component.html',
  styleUrls: ['./attendance-management.component.scss']
})
export class AttendanceManagementComponent implements OnInit {
  isLoading = signal(false);
  activeTab = signal(0);

  // Statistics
  statistics = signal<AttendanceStatistics | null>(null);
  atRiskStudents = signal<AtRiskStudent[]>([]);
  atRiskThreshold = signal(80);

  // Filters
  searchTerm = signal('');
  selectedStudentId = signal<string | null>(null);

  // Computed
  totalAtRisk = computed(() => this.atRiskStudents().length);
  criticalStudents = computed(() => 
    this.atRiskStudents().filter(s => s.overallAttendanceRate < 70)
  );
  
  displayedColumns = ['studentId', 'studentName', 'className', 'overallRate', 'atRiskCourses', 'actions'];

  constructor(
    private adminAttendanceService: AdminAttendanceService,
    private snackBar: MatSnackBar,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.loadStatistics();
    this.loadAtRiskStudents();
  }

  loadStatistics(): void {
    this.isLoading.set(true);
    this.adminAttendanceService.getAttendanceStatistics().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.statistics.set(response.data);
        }
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Lỗi khi tải thống kê:', error);
        this.snackBar.open('Không thể tải thống kê điểm danh', 'Đóng', { duration: 3000 });
        this.isLoading.set(false);
      }
    });
  }

  loadAtRiskStudents(): void {
    this.isLoading.set(true);
    this.adminAttendanceService.getAtRiskStudents(this.atRiskThreshold()).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.atRiskStudents.set(response.data.students || []);
        }
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Lỗi khi tải danh sách sinh viên có nguy cơ:', error);
        this.snackBar.open('Không thể tải danh sách sinh viên', 'Đóng', { duration: 3000 });
        this.isLoading.set(false);
      }
    });
  }

  onThresholdChange(threshold: number): void {
    this.atRiskThreshold.set(threshold);
    this.loadAtRiskStudents();
  }

  viewStudentDetails(studentId: string): void {
    this.selectedStudentId.set(studentId);
    this.activeTab.set(2); // Switch to student details tab
  }

  getRateColor(rate: number): string {
    if (rate >= 80) return 'primary';
    if (rate >= 70) return 'accent';
    return 'warn';
  }

  getRateClass(rate: number): string {
    if (rate >= 90) return 'excellent';
    if (rate >= 80) return 'good';
    if (rate >= 70) return 'warning';
    return 'danger';
  }

  getWarningLevel(student: AtRiskStudent): 'danger' | 'warning' {
    return student.overallAttendanceRate < 70 ? 'danger' : 'warning';
  }

  refreshData(): void {
    this.loadStatistics();
    this.loadAtRiskStudents();
  }

  exportData(): void {
    this.snackBar.open('Xuất dữ liệu (Chức năng đang phát triển)', 'Đóng', { duration: 2000 });
  }
}

