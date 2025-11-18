import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialogModule } from '@angular/material/dialog';
import { AttendanceService } from '@core/services/attendance.service';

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
    MatDialogModule
  ],
  templateUrl: './attendance.component.html',
  styleUrl: './attendance.component.scss'
})
export class AttendanceComponent implements OnInit {
  isLoading = false;
  courses: any[] = [];
  statistics: any = { atRiskCourses: [] };
  displayedColumns = ['date', 'courseCode', 'courseName', 'time', 'location', 'status'];

  constructor(private attendanceService: AttendanceService) {}

  ngOnInit(): void {
    this.loadAttendance();
    this.loadStatistics();
  }

  loadAttendance(): void {
    this.isLoading = true;
    this.attendanceService.getAttendance().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.courses = response.data.courses || [];
          this.statistics = response.data.statistics || {};
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Lỗi khi tải điểm danh:', error);
        this.isLoading = false;
      }
    });
  }

  loadStatistics(): void {
    this.attendanceService.getStatistics().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.statistics = response.data.statistics || response.data || {};
        }
      },
      error: (error) => console.error('Lỗi khi tải thống kê:', error)
    });
  }

  getStatusColor(status: string): string {
    switch(status) {
      case 'present': return 'primary';
      case 'late': return 'accent';
      case 'absent': return 'warn';
      case 'excused': return '';
      default: return '';
    }
  }

  getStatusText(status: string): string {
    const statusMap: any = {
      'present': 'Có mặt',
      'absent': 'Vắng',
      'late': 'Đi muộn',
      'excused': 'Có phép'
    };
    return statusMap[status] || status;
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
}
