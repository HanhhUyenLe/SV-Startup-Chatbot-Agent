import { Component, OnInit, signal, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTabsModule } from '@angular/material/tabs';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatBadgeModule } from '@angular/material/badge';
import { environment } from '@env/environment';

interface Student {
  student_id: number;
  student_code: string;
  full_name: string;
  email: string;
  phone: string;
  attendance_summary: {
    total_sessions: number;
    present: number;
    absent: number;
    late: number;
    excused: number;
    attendance_rate: string;
  };
}

interface ClassInfo {
  id: number;
  semester: string;
  academic_year: string;
  max_students: number;
}

@Component({
  selector: 'app-class-students',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatProgressSpinnerModule,
    MatTabsModule,
    MatChipsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSortModule,
    MatPaginatorModule,
    MatTooltipModule,
    MatBadgeModule
  ],
  templateUrl: './class-students.component.html',
  styleUrl: './class-students.component.scss'
})
export class ClassStudentsComponent implements OnInit {
  private http = inject(HttpClient);
  private route = inject(ActivatedRoute);

  loading = signal(true);
  classInfo = signal<ClassInfo | null>(null);
  students = signal<Student[]>([]);
  courseName = signal<string>('');
  
  // Filters
  searchQuery = '';
  attendanceFilter = 'all';
  sortField = 'student_code';
  sortDirection: 'asc' | 'desc' = 'asc';
  
  // Pagination
  pageIndex = 0;
  pageSize = 25;
  
  displayedColumns = [
    'stt',
    'student_code',
    'full_name',
    'email',
    'phone'
  ];

  // Computed filtered students
  filteredStudents = computed(() => {
    let filtered = this.students();
    
    // Search filter
    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(s =>
        s.student_code.toLowerCase().includes(query) ||
        s.full_name.toLowerCase().includes(query) ||
        s.email.toLowerCase().includes(query)
      );
    }
    
    // Attendance filter
    if (this.attendanceFilter !== 'all') {
      filtered = filtered.filter(s => {
        const rate = parseFloat(s.attendance_summary.attendance_rate);
        switch (this.attendanceFilter) {
          case 'excellent': return rate >= 90;
          case 'good': return rate >= 80 && rate < 90;
          case 'average': return rate >= 70 && rate < 80;
          case 'warning': return rate >= 60 && rate < 70;
          case 'poor': return rate < 60;
          default: return true;
        }
      });
    }
    
    return filtered;
  });
  
  // Computed paginated students
  paginatedStudents = computed(() => {
    const start = this.pageIndex * this.pageSize;
    const end = start + this.pageSize;
    return this.filteredStudents().slice(start, end);
  });

  ngOnInit() {
    this.route.params.subscribe(params => {
      const classId = params['id'];
      if (classId) {
        this.loadStudents(classId);
      }
    });
  }

  /**
   * Unexcused absences = total absent - excused (never negative)
   */
  getUnexcused(summary: Student['attendance_summary']): number {
    const absent = summary?.absent ?? 0;
    const excused = summary?.excused ?? 0;
    return Math.max(absent - excused, 0);
  }

  private loadStudents(classId: number) {
    this.loading.set(true);
    this.http.get<any>(`${environment.apiUrl}/instructor/classes/${classId}/students`).subscribe({
      next: (response) => {
        if (response.success) {
          this.classInfo.set(response.data.class_info);
          this.courseName.set(response.data.course?.name || 'N/A');
          this.students.set(response.data.students);
          this.applySort();
        }
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Error loading students:', error);
        this.loading.set(false);
      }
    });
  }

  applyFilters() {
    this.pageIndex = 0; // Reset to first page when filtering
  }
  
  applySort() {
    const sorted = [...this.students()].sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (this.sortField) {
        case 'student_code':
          aValue = a.student_code;
          bValue = b.student_code;
          break;
        case 'full_name':
          aValue = a.full_name;
          bValue = b.full_name;
          break;
        case 'attendance_rate':
          aValue = parseFloat(a.attendance_summary.attendance_rate);
          bValue = parseFloat(b.attendance_summary.attendance_rate);
          break;
        case 'absent':
          aValue = a.attendance_summary.absent;
          bValue = b.attendance_summary.absent;
          break;
        default:
          return 0;
      }
      
      if (typeof aValue === 'string') {
        return this.sortDirection === 'asc'
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      } else {
        return this.sortDirection === 'asc'
          ? aValue - bValue
          : bValue - aValue;
      }
    });
    
    this.students.set(sorted);
  }
  
  clearFilters() {
    this.searchQuery = '';
    this.attendanceFilter = 'all';
    this.sortField = 'student_code';
    this.sortDirection = 'asc';
    this.pageIndex = 0;
    this.applySort();
  }
  
  onPageChange(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
  }
  
  getAttendanceClass(rate: string): string {
    const rateNum = parseFloat(rate);
    if (rateNum >= 90) return 'excellent';
    if (rateNum >= 80) return 'good';
    if (rateNum >= 70) return 'average';
    if (rateNum >= 60) return 'warning';
    return 'poor';
  }
  
  getAttendanceIcon(rate: string): string {
    const rateNum = parseFloat(rate);
    if (rateNum >= 90) return 'sentiment_very_satisfied';
    if (rateNum >= 80) return 'sentiment_satisfied';
    if (rateNum >= 70) return 'sentiment_neutral';
    if (rateNum >= 60) return 'sentiment_dissatisfied';
    return 'sentiment_very_dissatisfied';
  }
  
  getAttendanceTooltip(student: Student): string {
    const s = student.attendance_summary;
    return `Tổng: ${s.total_sessions} buổi\nCó mặt: ${s.present}\nVắng: ${s.absent}\nMuộn: ${s.late}\nCó phép: ${s.excused}`;
  }
  
  getAverageAttendance(): string {
    if (this.students().length === 0) return '0.0';
    const avg = this.students().reduce((sum, s) => 
      sum + parseFloat(s.attendance_summary.attendance_rate), 0
    ) / this.students().length;
    return avg.toFixed(1);
  }
  
  getLowAttendanceCount(): number {
    return this.students().filter(s => 
      parseFloat(s.attendance_summary.attendance_rate) < 70
    ).length;
  }
  
  exportStudents() {
    console.log('Exporting students...');
    // TODO: Implement export functionality
  }
}
