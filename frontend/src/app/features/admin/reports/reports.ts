import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';
import { ToastrService } from 'ngx-toastr';
import { 
  ReportsService, 
  StudentPerformance, 
  CoursePerformance,
  InstructorWorkload,
  AttendanceSummary,
  EnrollmentTrends,
  FacultyStatistics,
  GradeDistribution,
  SystemOverview 
} from '../../../core/services/reports.service';

/**
 * Reports Component
 * Displays comprehensive reports with tabs for each report type
 */
@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTabsModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatProgressBarModule,
    BaseChartDirective
  ],
  templateUrl: './reports.html',
  styleUrl: './reports.scss'
})
export class ReportsComponent implements OnInit {
  // Loading states
  loadingStates = {
    studentPerformance: false,
    coursePerformance: false,
    instructorWorkload: false,
    attendanceSummary: false,
    enrollmentTrends: false,
    facultyStatistics: false,
    gradeDistribution: false,
    systemOverview: false
  };

  // Report data
  studentPerformanceData: StudentPerformance[] = [];
  coursePerformanceData: CoursePerformance[] = [];
  instructorWorkloadData: InstructorWorkload[] = [];
  attendanceSummaryData: AttendanceSummary | null = null;
  enrollmentTrendsData: EnrollmentTrends | null = null;
  facultyStatisticsData: FacultyStatistics | null = null;
  gradeDistributionData: GradeDistribution | null = null;
  systemOverviewData: SystemOverview | null = null;

  // Table columns
  studentPerformanceColumns: string[] = ['student_code', 'full_name', 'major', 'attendance_rate', 'status'];
  coursePerformanceColumns: string[] = ['course_code', 'course_name', 'total_sections', 'total_enrolled', 'attendance_rate'];
  instructorWorkloadColumns: string[] = ['employee_id', 'full_name', 'department', 'total_courses', 'total_students'];

  // Filter parameters
  studentPerformanceFilters = {
    student_id: null as number | null,
    major_id: null as number | null,
    semester: '',
    status: ''
  };

  coursePerformanceFilters = {
    course_id: null as number | null,
    semester: '',
    faculty_id: null as number | null
  };

  instructorWorkloadFilters = {
    instructor_id: null as number | null,
    semester: '',
    department: ''
  };

  attendanceFilters = {
    date_from: null as Date | null,
    date_to: null as Date | null,
    semester: '',
    course_id: null as number | null,
    faculty_id: null as number | null
  };

  enrollmentFilters = {
    year_from: null as number | null,
    year_to: null as number | null,
    major_id: null as number | null,
    faculty_id: null as number | null
  };

  facultyFilters = {
    faculty_id: null as number | null
  };

  gradeFilters = {
    course_id: null as number | null,
    semester: '',
    major_id: null as number | null
  };

  systemFilters = {
    semester: ''
  };

  // Charts
  enrollmentChart: ChartData<'line'> = {
    labels: [],
    datasets: []
  };

  enrollmentChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true, position: 'top' },
      title: { display: true, text: 'Xu hướng Nhập học theo Năm' }
    }
  };

  enrollmentChartType: ChartType = 'line';

  attendanceChart: ChartData<'line'> = {
    labels: [],
    datasets: []
  };

  attendanceChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true, position: 'top' },
      title: { display: true, text: 'Xu hướng Điểm danh' }
    }
  };

  attendanceChartType: ChartType = 'line';

  gradeChart: ChartData<'pie'> = {
    labels: [],
    datasets: []
  };

  gradeChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true, position: 'right' },
      title: { display: true, text: 'Phân bổ Điểm' }
    }
  };

  gradeChartType: ChartType = 'pie';

  facultyChart: ChartData<'bar'> = {
    labels: [],
    datasets: []
  };

  facultyChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      title: { display: true, text: 'Thống kê theo Khoa' }
    },
    scales: {
      y: { beginAtZero: true }
    }
  };

  facultyChartType: ChartType = 'bar';

  constructor(
    private reportsService: ReportsService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    // Load system overview by default
    this.loadSystemOverview();
  }

  /**
   * Load Student Performance Report
   */
  loadStudentPerformance(): void {
    this.loadingStates.studentPerformance = true;
    
    const params = {
      ...(this.studentPerformanceFilters.student_id && { student_id: this.studentPerformanceFilters.student_id }),
      ...(this.studentPerformanceFilters.major_id && { major_id: this.studentPerformanceFilters.major_id }),
      ...(this.studentPerformanceFilters.semester && { semester: this.studentPerformanceFilters.semester }),
      ...(this.studentPerformanceFilters.status && { status: this.studentPerformanceFilters.status })
    };

    this.reportsService.getStudentPerformance(params).subscribe({
      next: (response) => {
        this.loadingStates.studentPerformance = false;
        if (response.success && response.data) {
          this.studentPerformanceData = response.data.students || [];
          this.toastr.success(`Loaded ${this.studentPerformanceData.length} student records`);
        }
      },
      error: (error) => {
        this.loadingStates.studentPerformance = false;
        console.error('Student performance error:', error);
        this.toastr.error('Failed to load student performance data');
      }
    });
  }

  /**
   * Load Course Performance Report
   */
  loadCoursePerformance(): void {
    this.loadingStates.coursePerformance = true;
    
    const params = {
      ...(this.coursePerformanceFilters.course_id && { course_id: this.coursePerformanceFilters.course_id }),
      ...(this.coursePerformanceFilters.semester && { semester: this.coursePerformanceFilters.semester }),
      ...(this.coursePerformanceFilters.faculty_id && { faculty_id: this.coursePerformanceFilters.faculty_id })
    };

    this.reportsService.getCoursePerformance(params).subscribe({
      next: (response) => {
        this.loadingStates.coursePerformance = false;
        if (response.success && response.data) {
          this.coursePerformanceData = response.data.courses || [];
          this.toastr.success(`Loaded ${this.coursePerformanceData.length} course records`);
        }
      },
      error: (error) => {
        this.loadingStates.coursePerformance = false;
        console.error('Course performance error:', error);
        this.toastr.error('Failed to load course performance data');
      }
    });
  }

  /**
   * Load Instructor Workload Report
   */
  loadInstructorWorkload(): void {
    this.loadingStates.instructorWorkload = true;
    
    const params = {
      ...(this.instructorWorkloadFilters.instructor_id && { instructor_id: this.instructorWorkloadFilters.instructor_id }),
      ...(this.instructorWorkloadFilters.semester && { semester: this.instructorWorkloadFilters.semester }),
      ...(this.instructorWorkloadFilters.department && { department: this.instructorWorkloadFilters.department })
    };

    this.reportsService.getInstructorWorkload(params).subscribe({
      next: (response) => {
        this.loadingStates.instructorWorkload = false;
        if (response.success && response.data) {
          this.instructorWorkloadData = response.data.instructors || [];
          this.toastr.success(`Loaded ${this.instructorWorkloadData.length} instructor records`);
        }
      },
      error: (error) => {
        this.loadingStates.instructorWorkload = false;
        console.error('Instructor workload error:', error);
        this.toastr.error('Failed to load instructor workload data');
      }
    });
  }

  /**
   * Load Attendance Summary Report
   */
  loadAttendanceSummary(): void {
    this.loadingStates.attendanceSummary = true;
    
    const params = {
      ...(this.attendanceFilters.date_from && { date_from: this.formatDate(this.attendanceFilters.date_from) }),
      ...(this.attendanceFilters.date_to && { date_to: this.formatDate(this.attendanceFilters.date_to) }),
      ...(this.attendanceFilters.semester && { semester: this.attendanceFilters.semester }),
      ...(this.attendanceFilters.course_id && { course_id: this.attendanceFilters.course_id }),
      ...(this.attendanceFilters.faculty_id && { faculty_id: this.attendanceFilters.faculty_id })
    };

    this.reportsService.getAttendanceSummary(params).subscribe({
      next: (response) => {
        this.loadingStates.attendanceSummary = false;
        if (response.success && response.data) {
          this.attendanceSummaryData = response.data;
          this.updateAttendanceChart(response.data);
          this.toastr.success('Attendance summary loaded');
        }
      },
      error: (error) => {
        this.loadingStates.attendanceSummary = false;
        console.error('Attendance summary error:', error);
        this.toastr.error('Failed to load attendance summary');
      }
    });
  }

  /**
   * Load Enrollment Trends Report
   */
  loadEnrollmentTrends(): void {
    this.loadingStates.enrollmentTrends = true;
    
    const params = {
      ...(this.enrollmentFilters.year_from && { year_from: this.enrollmentFilters.year_from }),
      ...(this.enrollmentFilters.year_to && { year_to: this.enrollmentFilters.year_to }),
      ...(this.enrollmentFilters.major_id && { major_id: this.enrollmentFilters.major_id }),
      ...(this.enrollmentFilters.faculty_id && { faculty_id: this.enrollmentFilters.faculty_id })
    };

    this.reportsService.getEnrollmentTrends(params).subscribe({
      next: (response) => {
        this.loadingStates.enrollmentTrends = false;
        if (response.success && response.data) {
          this.enrollmentTrendsData = response.data;
          this.updateEnrollmentChart(response.data);
          this.toastr.success('Enrollment trends loaded');
        }
      },
      error: (error) => {
        this.loadingStates.enrollmentTrends = false;
        console.error('Enrollment trends error:', error);
        this.toastr.error('Failed to load enrollment trends');
      }
    });
  }

  /**
   * Load Faculty Statistics Report
   */
  loadFacultyStatistics(): void {
    this.loadingStates.facultyStatistics = true;
    
    const params = {
      ...(this.facultyFilters.faculty_id && { faculty_id: this.facultyFilters.faculty_id })
    };

    this.reportsService.getFacultyStatistics(params).subscribe({
      next: (response) => {
        this.loadingStates.facultyStatistics = false;
        if (response.success && response.data) {
          this.facultyStatisticsData = response.data;
          this.updateFacultyChart(response.data);
          this.toastr.success('Faculty statistics loaded');
        }
      },
      error: (error) => {
        this.loadingStates.facultyStatistics = false;
        console.error('Faculty statistics error:', error);
        this.toastr.error('Failed to load faculty statistics');
      }
    });
  }

  /**
   * Load Grade Distribution Report
   */
  loadGradeDistribution(): void {
    this.loadingStates.gradeDistribution = true;
    
    const params = {
      ...(this.gradeFilters.course_id && { course_id: this.gradeFilters.course_id }),
      ...(this.gradeFilters.semester && { semester: this.gradeFilters.semester }),
      ...(this.gradeFilters.major_id && { major_id: this.gradeFilters.major_id })
    };

    this.reportsService.getGradeDistribution(params).subscribe({
      next: (response) => {
        this.loadingStates.gradeDistribution = false;
        if (response.success && response.data) {
          this.gradeDistributionData = response.data;
          this.updateGradeChart(response.data);
          this.toastr.success('Grade distribution loaded');
        }
      },
      error: (error) => {
        this.loadingStates.gradeDistribution = false;
        console.error('Grade distribution error:', error);
        this.toastr.error('Failed to load grade distribution');
      }
    });
  }

  /**
   * Load System Overview Report
   */
  loadSystemOverview(): void {
    this.loadingStates.systemOverview = true;
    
    const params = {
      ...(this.systemFilters.semester && { semester: this.systemFilters.semester })
    };

    this.reportsService.getSystemOverview(params).subscribe({
      next: (response) => {
        this.loadingStates.systemOverview = false;
        if (response.success && response.data) {
          this.systemOverviewData = response.data;
          this.toastr.success('System overview loaded');
        }
      },
      error: (error) => {
        this.loadingStates.systemOverview = false;
        console.error('System overview error:', error);
        this.toastr.error('Failed to load system overview');
      }
    });
  }

  /**
   * Update Enrollment Chart
   */
  updateEnrollmentChart(data: EnrollmentTrends): void {
    if (!data.trends || data.trends.length === 0) return;

    this.enrollmentChart = {
      labels: data.trends.map(t => t.year.toString()),
      datasets: [
        {
          data: data.trends.map(t => t.total),
          label: 'Tổng số',
          borderColor: '#1976d2',
          backgroundColor: 'rgba(25, 118, 210, 0.1)',
          fill: true,
          tension: 0.4
        },
        {
          data: data.trends.map(t => t.active),
          label: 'Đang học',
          borderColor: '#4caf50',
          backgroundColor: 'rgba(76, 175, 80, 0.1)',
          fill: true,
          tension: 0.4
        }
      ]
    };
  }

  /**
   * Update Attendance Chart
   */
  updateAttendanceChart(data: AttendanceSummary): void {
    if (!data.trend_by_date || data.trend_by_date.length === 0) return;

    this.attendanceChart = {
      labels: data.trend_by_date.map(t => t.date),
      datasets: [
        {
          data: data.trend_by_date.map(t => t.attendance_rate || 0),
          label: 'Tỷ lệ điểm danh (%)',
          borderColor: '#1976d2',
          backgroundColor: 'rgba(25, 118, 210, 0.1)',
          fill: true,
          tension: 0.4
        }
      ]
    };
  }

  /**
   * Update Faculty Chart
   */
  updateFacultyChart(data: FacultyStatistics): void {
    if (!data.faculties || data.faculties.length === 0) return;

    this.facultyChart = {
      labels: data.faculties.map(f => f.faculty_name),
      datasets: [{
        data: data.faculties.map(f => f.statistics.total_students),
        label: 'Số sinh viên',
        backgroundColor: '#1976d2'
      }]
    };
  }

  /**
   * Update Grade Chart
   */
  updateGradeChart(data: GradeDistribution): void {
    if (!data.distribution || data.distribution.length === 0) return;

    this.gradeChart = {
      labels: data.distribution.map(d => d.label),
      datasets: [{
        data: data.distribution.map(d => d.count),
        backgroundColor: [
          '#f44336', '#ff9800', '#ffc107', 
          '#8bc34a', '#4caf50', '#2196f3'
        ]
      }]
    };
  }

  /**
   * Format date for API
   */
  formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  /**
   * Clear filters for a specific report
   */
  clearFilters(reportType: string): void {
    switch (reportType) {
      case 'student':
        this.studentPerformanceFilters = { student_id: null, major_id: null, semester: '', status: '' };
        break;
      case 'course':
        this.coursePerformanceFilters = { course_id: null, semester: '', faculty_id: null };
        break;
      case 'instructor':
        this.instructorWorkloadFilters = { instructor_id: null, semester: '', department: '' };
        break;
      case 'attendance':
        this.attendanceFilters = { date_from: null, date_to: null, semester: '', course_id: null, faculty_id: null };
        break;
      case 'enrollment':
        this.enrollmentFilters = { year_from: null, year_to: null, major_id: null, faculty_id: null };
        break;
      case 'faculty':
        this.facultyFilters = { faculty_id: null };
        break;
      case 'grade':
        this.gradeFilters = { course_id: null, semester: '', major_id: null };
        break;
      case 'system':
        this.systemFilters = { semester: '' };
        break;
    }
  }
}
