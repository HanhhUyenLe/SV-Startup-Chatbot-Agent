import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTabsModule } from '@angular/material/tabs';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { ToastrService } from 'ngx-toastr';

import { Course } from '@shared/models/course.model';
import { CourseService } from '@core/services/course.service';
import { ProgramService } from '@core/services/program.service';
import { CourseFormDialogComponent } from './course-form-dialog/course-form-dialog.component';

@Component({
  selector: 'app-course-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    MatFormFieldModule,
    MatSlideToggleModule,
    MatCardModule,
    MatChipsModule,
    MatTooltipModule,
    MatDialogModule,
    MatProgressSpinnerModule,
    MatCheckboxModule,
    MatTabsModule,
    MatMenuModule,
    MatDividerModule
  ],
  templateUrl: './course-management.component.html',
  styleUrls: ['./course-management.component.scss']
})
export class CourseManagementComponent implements OnInit {
  // Signals
  courses = signal<Course[]>([]);
  programs = signal<any[]>([]);
  isLoading = signal(false);
  
  // Display columns
  displayedColumns: string[] = [
    'code',
    'name',
    'program',
    'credits',
    'semester',
    'is_required',
    'status',
    'actions'
  ];

  // Filters
  searchTerm = '';
  selectedProgramId: number | null = null;
  selectedSemester: number | null = null;
  selectedIsRequired: string = '';
  selectedStatus = '';

  // Pagination
  totalItems = 0;
  pageSize = 10;
  currentPage = 0;

  // Detail view
  detailCourse: Course | null = null;
  isDetailOpen = false;

  constructor(
    private courseService: CourseService,
    private programService: ProgramService,
    private dialog: MatDialog,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.loadPrograms();
    this.loadCourses();
  }

  viewCourseDetails(course: Course): void {
    this.detailCourse = course;
    this.isDetailOpen = true;
  }

  closeDetail(): void {
    this.isDetailOpen = false;
    this.detailCourse = null;
  }

  /**
   * Load programs for filter dropdown
   */
  loadPrograms(): void {
    this.programService.getPrograms({ limit: 1000 }).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.programs.set(response.data.programs || []);
        }
      },
      error: (error) => {
        console.error('Failed to load programs:', error);
      }
    });
  }

  /**
   * Load courses with filters
   */
  loadCourses(): void {
    this.isLoading.set(true);

    const params: any = {
      page: this.currentPage + 1,
      limit: this.pageSize
    };

    if (this.searchTerm) params.search = this.searchTerm;
    if (this.selectedProgramId) params.program_id = this.selectedProgramId;
    if (this.selectedSemester) params.semester = this.selectedSemester;
    if (this.selectedIsRequired !== '') params.is_required = this.selectedIsRequired === 'true';
    if (this.selectedStatus) params.status = this.selectedStatus;

    this.courseService.getCourses(params).subscribe({
      next: (response) => {
        setTimeout(() => {
          this.isLoading.set(false);
        });

        if (response.success && response.data) {
          this.courses.set(response.data.courses || []);
          this.totalItems = response.data.pagination?.total || 0;
        }
      },
      error: (error) => {
        setTimeout(() => {
          this.isLoading.set(false);
        });
        console.error('Failed to load courses:', error);
        this.toastr.error('Không thể tải danh sách môn học');
      }
    });
  }

  /**
   * Dashboard metrics
   */
  get totalCourses(): number {
    return this.totalItems || this.courses().length;
  }

  get visibleCourses(): number {
    return this.courses().length;
  }

  get activeCourses(): number {
    return this.courses().filter(course => course.status === 'active').length;
  }

  get requiredCourses(): number {
    return this.courses().filter(course => course.is_required).length;
  }

  get electiveCourses(): number {
    return this.courses().filter(course => !course.is_required).length;
  }

  get activeCoursesPercentage(): number {
    const total = this.visibleCourses;
    return total ? (this.activeCourses / total) * 100 : 0;
  }

  get requiredCoursesPercentage(): number {
    const total = this.visibleCourses;
    return total ? (this.requiredCourses / total) * 100 : 0;
  }

  get electiveCoursesPercentage(): number {
    const total = this.visibleCourses;
    return total ? (this.electiveCourses / total) * 100 : 0;
  }

  /**
   * Search courses
   */
  onSearch(): void {
    this.currentPage = 0;
    this.loadCourses();
  }

  /**
   * Clear all filters
   */
  clearFilters(): void {
    this.searchTerm = '';
    this.selectedProgramId = null;
    this.selectedSemester = null;
    this.selectedIsRequired = '';
    this.selectedStatus = '';
    this.currentPage = 0;
    this.loadCourses();
  }

  /**
   * Handle page change
   */
  onPageChange(event: PageEvent): void {
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;
    this.loadCourses();
  }

  /**
   * Open create course dialog
   */
  openCreateDialog(): void {
    const dialogRef = this.dialog.open(CourseFormDialogComponent, {
      width: '800px',
      data: { programs: this.programs() }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadCourses();
      }
    });
  }

  /**
   * Open edit course dialog
   */
  openEditDialog(course: Course): void {
    const dialogRef = this.dialog.open(CourseFormDialogComponent, {
      width: '800px',
      data: {
        course,
        programs: this.programs()
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadCourses();
      }
    });
  }

  /**
   * Toggle course status
   */
  toggleStatus(course: Course): void {
    const newStatus = course.status === 'active' ? 'inactive' : 'active';
    const prevStatus = course.status;
    
    // Optimistic update for immediate UI feedback
    course.status = newStatus;

    // Call API with toggle endpoint (no status parameter = toggle)
    this.courseService.toggleStatus(course.id).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          const statusText = newStatus === 'active' ? 'kích hoạt' : 'vô hiệu hóa';
          this.toastr.success(`Đã ${statusText} môn học thành công`);
          
          // Update local state with server response
          this.courses.update(list =>
            list.map(c => (c.id === course.id ? { ...c, status: response.data!.status } : c))
          );
        } else {
          // Revert on failure
          course.status = prevStatus;
          this.toastr.error('Không thể cập nhật trạng thái');
        }
      },
      error: (error) => {
        console.error('Failed to toggle status:', error);
        this.toastr.error(
          error.error?.message || 'Không thể cập nhật trạng thái'
        );
        // Revert UI
        course.status = prevStatus;
        // Force update to refresh the toggle
        this.courses.update(list =>
          list.map(c => (c.id === course.id ? { ...c, status: prevStatus } : c))
        );
      }
    });
  }

  /**
   * Delete course
   */
  deleteCourse(course: Course): void {
    if (!confirm(`Bạn có chắc muốn xóa môn học "${course.name}"?`)) {
      return;
    }

    this.courseService.deleteCourse(course.id).subscribe({
      next: (response) => {
        if (response.success) {
          this.toastr.success('Xóa môn học thành công');
          this.loadCourses();
        }
      },
      error: (error) => {
        console.error('Failed to delete course:', error);
        this.toastr.error(
          error.error?.message || 'Không thể xóa môn học'
        );
      }
    });
  }

  /**
   * Get status color
   */
  getStatusColor(status: string): string {
    return status === 'active' ? 'primary' : 'warn';
  }

  /**
   * Get required label
   */
  getRequiredLabel(isRequired?: boolean): string {
    return isRequired ? 'Bắt buộc' : 'Tự chọn';
  }
}
