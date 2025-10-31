import { Component, OnInit, ViewChild, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { SelectionModel } from '@angular/cdk/collections';
import { ToastrService } from 'ngx-toastr';

import { Student } from '@shared/models/student.model';
import { StudentService } from '@core/services/student.service';
import { BatchOperationsDialog } from '../batch-operations-dialog/batch-operations-dialog';

@Component({
  selector: 'app-student-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatSelectModule,
    MatCheckboxModule,
    MatMenuModule,
    MatTooltipModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatDividerModule,
    MatDialogModule
  ],
  templateUrl: './student-list.html',
  styleUrls: ['./student-list.scss']
})
export class StudentList implements OnInit {
  private dialog = inject(MatDialog);
  
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns: string[] = [
    'select',
    'student_code',
    'full_name',
    'email',
    'major',
    'status',
    'enrollment_year',
    'actions'
  ];

  dataSource = new MatTableDataSource<Student>();
  selection = new SelectionModel<Student>(true, []);
  
  isLoading = signal(false);
  searchQuery = signal('');
  selectedStatus = signal<string>('all');
  selectedMajor = signal<number | null>(null);

  statusOptions = [
    { value: 'all', label: 'Tất cả trạng thái' },
    { value: 'active', label: 'Đang học' },
    { value: 'inactive', label: 'Tạm ngừng' },
    { value: 'graduated', label: 'Đã tốt nghiệp' },
    { value: 'suspended', label: 'Đình chỉ' }
  ];

  majorOptions: any[] = []; // TODO: Load from API

  totalStudents = signal(0);
  filteredStudents = signal(0);

  constructor(
    private studentService: StudentService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.loadStudents();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;

    // Custom filter predicate
    this.dataSource.filterPredicate = (data: Student, filter: string): boolean => {
      const searchStr = filter.toLowerCase();
      return (
        data.student_code?.toLowerCase().includes(searchStr) ||
        data.user?.full_name?.toLowerCase().includes(searchStr) ||
        data.user?.email?.toLowerCase().includes(searchStr) ||
        data.phone?.toLowerCase().includes(searchStr) ||
        false
      );
    };
  }

  loadStudents(): void {
    this.isLoading.set(true);

    this.studentService.getStudents().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.dataSource.data = response.data;
          this.totalStudents.set(response.data.length);
          this.filteredStudents.set(response.data.length);
          this.applyFilters();
        }
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Failed to load students:', error);
        this.toastr.error('Không thể tải danh sách sinh viên', 'Lỗi');
        this.isLoading.set(false);
      }
    });
  }

  applySearchFilter(): void {
    this.dataSource.filter = this.searchQuery().trim().toLowerCase();
    this.updateFilteredCount();
  }

  applyFilters(): void {
    let filteredData = this.dataSource.data;

    // Filter by status
    if (this.selectedStatus() !== 'all') {
      filteredData = filteredData.filter(
        student => student.status === this.selectedStatus()
      );
    }

    // Filter by major
    if (this.selectedMajor()) {
      filteredData = filteredData.filter(
        student => student.major_id === this.selectedMajor()
      );
    }

    this.dataSource.data = filteredData;
    this.applySearchFilter();
  }

  updateFilteredCount(): void {
    this.filteredStudents.set(this.dataSource.filteredData.length);
  }

  clearFilters(): void {
    this.searchQuery.set('');
    this.selectedStatus.set('all');
    this.selectedMajor.set(null);
    this.loadStudents();
  }

  // Selection methods
  isAllSelected(): boolean {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.data.length;
    return numSelected === numRows;
  }

  toggleAllRows(): void {
    if (this.isAllSelected()) {
      this.selection.clear();
      return;
    }
    this.selection.select(...this.dataSource.data);
  }

  checkboxLabel(row?: Student): string {
    if (!row) {
      return `${this.isAllSelected() ? 'deselect' : 'select'} all`;
    }
    return `${this.selection.isSelected(row) ? 'deselect' : 'select'} row ${row.id}`;
  }

  // Batch operations
  openBatchUpdateDialog(): void {
    const selected = this.selection.selected;
    if (selected.length === 0) {
      this.toastr.warning('Vui lòng chọn ít nhất một sinh viên', 'Thông báo');
      return;
    }

    const dialogRef = this.dialog.open(BatchOperationsDialog, {
      width: '650px',
      maxWidth: '90vw',
      data: {
        students: selected,
        operation: 'update'
      },
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result?.success) {
        this.selection.clear();
        this.loadStudents();
      }
    });
  }

  batchDelete(): void {
    const selected = this.selection.selected;
    if (selected.length === 0) {
      this.toastr.warning('Vui lòng chọn ít nhất một sinh viên', 'Thông báo');
      return;
    }

    const dialogRef = this.dialog.open(BatchOperationsDialog, {
      width: '650px',
      maxWidth: '90vw',
      data: {
        students: selected,
        operation: 'delete'
      },
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result?.success) {
        this.selection.clear();
        this.loadStudents();
      }
    });
  }

  // Single student operations
  deleteStudent(student: Student): void {
    const studentName = student.user?.full_name || student.student_code;
    if (!confirm(`Bạn có chắc muốn xóa sinh viên ${studentName}?`)) {
      return;
    }

    this.studentService.deleteStudent(student.id).subscribe({
      next: (response) => {
        if (response.success) {
          this.toastr.success('Đã xóa sinh viên', 'Thành công');
          this.loadStudents();
        }
      },
      error: (error) => {
        console.error('Delete student failed:', error);
        this.toastr.error('Không thể xóa sinh viên', 'Lỗi');
      }
    });
  }

  getStatusColor(status: string): string {
    const colors: { [key: string]: string } = {
      active: 'primary',
      inactive: 'warn',
      graduated: 'accent',
      suspended: 'warn'
    };
    return colors[status] || 'basic';
  }

  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      active: 'Đang học',
      inactive: 'Tạm ngừng',
      graduated: 'Đã tốt nghiệp',
      suspended: 'Đình chỉ'
    };
    return labels[status] || status;
  }
}

