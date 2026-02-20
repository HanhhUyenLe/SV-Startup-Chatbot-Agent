import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FormsModule } from '@angular/forms';
import { MatTabsModule } from '@angular/material/tabs';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';

import { ScheduleService } from '../schedule';
import { Schedule, ScheduleFilters } from '../models/schedule.model';
import { ScheduleDialog } from '../schedule-dialog/schedule-dialog';

/**
 * Schedule Management Component
 * Admin interface for managing class schedules
 */
@Component({
  selector: 'app-schedule-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatInputModule,
    MatSelectModule,
    MatFormFieldModule,
    MatDialogModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatTabsModule,
    MatMenuModule,
    MatDividerModule
  ],
  templateUrl: './schedule-management.html',
  styleUrl: './schedule-management.scss'
})
export class ScheduleManagement implements OnInit {
  schedules = signal<Schedule[]>([]);
  isLoading = signal(false);
  
  // Pagination
  currentPage = signal(1);
  pageSize = signal(20);
  totalRecords = signal(0);
  
  // Filters
  filters: ScheduleFilters = {
    page: 1,
    limit: 20
  };
  
  searchRoom = '';
  searchDay = '';
  
  // Days of week for filter
  daysOfWeek = [
    { value: '', label: 'Tất cả' },
    { value: 'monday', label: 'Thứ 2' },
    { value: 'tuesday', label: 'Thứ 3' },
    { value: 'wednesday', label: 'Thứ 4' },
    { value: 'thursday', label: 'Thứ 5' },
    { value: 'friday', label: 'Thứ 6' },
    { value: 'saturday', label: 'Thứ 7' },
    { value: 'sunday', label: 'Chủ nhật' }
  ];
  
  // Table columns
  displayedColumns = ['course', 'instructor', 'room', 'day', 'time', 'status', 'actions'];

  constructor(
    private scheduleService: ScheduleService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  // Detail view state
  detailSchedule: Schedule | null = null;
  isDetailOpen = false;

  ngOnInit(): void {
    this.loadSchedules();
  }

  /**
   * Load schedules from API
   */
  loadSchedules(): void {
    this.isLoading.set(true);
    
    this.scheduleService.getSchedules(this.filters).subscribe({
      next: (response) => {
        this.isLoading.set(false);
        if (response.success) {
          this.schedules.set(response.data.schedules || []);
          if (response.pagination) {
            this.totalRecords.set(response.pagination.total);
            this.currentPage.set(response.pagination.page);
          }
        } else {
          this.schedules.set([]);
          this.totalRecords.set(0);
        }
      },
      error: (error) => {
        this.isLoading.set(false);
        this.schedules.set([]);
        this.totalRecords.set(0);
        this.showMessage('Lỗi tải danh sách lịch học: ' + (error.error?.message || error.message), 'error');
      }
    });
  }

  /**
   * Apply filters and reload
   */
  applyFilters(): void {
    this.filters = {
      ...this.filters,
      room: this.searchRoom || undefined,
      day_of_week: this.searchDay || undefined,
      page: 1
    };
    this.loadSchedules();
  }

  /**
   * Reset filters
   */
  resetFilters(): void {
    this.searchRoom = '';
    this.searchDay = '';
    this.filters = { page: 1, limit: 20 };
    this.loadSchedules();
  }

  /**
   * Open create dialog
   */
  openCreateDialog(): void {
    const dialogRef = this.dialog.open(ScheduleDialog, {
      width: '700px',
      data: { mode: 'create' }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.showMessage('Tạo lịch học thành công!', 'success');
        this.loadSchedules();
      }
    });
  }

  /**
   * Open edit dialog
   */
  openEditDialog(schedule: Schedule): void {
    const dialogRef = this.dialog.open(ScheduleDialog, {
      width: '700px',
      data: { mode: 'edit', schedule }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.showMessage('Cập nhật lịch học thành công!', 'success');
        this.loadSchedules();
      }
    });
  }

  /**
   * Delete schedule
   */
  deleteSchedule(schedule: Schedule): void {
    const courseName = schedule.course?.name || 'lịch học này';
    const confirmMessage = `Bạn có chắc muốn xóa lịch học "${courseName}" - ${this.getDayLabel(schedule.day_of_week)} ${schedule.start_time}-${schedule.end_time}?`;
    
    if (confirm(confirmMessage)) {
      this.scheduleService.deleteSchedule(schedule.id).subscribe({
        next: (response) => {
          if (response.success) {
            this.showMessage('Xóa lịch học thành công!', 'success');
            this.loadSchedules();
          }
        },
        error: (error) => {
          this.showMessage('Lỗi xóa lịch học: ' + (error.error?.message || error.message), 'error');
        }
      });
    }
  }

  /**
   * View schedule details
   */
  viewScheduleDetails(schedule: Schedule): void {
    this.detailSchedule = schedule;
    this.isDetailOpen = true;
  }

  closeDetail(): void {
    this.isDetailOpen = false;
    this.detailSchedule = null;
  }

  /**
   * Handle pagination change
   */
  onPageChange(event: PageEvent): void {
    this.filters.page = event.pageIndex + 1;
    this.filters.limit = event.pageSize;
    this.pageSize.set(event.pageSize);
    this.loadSchedules();
  }

  /**
   * Get Vietnamese day label
   */
  getDayLabel(day: string): string {
    const dayMap: { [key: string]: string } = {
      'monday': 'Thứ 2',
      'tuesday': 'Thứ 3',
      'wednesday': 'Thứ 4',
      'thursday': 'Thứ 5',
      'friday': 'Thứ 6',
      'saturday': 'Thứ 7',
      'sunday': 'Chủ nhật'
    };
    return dayMap[day] || day;
  }

  /**
   * Format time from HH:MM:SS to HH:MM
   */
  formatTime(time: string): string {
    if (!time) return '';
    return time.substring(0, 5); // "08:00:00" -> "08:00"
  }

  /**
   * Show snackbar message
   */
  showMessage(message: string, type: 'success' | 'error'): void {
    this.snackBar.open(message, 'Đóng', {
      duration: 3000,
      panelClass: type === 'success' ? 'success-snackbar' : 'error-snackbar',
      horizontalPosition: 'end',
      verticalPosition: 'top'
    });
  }
}
