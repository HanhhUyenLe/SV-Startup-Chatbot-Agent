import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

// Angular Material
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatChipsModule } from '@angular/material/chips';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';

// Services & Models
import { StudentService, MajorService, LoadingService } from '../../../core/services';
import { BatchUpdateDialog } from '../batch-update-dialog/batch-update-dialog';
import { Student } from '../../../shared/models/student.model';
import { Major } from '../../../shared/models/major.model';
import { ApiResponse } from '../../../shared/models/api-response.model';

@Component({
  selector: 'app-student-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatFormFieldModule,
    MatChipsModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatCheckboxModule,
    MatMenuModule,
    MatTooltipModule,
    MatDividerModule,
    MatDialogModule
  ],
  templateUrl: './student-list.html',
  styleUrl: './student-list.scss'
})
export class StudentList implements OnInit {
  private studentService = inject(StudentService);
  private majorService = inject(MajorService);
  private loadingService = inject(LoadingService);
  private router = inject(Router);
  private dialog = inject(MatDialog);

  // Signals for reactive state
  students = signal<Student[]>([]);
  majors = signal<Major[]>([]);
  isLoading = signal(false);
  selectedStudents = signal<Set<number>>(new Set());

  // Table configuration
  displayedColumns: string[] = [
    'select',
    'id',
    'student_code',
    'full_name',
    'major',
    'status',
    'enrollment_year',
    'gpa',
    'actions'
  ];

  // Pagination
  totalStudents = signal(0);
  pageSize = signal(10);
  pageIndex = signal(0);
  pageSizeOptions = [5, 10, 25, 50, 100];

  // Filters
  searchQuery = signal('');
  selectedMajor = signal<number | null>(null);
  selectedStatus = signal<string>('');
  selectedYear = signal<number | null>(null);

  // Sort
  sortBy = signal('id');
  sortOrder = signal<'asc' | 'desc'>('desc');

  ngOnInit(): void {
    // Force reset loading overlay (safety)
    this.loadingService.reset();
    console.log('🔄 StudentList initialized - loading reset');
    
    this.loadMajors();
    this.loadStudents();
  }

  /**
   * Load danh sách ngành học
   */
  loadMajors(): void {
    this.majorService.getAllMajors().subscribe({
      next: (response: ApiResponse<Major[]>) => {
        if (response.success && response.data) {
          this.majors.set(response.data);
        }
      },
      error: (error: any) => {
        console.error('Failed to load majors:', error);
      }
    });
  }

  /**
   * Load danh sách sinh viên với filters và pagination
   */
  loadStudents(): void {
    this.isLoading.set(true);

    const params: any = {
      page: this.pageIndex() + 1,
      limit: this.pageSize(),
      sort_by: this.sortBy(),
      sort_order: this.sortOrder()
    };

    // Thêm search query
    if (this.searchQuery()) {
      params.search = this.searchQuery();
    }

    // Thêm filters
    if (this.selectedMajor()) {
      params.major_id = this.selectedMajor();
    }
    if (this.selectedStatus()) {
      params.status = this.selectedStatus();
    }
    if (this.selectedYear()) {
      params.enrollment_year = this.selectedYear();
    }

    this.studentService.getStudents(params).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.students.set(response.data);
          if (response.meta?.pagination) {
            this.totalStudents.set(response.meta.pagination.total);
          }
        }
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Failed to load students:', error);
        this.isLoading.set(false);
        // Error interceptor sẽ tự động redirect về login nếu 401
      }
    });
  }

  /**
   * Handle search input
   */
  onSearch(query: string): void {
    this.searchQuery.set(query);
    this.pageIndex.set(0); // Reset về trang đầu
    this.loadStudents();
  }

  /**
   * Handle filter changes
   */
  onFilterChange(): void {
    this.pageIndex.set(0); // Reset về trang đầu
    this.loadStudents();
  }

  /**
   * Clear all filters
   */
  clearFilters(): void {
    this.searchQuery.set('');
    this.selectedMajor.set(null);
    this.selectedStatus.set('');
    this.selectedYear.set(null);
    this.pageIndex.set(0);
    this.loadStudents();
  }

  /**
   * Handle pagination
   */
  onPageChange(event: PageEvent): void {
    this.pageSize.set(event.pageSize);
    this.pageIndex.set(event.pageIndex);
    this.loadStudents();
  }

  /**
   * Handle sorting
   */
  onSortChange(sort: Sort): void {
    if (sort.active && sort.direction) {
      this.sortBy.set(sort.active);
      this.sortOrder.set(sort.direction as 'asc' | 'desc');
      this.loadStudents();
    }
  }

  /**
   * Toggle student selection
   */
  toggleSelection(studentId: number): void {
    const selected = new Set(this.selectedStudents());
    if (selected.has(studentId)) {
      selected.delete(studentId);
    } else {
      selected.add(studentId);
    }
    this.selectedStudents.set(selected);
  }

  /**
   * Toggle all students selection
   */
  toggleAllSelection(): void {
    const selected = new Set(this.selectedStudents());
    if (this.isAllSelected()) {
      selected.clear();
    } else {
      this.students().forEach(student => selected.add(student.id));
    }
    this.selectedStudents.set(selected);
  }

  /**
   * Check if all students are selected
   */
  isAllSelected(): boolean {
    const selected = this.selectedStudents();
    return this.students().length > 0 && 
           this.students().every(student => selected.has(student.id));
  }

  /**
   * Check if student is selected
   */
  isSelected(studentId: number): boolean {
    return this.selectedStudents().has(studentId);
  }

  /**
   * View student detail
   */
  viewStudent(studentId: number): void {
    this.router.navigate(['/admin/students', studentId]);
  }

  /**
   * Edit student
   */
  editStudent(studentId: number): void {
    this.router.navigate(['/admin/students', studentId, 'edit']);
  }

  /**
   * Delete student
   */
  deleteStudent(studentId: number): void {
    if (confirm('Bạn có chắc chắn muốn xóa sinh viên này?')) {
      this.studentService.deleteStudent(studentId).subscribe({
        next: () => {
          this.loadStudents();
        },
        error: (error) => {
          console.error('Failed to delete student:', error);
          alert('Xóa sinh viên thất bại!');
        }
      });
    }
  }

  /**
   * Navigate to create student
   */
  createStudent(): void {
    this.router.navigate(['/admin/students/new']);
  }

  /**
   * Navigate to import Excel
   */
  importExcel(): void {
    this.router.navigate(['/admin/students/import']);
  }

  /**
   * Export students to Excel
   */
  exportExcel(): void {
    const params: any = {};
    
    if (this.selectedMajor()) params.major_id = this.selectedMajor();
    if (this.selectedStatus()) params.status = this.selectedStatus();
    if (this.selectedYear()) params.enrollment_year = this.selectedYear();
    if (this.searchQuery()) params.search = this.searchQuery();

    this.studentService.exportStudents(params).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `students_${new Date().getTime()}.xlsx`;
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: (error) => {
        console.error('Failed to export:', error);
        alert('Export thất bại!');
      }
    });
  }

  /**
   * Open batch update dialog
   */
  batchUpdate(): void {
    const selected = Array.from(this.selectedStudents());
    if (selected.length === 0) {
      alert('Vui lòng chọn ít nhất một sinh viên!');
      return;
    }

    const dialogRef = this.dialog.open(BatchUpdateDialog, {
      width: '600px',
      maxWidth: '90vw',
      data: { studentIds: selected },
      disableClose: false
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result === true) {
        // Success - reload students and clear selection
        this.selectedStudents.set(new Set());
        this.loadStudents();
      }
    });
  }

  /**
   * Batch delete selected students
   */
  batchDelete(): void {
    const selected = Array.from(this.selectedStudents());
    if (selected.length === 0) {
      alert('Vui lòng chọn sinh viên để xóa!');
      return;
    }

    const confirmMessage = `Bạn có chắc chắn muốn xóa ${selected.length} sinh viên?\n\nHành động này không thể hoàn tác!`;
    
    if (confirm(confirmMessage)) {
      this.isLoading.set(true);

      this.studentService.batchDeleteStudents(selected).subscribe({
        next: () => {
          this.isLoading.set(false);
          this.selectedStudents.set(new Set());
          this.loadStudents();
          alert(`Đã xóa ${selected.length} sinh viên thành công!`);
        },
        error: (error) => {
          this.isLoading.set(false);
          console.error('Failed to batch delete:', error);
          const errorMessage = error.error?.error?.message || 
                              error.error?.message || 
                              'Xóa hàng loạt thất bại!';
          alert(errorMessage);
        }
      });
    }
  }

  /**
   * Clear all selections
   */
  clearSelection(): void {
    this.selectedStudents.set(new Set());
  }

  /**
   * Get status badge class
   */
  getStatusClass(status: string): string {
    const statusMap: { [key: string]: string } = {
      'active': 'status-active',
      'inactive': 'status-inactive',
      'graduated': 'status-graduated',
      'suspended': 'status-suspended'
    };
    return statusMap[status] || '';
  }

  /**
   * Get status label
   */
  getStatusLabel(status: string): string {
    const labelMap: { [key: string]: string } = {
      'active': 'Đang học',
      'inactive': 'Tạm nghỉ',
      'graduated': 'Đã tốt nghiệp',
      'suspended': 'Đình chỉ'
    };
    return labelMap[status] || status;
  }

  /**
   * Get full photo URL
   */
  getPhotoUrl(photoUrl?: string): string {
    const fallback = 'assets/images/default-avatar.svg';

    if (!photoUrl) {
      return fallback;
    }
    // If it's a relative path, prepend the backend URL
    if (photoUrl.startsWith('/uploads/')) {
      return `http://localhost:3000${photoUrl}`;
    }
    return photoUrl;
  }

  /**
   * Handle image load error
   */
  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img.dataset['fallbackApplied'] === 'true') {
      img.style.display = 'none';
      return;
    }

    img.dataset['fallbackApplied'] = 'true';
    img.src = this.getPhotoUrl();
    img.style.display = 'inline-block';
  }

  /**
   * Format GPA value (handle string/number conversion)
   */
  formatGPA(gpa: any): string {
    if (gpa === null || gpa === undefined || gpa === '') {
      return 'N/A';
    }
    const numGPA = typeof gpa === 'string' ? parseFloat(gpa) : gpa;
    if (isNaN(numGPA)) {
      return 'N/A';
    }
    return numGPA.toFixed(2);
  }

  /**
   * Get GPA numeric value for comparison
   */
  getGPAValue(gpa: any): number {
    if (gpa === null || gpa === undefined || gpa === '') {
      return 0;
    }
    const numGPA = typeof gpa === 'string' ? parseFloat(gpa) : gpa;
    return isNaN(numGPA) ? 0 : numGPA;
  }
}
