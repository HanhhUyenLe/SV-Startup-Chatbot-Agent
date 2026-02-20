import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { ToastrService } from 'ngx-toastr';
import { FacultyService, Faculty } from '@core/services/faculty.service';

/**
 * Faculty Management Component
 * Quản lý Khoa/Viện
 */
@Component({
  selector: 'app-faculty-management',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatTableModule,
    MatInputModule,
    MatFormFieldModule,
    MatDialogModule,
    MatChipsModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
    MatPaginatorModule,
    MatSelectModule,
    MatTabsModule,
    MatMenuModule,
    MatDividerModule
  ],
  templateUrl: './faculty-management.component.html',
  styleUrls: ['./faculty-management.component.scss']
})
export class FacultyManagementComponent implements OnInit {
  
  // Signals for reactive state
  faculties = signal<Faculty[]>([]);
  filteredFaculties = signal<Faculty[]>([]);
  isLoading = signal(false);
  
  // Table columns
  displayedColumns: string[] = ['id', 'code', 'name', 'dean_name', 'email', 'phone', 'students', 'majors', 'status', 'actions'];
  
  // Pagination
  pageSize = 10;
  pageIndex = 0;
  totalItems = 0;
  pageSizeOptions = [5, 10, 25, 50];
  
  // Search & Filter
  searchQuery = '';
  statusFilter = 'all'; // 'all', 'active', 'inactive'
  
  // Form dialog state
  isDialogOpen = false;
  dialogTitle = '';
  facultyForm!: FormGroup;
  editingFaculty: Faculty | null = null;
  // Detail view state
  detailFaculty: Faculty | null = null;
  isDetailOpen = false;
  
  // Inject services
  private facultyService = inject(FacultyService);

  constructor(
    private fb: FormBuilder,
    private dialog: MatDialog,
    private toastr: ToastrService
  ) {
    this.initForm();
  }

  ngOnInit(): void {
    this.loadFaculties();
  }

  /**
   * Khởi tạo form
   */
  initForm(): void {
    this.facultyForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      code: ['', [Validators.required, Validators.maxLength(10)]],
      established_year: [''],
      description: [''],
      dean_name: [''],
      email: ['', [Validators.email]],
      phone: ['', [Validators.pattern(/^[0-9]{10,11}$/)]],
      location: [''],
      website_url: [''],
      status: ['active', Validators.required]
    });
  }

  /**
   * ✅ Load danh sách khoa từ Backend API
   */
  loadFaculties(): void {
    this.isLoading.set(true);
    
    this.facultyService.getFaculties({
      page: this.pageIndex + 1,
      limit: this.pageSize,
      search: this.searchQuery || undefined,
      status: this.statusFilter !== 'all' ? this.statusFilter as 'active' | 'inactive' : undefined
    }).subscribe({
      next: (response) => {
        if (response.success) {
          this.faculties.set(response.data.faculties);
          this.filteredFaculties.set(response.data.faculties);
          this.totalItems = response.data.pagination.total;
          
          setTimeout(() => {
            this.isLoading.set(false);
            this.toastr.success(`Đã tải ${response.data.faculties.length} khoa/viện`, 'Thành công');
          });
        }
      },
      error: (error) => {
        console.error('Load faculties error:', error);
        setTimeout(() => {
          this.isLoading.set(false);
          this.toastr.error('Không thể tải danh sách khoa/viện', 'Lỗi');
        });
      }
    });
  }

  /**
   * Apply search & filter (client-side for now, backend handles it)
   */
  applyFilters(): void {
    // Reload from backend with filters
    this.pageIndex = 0; // Reset to first page
    this.loadFaculties();
  }

  /**
   * Handle search input
   */
  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchQuery = input.value;
    this.applyFilters();
  }

  /**
   * Handle status filter change
   */
  onStatusFilterChange(status: string): void {
    this.statusFilter = status;
    this.applyFilters();
  }

  /**
   * Handle pagination
   */
  onPageChange(event: PageEvent): void {
    this.pageSize = event.pageSize;
    this.pageIndex = event.pageIndex;
  }

  /**
   * Get paginated faculties
   */
  getPaginatedFaculties(): Faculty[] {
    const start = this.pageIndex * this.pageSize;
    const end = start + this.pageSize;
    return this.filteredFaculties().slice(start, end);
  }

  /**
   * Open add faculty dialog
   */
  openAddDialog(): void {
    this.dialogTitle = 'Thêm Khoa/Viện mới';
    this.editingFaculty = null;
    this.facultyForm.reset({
      status: 'active'
    });
    this.isDialogOpen = true;
  }

  /**
   * Open edit faculty dialog
   */
  openEditDialog(faculty: Faculty): void {
    this.dialogTitle = 'Chỉnh sửa Khoa/Viện';
    this.editingFaculty = faculty;
    this.facultyForm.patchValue({
      name: faculty.name,
      code: faculty.code,
      established_year: faculty.established_year || '',
      description: faculty.description,
      dean_name: faculty.dean_name,
      email: faculty.email,
      phone: faculty.phone,
      location: faculty.office_location, // Map office_location -> location
      website_url: faculty.website, // Map website -> website_url
      status: faculty.status
    });
    this.isDialogOpen = true;
  }

  /**
   * Close dialog
   */
  closeDialog(): void {
    this.isDialogOpen = false;
    this.editingFaculty = null;
    this.facultyForm.reset();
  }

  /**
   * Save faculty (Add or Update)
   */
  saveFaculty(): void {
    if (this.facultyForm.invalid) {
      setTimeout(() => {
        this.toastr.error('Vui lòng điền đầy đủ thông tin hợp lệ', 'Lỗi');
      });
      return;
    }

    const formValue = this.facultyForm.value;
    
    // Map form fields to backend API fields
    const facultyData = {
      name: formValue.name,
      code: formValue.code,
      description: formValue.description,
      dean_name: formValue.dean_name,
      email: formValue.email,
      phone: formValue.phone,
      office_location: formValue.location, // Map location -> office_location
      website: formValue.website_url, // Map website_url -> website
      status: formValue.status
    };

    if (this.editingFaculty) {
      // ✅ UPDATE - Call Backend API
      this.facultyService.updateFaculty(this.editingFaculty.id, facultyData).subscribe({
        next: (response) => {
          if (response.success) {
            setTimeout(() => {
              this.toastr.success('Cập nhật khoa/viện thành công', 'Thành công');
              this.loadFaculties(); // Reload from backend
              this.closeDialog();
            });
          }
        },
        error: (error) => {
          console.error('Update faculty error:', error);
          setTimeout(() => {
            this.toastr.error('Không thể cập nhật khoa/viện', 'Lỗi');
          });
        }
      });
    } else {
      // ✅ ADD - Call Backend API
      this.facultyService.createFaculty(facultyData).subscribe({
        next: (response) => {
          if (response.success) {
            setTimeout(() => {
              this.toastr.success('Thêm khoa/viện thành công', 'Thành công');
              this.loadFaculties(); // Reload from backend
              this.closeDialog();
            });
          }
        },
        error: (error) => {
          console.error('Create faculty error:', error);
          setTimeout(() => {
            this.toastr.error('Không thể thêm khoa/viện', 'Lỗi');
          });
        }
      });
    }
  }

  /**
   * ✅ Toggle faculty status (active/inactive)
   */
  toggleFacultyStatus(faculty: Faculty): void {
    const newStatus = faculty.status === 'active' ? 'inactive' : 'active';
    const action = newStatus === 'active' ? 'kích hoạt' : 'tạm ngưng';

    this.facultyService.toggleFacultyStatus(faculty.id, faculty.status).subscribe({
      next: (response) => {
        if (response.success) {
          setTimeout(() => {
            this.toastr.success(`Đã ${action} khoa "${faculty.name}"`, 'Thành công');
            this.loadFaculties(); // ✅ Reload from backend to persist
          });
        }
      },
      error: (error) => {
        console.error('Toggle status error:', error);
        setTimeout(() => {
          this.toastr.error(`Không thể ${action} khoa`, 'Lỗi');
        });
      }
    });
  }

  /**
   * Delete faculty
   */
  deleteFaculty(faculty: Faculty): void {
    if (!confirm(`Bạn có chắc muốn xóa khoa "${faculty.name}"?\n\nLưu ý: Nên chuyển sang trạng thái "Inactive" thay vì xóa.`)) {
      return;
    }

    // ✅ Call Backend API
    this.facultyService.deleteFaculty(faculty.id).subscribe({
      next: (response) => {
        if (response.success) {
          setTimeout(() => {
            this.toastr.success(`Đã xóa khoa "${faculty.name}"`, 'Thành công');
            this.loadFaculties(); // Reload from backend
          });
        }
      },
      error: (error) => {
        console.error('Delete faculty error:', error);
        setTimeout(() => {
          this.toastr.error('Không thể xóa khoa/viện', 'Lỗi');
        });
      }
    });
  }

  /**
   * View faculty details
   */
  viewFacultyDetails(faculty: Faculty): void {
    this.detailFaculty = faculty;
    this.isDetailOpen = true;
  }

  /**
   * Close detail view
   */
  closeDetail(): void {
    this.isDetailOpen = false;
    this.detailFaculty = null;
  }

  /**
   * Export to Excel
   */
  exportToExcel(): void {
    // TODO: Implement Excel export
    this.toastr.info('Chức năng xuất Excel đang được phát triển', 'Thông báo');
  }

  /**
   * Get status badge class
   */
  getStatusClass(status: string): string {
    return status === 'active' ? 'status-active' : 'status-inactive';
  }

  /**
   * Get relative time (e.g., "2 phút trước")
   */
  getRelativeTime(date: Date): string {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (seconds < 60) return `${seconds} giây trước`;
    if (minutes < 60) return `${minutes} phút trước`;
    if (hours < 24) return `${hours} giờ trước`;
    return `${days} ngày trước`;
  }

  /**
   * Get total active faculties
   */
  getTotalActiveFaculties(): number {
    return this.faculties().filter(f => f.status === 'active').length;
  }

  /**
   * Get total students across all faculties
   */
  getTotalStudents(): number {
    return this.faculties().reduce((sum, f) => sum + (f.total_students || 0), 0);
  }

  /**
   * Get total programs across all faculties
   */
  getTotalPrograms(): number {
    return this.faculties().reduce((sum, f) => sum + (f.total_programs || 0), 0);
  }

  /**
   * Get status label
   */
  getStatusLabel(status: string): string {
    return status === 'active' ? 'Hoạt động' : 'Đình chỉ';
  }
}
