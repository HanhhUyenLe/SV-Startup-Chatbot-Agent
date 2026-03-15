import { Component, OnInit, OnDestroy, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AttendanceService, CourseAttendance, AttendanceWarning } from '@core/services/attendance.service';

@Component({
  selector: 'app-attendance',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatTableModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatDialogModule,
    MatSnackBarModule
  ],
  templateUrl: './attendance.component.html',
  styleUrl: './attendance.component.scss'
})
export class AttendanceComponent implements OnInit, OnDestroy {
  private refreshInterval: any;
  isLoading = signal(false);
  courses = signal<CourseAttendance[]>([]);
  warnings = signal<AttendanceWarning[]>([]);
  statistics = signal<any>({ 
    totalCourses: 0,
    totalSessions: 0,
    presentCount: 0,
    absentCount: 0,
    lateCount: 0,
    excusedCount: 0,
    averageAttendanceRate: 0
  });

  displayedColumns = ['courseCode', 'courseName', 'totalSessions', 'presentCount', 'absentCount', 'lateCount', 'attendanceRate', 'status'];

  atRiskCourses = computed(() => 
    this.courses().filter(c => c.attendanceRate < 80)
  );

  constructor(
    private attendanceService: AttendanceService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadAttendance();
    this.loadWarnings();

    // Auto-refresh every 60 seconds
    this.refreshInterval = setInterval(() => {
      this.loadAttendance();
      this.loadWarnings();
    }, 60000);
  }

  loadAttendance(): void {
    this.isLoading.set(true);
    this.attendanceService.getAttendance().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.courses.set(response.data.courses || []);
          this.statistics.set({
            totalCourses: response.data.totalCourses || 0,
            totalSessions: response.data.totalSessions || 0,
            presentCount: response.data.presentCount || 0,
            absentCount: response.data.absentCount || 0,
            lateCount: response.data.lateCount || 0,
            excusedCount: response.data.excusedCount || 0,
            averageAttendanceRate: response.data.averageAttendanceRate || 0
          });
        }
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Lỗi khi tải điểm danh:', error);
        this.snackBar.open('Không thể tải dữ liệu điểm danh', 'Đóng', { duration: 3000 });
        this.isLoading.set(false);
      }
    });
  }

  loadWarnings(): void {
    this.attendanceService.getAttendanceWarnings().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.warnings.set(response.data.warnings || []);
          
          // Show warning snackbar if there are warnings
          const dangerWarnings = this.warnings().filter(w => w.warning_level === 'danger');
          if (dangerWarnings.length > 0) {
            this.snackBar.open(
              `⚠️ Cảnh báo: ${dangerWarnings.length} môn học có nguy cơ cấm thi!`,
              'Xem chi tiết',
              { duration: 5000 }
            );
          }
        }
      },
      error: (error) => console.error('Lỗi khi tải cảnh báo:', error)
    });
  }

  getStatusColor(attendanceRate: number): string {
    if (attendanceRate >= 80) return 'primary';
    if (attendanceRate >= 70) return 'accent';
    return 'warn';
  }

  getStatusText(attendanceRate: number): string {
    if (attendanceRate >= 80) return 'Đạt';
    if (attendanceRate >= 70) return 'Cảnh báo';
    return 'Nguy cơ';
  }

  getAttendanceClass(rate: number): string {
    if (rate >= 90) return 'excellent';
    if (rate >= 80) return 'good';
    if (rate >= 70) return 'warning';
    return 'danger';
  }

  getAttendanceIcon(rate: number): string {
    if (rate >= 90) return 'check_circle';
    if (rate >= 80) return 'thumb_up';
    if (rate >= 70) return 'warning';
    return 'error';
  }

  getWarningColor(warning: AttendanceWarning): string {
    return warning.warning_level === 'danger' ? 'warn' : 'accent';
  }

  refreshData(): void {
    this.loadAttendance();
    this.loadWarnings();
  }

  ngOnDestroy(): void {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
    }
  }
}
