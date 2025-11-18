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
    MatProgressSpinnerModule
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
          this.programs.set(response.data.programs || []);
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
        console.error('Failed to delete program:', error);
        this.toastr.error(
          error.error?.message || 'Không thể xóa chương trình'
        );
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
