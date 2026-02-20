import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatMenuModule } from '@angular/material/menu';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';

import { InstructorService } from '../../../core/services/instructor.service';
import { MajorService } from '../../../core/services/major.service';
import { Instructor } from '../../../shared/models/instructor.model';
import { Major } from '../../../shared/models/major.model';
import { CreateInstructorDialogComponent } from './create-instructor-dialog/create-instructor-dialog.component';
import { EditInstructorDialogComponent } from './edit-instructor-dialog/edit-instructor-dialog.component';

@Component({
  selector: 'app-instructor-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatMenuModule,
    MatSnackBarModule,
    MatDialogModule,
    MatChipsModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
    MatCardModule
  ],
  templateUrl: './instructor-management.component.html',
  styleUrls: ['./instructor-management.component.scss']
})
export class InstructorManagementComponent implements OnInit {
  // Services
  private instructorService = inject(InstructorService);
  private majorService = inject(MajorService);
  private snackBar = inject(MatSnackBar);
  private dialog = inject(MatDialog);

  // Signals
  instructors = signal<Instructor[]>([]);
  majors = signal<Major[]>([]);
  isLoading = signal(false);
  totalCount = signal(0);

  // Filters
  searchTerm = '';
  selectedDepartment = '';
  selectedDegree = '';
  selectedStatus = '';
  selectedEmploymentType = '';

  // Pagination
  pageSize = 10;
  pageIndex = 0;
  pageSizeOptions = [10, 25, 50, 100];

  // Table columns
  displayedColumns: string[] = [
    'id',
    'instructor_code',
    'full_name',
    'department',
    'degree',
    'employment_type',
    'status',
    'actions'
  ];

  // Enums cho dropdowns
  degreeOptions = [
    { value: 'bachelor', label: 'Cử nhân' },
    { value: 'master', label: 'Thạc sĩ' },
    { value: 'phd', label: 'Tiến sĩ' },
    { value: 'associate_professor', label: 'Phó Giáo sư' },
    { value: 'professor', label: 'Giáo sư' }
  ];

  employmentTypeOptions = [
    { value: 'full-time', label: 'Toàn thời gian' },
    { value: 'part-time', label: 'Bán thời gian' },
    { value: 'visiting', label: 'Thỉnh giảng' },
    { value: 'contract', label: 'Hợp đồng' }
  ];

  statusOptions = [
    { value: 'active', label: 'Hoạt động' },
    { value: 'inactive', label: 'Không hoạt động' },
    { value: 'on-leave', label: 'Nghỉ phép' },
    { value: 'retired', label: 'Đã nghỉ hưu' }
  ];

  ngOnInit(): void {
    this.loadInstructors();
    this.loadMajors();
  }

  /**
   * Load danh sách giảng viên với filters
   */
  loadInstructors(): void {
    this.isLoading.set(true);

    const params: any = {
      page: this.pageIndex + 1,
      limit: this.pageSize
    };

    // Thêm filters nếu có
    if (this.searchTerm) {
      params.search = this.searchTerm;
    }
    if (this.selectedDepartment) {
      params.department = this.selectedDepartment;
    }
    if (this.selectedDegree) {
      params.degree = this.selectedDegree;
    }
    if (this.selectedStatus) {
      params.status = this.selectedStatus;
    }
    if (this.selectedEmploymentType) {
      params.employment_type = this.selectedEmploymentType;
    }

    this.instructorService.getInstructors(params).subscribe({
      next: (response) => {
        if (response.success) {
          this.instructors.set(response.data || []);
          this.totalCount.set(response.meta?.pagination?.total || 0);
        }
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Failed to load instructors:', error);
        this.snackBar.open('Không thể tải danh sách giảng viên', 'Đóng', {
          duration: 3000
        });
        this.isLoading.set(false);
      }
    });
  }

  /**
   * Load danh sách ngành để lấy department duy nhất
   */
  loadMajors(): void {
    this.majorService.getAllMajors().subscribe({
      next: (response) => {
        if (response.success) {
          this.majors.set(response.data || []);
        }
      },
      error: (error) => {
        console.error('Failed to load majors:', error);
      }
    });
  }

  /**
   * Helpers for dashboard metrics
   */
  get totalInstructors(): number {
    return this.instructors().length;
  }

  get activeInstructors(): number {
    return this.instructors().filter(item => item.status === 'active').length;
  }

  get onLeaveInstructors(): number {
    return this.instructors().filter(item => item.status === 'on-leave').length;
  }

  get partTimeInstructors(): number {
    return this.instructors().filter(item => item.employment_type === 'part-time').length;
  }

  /**
   * Lấy danh sách departments duy nhất từ majors
   */
  get uniqueDepartments(): string[] {
    const departments = this.majors().map(m => m.name).filter(Boolean);
    return [...new Set(departments)].sort();
  }

  /**
   * Apply filters
   */
  applyFilters(): void {
    this.pageIndex = 0; // Reset về trang đầu
    this.loadInstructors();
  }

  /**
   * Clear filters
   */
  clearFilters(): void {
    this.searchTerm = '';
    this.selectedDepartment = '';
    this.selectedDegree = '';
    this.selectedStatus = '';
    this.selectedEmploymentType = '';
    this.applyFilters();
  }

  /**
   * Handle page change
   */
  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadInstructors();
  }

  /**
   * Open dialog tạo giảng viên mới
   */
  openCreateDialog(): void {
    const dialogRef = this.dialog.open(CreateInstructorDialogComponent, {
      width: '800px',
      disableClose: true
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result?.action === 'create') {
        this.createInstructor(result.data);
      }
    });
  }

  /**
   * Open dialog chỉnh sửa giảng viên
   */
  openEditDialog(instructor: Instructor): void {
    const dialogRef = this.dialog.open(EditInstructorDialogComponent, {
      width: '800px',
      disableClose: true,
      data: { instructor }
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result?.action === 'save') {
        this.updateInstructor(instructor.id, result.data);
      }
    });
  }

  /**
   * Tạo giảng viên mới
   */
  private createInstructor(data: any): void {
    this.instructorService.createInstructor(data).subscribe({
      next: (response) => {
        if (response.success) {
          this.snackBar.open('Tạo giảng viên thành công!', 'Đóng', {
            duration: 3000
          });
          this.loadInstructors(); // Reload danh sách
        }
      },
      error: (error) => {
        console.error('Failed to create instructor:', error);
        const message = error.error?.error?.message || 'Không thể tạo giảng viên';
        this.snackBar.open(message, 'Đóng', { duration: 5000 });
      }
    });
  }

  /**
   * Cập nhật giảng viên
   */
  private updateInstructor(id: number, data: any): void {
    this.instructorService.updateInstructor(id, data).subscribe({
      next: (response) => {
        if (response.success) {
          this.snackBar.open('Cập nhật giảng viên thành công!', 'Đóng', {
            duration: 3000
          });
          this.loadInstructors(); // Reload danh sách
        }
      },
      error: (error) => {
        console.error('Failed to update instructor:', error);
        const message = error.error?.error?.message || 'Không thể cập nhật giảng viên';
        this.snackBar.open(message, 'Đóng', { duration: 5000 });
      }
    });
  }

  /**
   * Xóa giảng viên
   */
  deleteInstructor(instructor: Instructor): void {
    if (confirm(`Bạn có chắc muốn xóa giảng viên ${instructor.user?.full_name}?`)) {
      this.instructorService.deleteInstructor(instructor.id).subscribe({
        next: (response) => {
          if (response.success) {
            this.snackBar.open('Xóa giảng viên thành công!', 'Đóng', {
              duration: 3000
            });
            this.loadInstructors();
          }
        },
        error: (error) => {
          console.error('Failed to delete instructor:', error);
          const message = error.error?.error?.message || 'Không thể xóa giảng viên';
          this.snackBar.open(message, 'Đóng', { duration: 5000 });
        }
      });
    }
  }

  /**
   * Get degree label
   */
  getDegreeLabel(degree: string): string {
    const option = this.degreeOptions.find(opt => opt.value === degree);
    return option?.label || degree;
  }

  /**
   * Get employment type label
   */
  getEmploymentTypeLabel(type: string): string {
    const option = this.employmentTypeOptions.find(opt => opt.value === type);
    return option?.label || type;
  }

  /**
   * Get status label
   */
  getStatusLabel(status: string): string {
    const option = this.statusOptions.find(opt => opt.value === status);
    return option?.label || status;
  }

  /**
   * Get status class cho styling
   */
  getStatusClass(status: string): string {
    switch (status) {
      case 'active':
        return 'status-active';
      case 'inactive':
        return 'status-inactive';
      case 'on-leave':
        return 'status-leave';
      case 'retired':
        return 'status-retired';
      default:
        return '';
    }
  }
}
