import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

// Material imports
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatDividerModule } from '@angular/material/divider';

// Services
import { HttpClient } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';
import { environment } from '../../../../environments/environment';

// Models
interface Major {
  id: number;
  faculty_id?: number;
  major_name: string; // Backend uses major_name
  code: string;
  description?: string;
  duration: number;
  degree_type: 'bachelor' | 'master' | 'doctor';
  status: 'active' | 'inactive';
  student_count?: number;
  created_at: Date;
  updated_at: Date;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  meta?: {
    pagination?: {
      total: number;
      page: number;
      limit: number;
      total_pages: number;
    };
  };
}

@Component({
  selector: 'app-major-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatChipsModule,
    MatMenuModule,
    MatDialogModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    MatSlideToggleModule,
    MatDividerModule
  ],
  templateUrl: './major-management.component.html',
  styleUrls: ['./major-management.component.scss']
})
export class MajorManagementComponent implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);
  private toastr = inject(ToastrService);
  private dialog = inject(MatDialog);
  private cdr = inject(ChangeDetectorRef);

  // Table configuration
  displayedColumns: string[] = ['id', 'code', 'name', 'degree_type', 'duration', 'student_count', 'status', 'actions'];
  dataSource: Major[] = [];
  
  // Loading state
  isLoading = false;

  // Pagination
  totalItems = 0;
  pageSize = 10;
  pageIndex = 0;
  pageSizeOptions = [5, 10, 25, 50];

  // Filters
  searchQuery = '';
  statusFilter = '';

  // Degree types
  degreeTypes = [
    { value: 'bachelor', label: 'Cử nhân' },
    { value: 'master', label: 'Thạc sĩ' },
    { value: 'doctor', label: 'Tiến sĩ' }
  ];

  private apiUrl = environment.apiUrl;

  ngOnInit(): void {
    this.loadMajors();
  }

  /**
   * Load majors from API
   */
  loadMajors(): void {
    this.isLoading = true;

    const params: any = {
      page: this.pageIndex + 1,
      limit: this.pageSize
    };

    if (this.searchQuery) {
      params.search = this.searchQuery;
    }

    if (this.statusFilter) {
      params.status = this.statusFilter;
    }

    const token = localStorage.getItem(environment.jwtTokenKey);
    const headers = { Authorization: `Bearer ${token}` };

    this.http.get<ApiResponse<Major[]>>(`${this.apiUrl}/majors`, { params, headers })
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.dataSource = response.data;
            this.totalItems = response.meta?.pagination?.total || 0;
          }
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Load majors error:', error);
          setTimeout(() => {
            this.toastr.error('Không thể tải danh sách ngành', 'Lỗi');
          });
          this.isLoading = false;
        }
      });
  }

  /**
   * Handle page change
   */
  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadMajors();
  }

  /**
   * Apply filters
   */
  applyFilters(): void {
    this.pageIndex = 0;
    this.loadMajors();
  }

  /**
   * Clear all filters
   */
  clearFilters(): void {
    this.searchQuery = '';
    this.statusFilter = '';
    this.pageIndex = 0;
    this.loadMajors();
  }

  /**
   * Get degree type label
   */
  getDegreeTypeLabel(type: string): string {
    const found = this.degreeTypes.find(d => d.value === type);
    return found ? found.label : type;
  }

  /**
   * Create new major (placeholder - would open dialog or navigate to form)
   */
  createMajor(): void {
    setTimeout(() => {
      this.toastr.info('Tính năng tạo ngành mới đang được phát triển', 'Thông báo');
    });
    // TODO: Open dialog or navigate to create form
    // this.router.navigate(['/admin/majors/create']);
  }

  /**
   * View major detail
   */
  viewMajor(major: Major): void {
    this.router.navigate(['/admin/majors', major.id]);
  }

  /**
   * Edit major (placeholder)
   */
  editMajor(major: Major): void {
    // Wrap toastr in setTimeout to avoid ExpressionChangedAfterItHasBeenCheckedError
    setTimeout(() => {
      this.toastr.info('Tính năng chỉnh sửa ngành đang được phát triển', 'Thông báo');
    });
    // TODO: Open dialog or navigate to edit form
    // this.router.navigate(['/admin/majors', major.id, 'edit']);
  }

  /**
   * Delete major
   */
  deleteMajor(major: Major): void {
    if (major.student_count && major.student_count > 0) {
      setTimeout(() => {
        this.toastr.warning(
          `Không thể xóa ngành "${major.major_name}" vì có ${major.student_count} sinh viên đang theo học`,
          'Cảnh báo'
        );
      });
      return;
    }

    if (!confirm(`Bạn có chắc chắn muốn xóa ngành "${major.major_name}"?`)) {
      return;
    }

    const token = localStorage.getItem(environment.jwtTokenKey);
    const headers = { Authorization: `Bearer ${token}` };

    this.http.delete<ApiResponse<any>>(`${this.apiUrl}/majors/${major.id}`, { headers })
      .subscribe({
        next: (response) => {
          if (response.success) {
            setTimeout(() => {
              this.toastr.success('Đã xóa ngành thành công', 'Thành công');
              this.loadMajors();
            });
          }
        },
        error: (error) => {
          console.error('Delete major error:', error);
          setTimeout(() => {
            this.toastr.error('Không thể xóa ngành', 'Lỗi');
          });
        }
      });
  }

  /**
   * Toggle major status
   */
  toggleStatus(major: Major): void {
    const newStatus = major.status === 'active' ? 'inactive' : 'active';
    const action = newStatus === 'active' ? 'kích hoạt' : 'vô hiệu hóa';

    const token = localStorage.getItem(environment.jwtTokenKey);
    const headers = { Authorization: `Bearer ${token}` };

    this.http.put<ApiResponse<Major>>(`${this.apiUrl}/majors/${major.id}`, 
      { status: newStatus }, 
      { headers }
    ).subscribe({
      next: (response) => {
        if (response.success) {
          setTimeout(() => {
            this.toastr.success(`Đã ${action} ngành thành công`, 'Thành công');
            this.loadMajors();
          });
        }
      },
      error: (error) => {
        console.error('Toggle status error:', error);
        setTimeout(() => {
          this.toastr.error(`Không thể ${action} ngành`, 'Lỗi');
        });
      }
    });
  }

  /**
   * View students by major
   */
  viewStudents(major: Major): void {
    this.router.navigate(['/admin/students'], { 
      queryParams: { major_id: major.id } 
    });
  }
}
