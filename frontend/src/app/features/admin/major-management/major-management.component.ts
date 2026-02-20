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
import { MatCardModule } from '@angular/material/card';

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
    MatDividerModule,
    MatCardModule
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

  /**
   * Dashboard metrics getters
   */
  get totalMajors(): number {
    return this.totalItems || this.dataSource.length;
  }

  get visibleMajors(): number {
    return this.dataSource.length;
  }

  get activeMajors(): number {
    return this.dataSource.filter(item => item.status === 'active').length;
  }

  get inactiveMajors(): number {
    return this.dataSource.filter(item => item.status === 'inactive').length;
  }

  get activeMajorsPercentage(): number {
    const total = this.visibleMajors;
    return total ? (this.activeMajors / total) * 100 : 0;
  }

  get totalStudents(): number {
    return this.dataSource.reduce((sum, major) => sum + (major.student_count || 0), 0);
  }

  get averageStudentsPerMajor(): number {
    const total = this.visibleMajors;
    return total ? this.totalStudents / total : 0;
  }

  get averageDuration(): number {
    const durations = this.dataSource
      .map(major => major.duration)
      .filter((value): value is number => typeof value === 'number' && !Number.isNaN(value));
    if (!durations.length) {
      return 0;
    }
    const sumDuration = durations.reduce((sum, value) => sum + value, 0);
    return sumDuration / durations.length;
  }

  get minDuration(): number {
    const durations = this.dataSource
      .map(major => major.duration)
      .filter((value): value is number => typeof value === 'number' && !Number.isNaN(value));
    return durations.length ? Math.min(...durations) : 0;
  }

  get maxDuration(): number {
    const durations = this.dataSource
      .map(major => major.duration)
      .filter((value): value is number => typeof value === 'number' && !Number.isNaN(value));
    return durations.length ? Math.max(...durations) : 0;
  }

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
   * Create new major - Open dialog to create new major
   */
  createMajor(): void {
    import('./create-major-dialog.component').then(m => {
      const dialogRef = this.dialog.open(m.CreateMajorDialogComponent, {
        width: '600px',
        disableClose: true
      });

      dialogRef.afterClosed().subscribe(result => {
        if (result && result.action === 'create') {
          this.createNewMajor(result.data);
        }
      });
    });
  }

  /**
   * Create new major via API
   */
  private createNewMajor(data: any): void {
    const token = localStorage.getItem(environment.jwtTokenKey);
    const headers = { Authorization: `Bearer ${token}` };

    this.http.post<ApiResponse<Major>>(`${this.apiUrl}/majors`, data, { headers })
      .subscribe({
        next: (response) => {
          if (response.success) {
            setTimeout(() => {
              this.toastr.success('Đã tạo ngành học mới thành công', 'Thành công');
              this.loadMajors();
            });
          }
        },
        error: (error) => {
          console.error('Create major error:', error);
          const errorMsg = error.error?.error?.message || 'Không thể tạo ngành học mới';
          setTimeout(() => {
            this.toastr.error(errorMsg, 'Lỗi');
          });
        }
      });
  }

  /**
   * View major detail
   */
  viewMajor(major: Major): void {
    import('./major-detail-dialog.component').then(m => {
      const dialogRef = this.dialog.open(m.MajorDetailDialogComponent, {
        width: '900px',
        maxWidth: '95vw',
        maxHeight: '90vh',
        data: { major }
      });

      dialogRef.afterClosed().subscribe(result => {
        if (result && result.action === 'edit') {
          this.editMajor(result.major);
        }
      });
    });
  }

  /**
   * Edit major - Open dialog to edit major information
   */
  editMajor(major: Major): void {
    import('./edit-major-dialog.component').then(m => {
      const dialogRef = this.dialog.open(m.EditMajorDialogComponent, {
        width: '600px',
        disableClose: true,
        data: { major }
      });

      dialogRef.afterClosed().subscribe(result => {
        if (result && result.action === 'save') {
          this.updateMajor(major.id, result.data);
        }
      });
    });
  }

  /**
   * Update major via API
   */
  private updateMajor(id: number, data: any): void {
    const token = localStorage.getItem(environment.jwtTokenKey);
    const headers = { Authorization: `Bearer ${token}` };

    this.http.put<ApiResponse<Major>>(`${this.apiUrl}/majors/${id}`, data, { headers })
      .subscribe({
        next: (response) => {
          if (response.success) {
            setTimeout(() => {
              this.toastr.success('Đã cập nhật thông tin ngành thành công', 'Thành công');
              this.loadMajors();
            });
          }
        },
        error: (error) => {
          console.error('Update major error:', error);
          const errorMsg = error.error?.error?.message || 'Không thể cập nhật thông tin ngành';
          setTimeout(() => {
            this.toastr.error(errorMsg, 'Lỗi');
          });
        }
      });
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
