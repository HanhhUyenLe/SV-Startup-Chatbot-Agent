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
import { MatTabsModule } from '@angular/material/tabs';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { ToastrService } from 'ngx-toastr';

import { Program } from '@shared/models/program.model';
import { ProgramService } from '@core/services/program.service';
import { FacultyService } from '@core/services/faculty.service';
import { ProgramFormDialogComponent } from './program-form-dialog/program-form-dialog.component';

@Component({
  selector: 'app-program-management',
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
    MatTabsModule,
    MatMenuModule,
    MatDividerModule
  ],
  templateUrl: './program-management.component.html',
  styleUrls: ['./program-management.component.scss']
})
export class ProgramManagementComponent implements OnInit {
  // Signals for reactive state
  programs = signal<Program[]>([]);
  faculties = signal<any[]>([]);
  isLoading = signal(false);
  
  // Display columns
  displayedColumns: string[] = [
    'code',
    'name',
    'faculty',
    'level',
    'duration',
    'credits',
    'status',
    'actions'
  ];

  // Filters
  searchTerm = '';
  selectedFacultyId: number | null = null;
  selectedLevel = '';
  selectedStatus = '';

  // Pagination
  totalItems = 0;
  pageSize = 10;
  currentPage = 0;

  // Detail view
  detailProgram: Program | null = null;
  isDetailOpen = false;

  constructor(
    private programService: ProgramService,
    private facultyService: FacultyService,
    private dialog: MatDialog,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.loadFaculties();
    this.loadPrograms();
  }

  /**
   * View program details
   */
  viewProgramDetails(program: Program): void {
    this.detailProgram = program;
    this.isDetailOpen = true;
  }

  closeDetail(): void {
    this.isDetailOpen = false;
    this.detailProgram = null;
  }

  /**
   * Load faculties for filter dropdown
   */
  loadFaculties(): void {
    // Backend limit validation max is 100, so we don't pass limit to get default pagination
    // Or use multiple pages if needed. For now, get first 100 faculties which should be enough.
    this.facultyService.getFaculties({ page: 1, limit: 100 }).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.faculties.set(response.data.faculties || []);
        }
      },
      error: (error) => {
        console.error('Failed to load faculties:', error);
        this.toastr.error('Không thể tải danh sách khoa');
      }
    });
  }

  /**
   * Load programs with filters
   */
  loadPrograms(): void {
    this.isLoading.set(true);

    const params: any = {
      page: this.currentPage + 1,
      limit: this.pageSize
    };

    if (this.searchTerm) params.search = this.searchTerm;
    if (this.selectedFacultyId) params.faculty_id = this.selectedFacultyId;
    if (this.selectedLevel) params.level = this.selectedLevel;
    if (this.selectedStatus) params.status = this.selectedStatus;

    this.programService.getPrograms(params).subscribe({
      next: (response) => {
        setTimeout(() => {
          this.isLoading.set(false);
        });

        if (response.success && response.data) {
          const incoming = response.data.programs || [];
          // Sắp xếp thủ công để Âm nhạc nằm dưới Công nghệ thông tin
          this.programs.set(this.sortPrograms(incoming));
          this.totalItems = response.data.pagination?.total || 0;
        }
      },
      error: (error) => {
        setTimeout(() => {
          this.isLoading.set(false);
        });
        console.error('Failed to load programs:', error);
        this.toastr.error('Không thể tải danh sách chương trình đào tạo');
      }
    });
  }

  /**
   * Custom sort: ưu tiên Công nghệ thông tin, sau đó Âm nhạc, rồi các khoa khác
   */
  private sortPrograms(programs: Program[]): Program[] {
    const normalize = (text?: string) => (text || '').toLowerCase();

    const priority = (facultyName: string) => {
      const name = normalize(facultyName);
      if (name.includes('công nghệ thông tin')) return 0; // CNTT trên cùng
      if (name.includes('âm nhạc')) return 1; // Âm nhạc ngay sau CNTT
      return 2; // các khoa còn lại
    };

    return [...programs].sort((a, b) => {
      const nameA = a.faculty?.name || '';
      const nameB = b.faculty?.name || '';

      const orderA = priority(nameA);
      const orderB = priority(nameB);

      if (orderA !== orderB) return orderA - orderB;

      // fallback: sort theo tên khoa rồi mã CT để ổn định
      if (nameA !== nameB) return nameA.localeCompare(nameB, 'vi');
      return (a.code || '').localeCompare(b.code || '', 'vi');
    });
  }

  /**
   * Search programs
   */
  onSearch(): void {
    this.currentPage = 0;
    this.loadPrograms();
  }

  /**
   * Clear all filters
   */
  clearFilters(): void {
    this.searchTerm = '';
    this.selectedFacultyId = null;
    this.selectedLevel = '';
    this.selectedStatus = '';
    this.currentPage = 0;
    this.loadPrograms();
  }

  /**
   * Handle page change
   */
  onPageChange(event: PageEvent): void {
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;
    this.loadPrograms();
  }

  /**
   * Open create program dialog
   */
  openCreateDialog(): void {
    const dialogRef = this.dialog.open(ProgramFormDialogComponent, {
      width: '800px',
      data: { faculties: this.faculties() }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadPrograms();
      }
    });
  }

  /**
   * Open edit program dialog
   */
  openEditDialog(program: Program): void {
    const dialogRef = this.dialog.open(ProgramFormDialogComponent, {
      width: '800px',
      data: {
        program,
        faculties: this.faculties()
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadPrograms();
      }
    });
  }

  /**
   * Toggle program status
   */
  toggleStatus(program: Program): void {
    const newStatus = program.status === 'active' ? 'inactive' : 'active';

    this.programService.toggleStatus(program.id, newStatus).subscribe({
      next: (response) => {
        if (response.success) {
          this.toastr.success('Cập nhật trạng thái thành công');
          this.loadPrograms();
        }
      },
      error: (error) => {
        console.error('Failed to toggle status:', error);
        this.toastr.error('Không thể cập nhật trạng thái');
      }
    });
  }

  /**
   * Delete program
   */
  deleteProgram(program: Program): void {
    if (!confirm(`Bạn có chắc muốn xóa chương trình "${program.name}"?`)) {
      return;
    }

    this.programService.deleteProgram(program.id).subscribe({
      next: (response) => {
        if (response.success) {
          this.toastr.success('Xóa chương trình thành công');
          this.loadPrograms();
        }
      },
      error: (error) => {
        // Extract error message from nested structure
        let errorMessage = 'Không thể xóa chương trình';
        
        if (error.error?.error?.message) {
          errorMessage = error.error.error.message;
        } else if (error.error?.message) {
          errorMessage = error.error.message;
        } else if (error.message) {
          errorMessage = error.message;
        }
        
        // Show user-friendly error message
        this.toastr.error(errorMessage, 'Không thể xóa', {
          timeOut: 6000,
          closeButton: true,
          progressBar: true
        });
      }
    });
  }

  /**
   * Get level label in Vietnamese
   */
  getLevelLabel(level?: string): string {
    const labels: { [key: string]: string } = {
      bachelor: 'Đại học',
      master: 'Thạc sĩ',
      phd: 'Tiến sĩ'
    };
    return level ? labels[level] || level : 'N/A';
  }

  /**
   * Get status color
   */
  getStatusColor(status: string): string {
    return status === 'active' ? 'primary' : 'warn';
  }
}
