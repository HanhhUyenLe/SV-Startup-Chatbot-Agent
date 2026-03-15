import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';
import { ToastrService } from 'ngx-toastr';
import { environment } from '../../../../environments/environment';
import { ReportsService } from '../../../core/services/reports.service';

/**
 * Activity Interface
 */
interface Activity {
  id: number;
  type: 'student' | 'news' | 'chatbot' | 'system';
  icon: string;
  message: string;
  timestamp: Date;
  status: 'success' | 'warning' | 'error' | 'info';
}

/**
 * Admin Dashboard Component
 * Displays statistics and charts about students
 */
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatCardModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatButtonModule,
    MatTooltipModule,
    BaseChartDirective
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard implements OnInit {
  private apiUrl = environment.apiUrl;

  isLoading = false;
  
  // Statistics
  stats = {
    totalStudents: 0,
    activeStudents: 0,
    inactiveStudents: 0,
    graduatedStudents: 0,
    suspendedStudents: 0,
    totalMajors: 0,
    averageGPA: 0,
    totalFaculties: 0,           // NEW: Số khoa/viện
    totalNews: 0,                // NEW: Số tin tức
    totalChatConversations: 0,   // NEW: Số hội thoại chatbot
    pendingTasks: 0              // NEW: Công việc chờ
  };

  // Recent Activities (NEW)
  recentActivities: Activity[] = [];

  // Quick Stats for different modules (NEW)
  moduleStats = {
    news: {
      total: 0,
      published: 0,
      drafts: 0,
      thisWeek: 0
    },
    chatbot: {
      totalConversations: 0,
      totalMessages: 0,
      avgResponseTime: 0,
      satisfactionRate: 0
    },
    students: {
      newThisMonth: 0,
      activeToday: 0
    }
  };

  // Students by Major Chart
  majorChartData: ChartData<'bar'> = {
    labels: [],
    datasets: [{
      data: [],
      label: 'Số sinh viên',
      backgroundColor: '#1976d2',
      borderColor: '#1565c0',
      borderWidth: 1
    }]
  };
  
  majorChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top'
      },
      title: {
        display: true,
        text: 'Sinh viên theo Ngành'
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1
        }
      }
    }
  };
  
  majorChartType: ChartType = 'bar';

  // Status Distribution Chart
  statusChartData: ChartData<'doughnut'> = {
    labels: ['Đang học', 'Tạm nghỉ', 'Đã tốt nghiệp', 'Đình chỉ'],
    datasets: [{
      data: [0, 0, 0, 0],
      backgroundColor: [
        '#4caf50',  // Active - Green
        '#ff9800',  // Inactive - Orange
        '#2196f3',  // Graduated - Blue
        '#f44336'   // Suspended - Red
      ],
      borderWidth: 2,
      borderColor: '#ffffff'
    }]
  };
  
  statusChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'bottom'
      },
      title: {
        display: true,
        text: 'Phân bổ Trạng thái'
      }
    }
  };
  
  statusChartType: ChartType = 'doughnut';

  // Enrollment by Year Chart
  enrollmentChartData: ChartData<'line'> = {
    labels: [],
    datasets: [{
      data: [],
      label: 'Số sinh viên nhập học',
      borderColor: '#1976d2',
      backgroundColor: 'rgba(25, 118, 210, 0.1)',
      fill: true,
      tension: 0.4,
      pointRadius: 5,
      pointHoverRadius: 7
    }]
  };
  
  enrollmentChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top'
      },
      title: {
        display: true,
        text: 'Sinh viên Nhập học theo Năm'
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1
        }
      }
    }
  };
  
  enrollmentChartType: ChartType = 'line';

  // GPA Distribution Chart
  gpaChartData: ChartData<'bar'> = {
    labels: ['0-1.0', '1.0-2.0', '2.0-2.5', '2.5-3.0', '3.0-3.5', '3.5-4.0'],
    datasets: [{
      data: [0, 0, 0, 0, 0, 0],
      label: 'Số sinh viên',
      backgroundColor: [
        '#f44336',  // 0-1.0 - Red
        '#ff9800',  // 1.0-2.0 - Orange
        '#ffc107',  // 2.0-2.5 - Amber
        '#8bc34a',  // 2.5-3.0 - Light Green
        '#4caf50',  // 3.0-3.5 - Green
        '#2196f3'   // 3.5-4.0 - Blue
      ],
      borderWidth: 1
    }]
  };
  
  gpaChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      title: {
        display: true,
        text: 'Phân bổ Điểm GPA'
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1
        }
      }
    }
  };
  
  gpaChartType: ChartType = 'bar';

  constructor(
    private http: HttpClient,
    private toastr: ToastrService,
    private reportsService: ReportsService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  /**
   * Load all dashboard data
   */
  loadDashboardData(): void {
    this.isLoading = true;

    // Use ReportsService to get dashboard data
    this.reportsService.getDashboard().subscribe({
      next: (response) => {
        setTimeout(() => { // ✅ Wrap to prevent NG0100
          this.isLoading = false;
        });
        
        if (response.success && response.data) {
          this.processDashboardData(response.data);
        } else {
          this.toastr.error('Failed to load dashboard data');
        }
      },
      error: (error) => {
        setTimeout(() => { // ✅ Wrap to prevent NG0100
          this.isLoading = false;
        });
        console.error('Dashboard error:', error);
        this.toastr.error('Failed to load dashboard data');
        
        // Load mock data for development
        this.loadMockData();
      }
    });
  }

  /**
   * Process dashboard data from ReportsService
   */
  processDashboardData(data: any): void {
    // Use setTimeout to avoid ExpressionChangedAfterItHasBeenCheckedError
    setTimeout(() => {
      // Update statistics from overview
      if (data.overview) {
        this.stats.totalStudents = data.overview.total_students || 0;
        this.stats.totalFaculties = data.overview.total_faculties || 0;
        this.stats.totalMajors = data.overview.total_courses || 0; // Using total_courses as proxy for majors
        
        // Calculate active students (assuming 80% of total for now)
        this.stats.activeStudents = Math.floor(this.stats.totalStudents * 0.8);
        this.stats.inactiveStudents = this.stats.totalStudents - this.stats.activeStudents;
      }

      // Update enrollment by faculty chart
      if (data.enrollment_by_faculty && data.enrollment_by_faculty.length > 0) {
        this.majorChartData = {
          labels: data.enrollment_by_faculty.map((f: any) => f.faculty_name || 'Unknown'),
          datasets: [{
            data: data.enrollment_by_faculty.map((f: any) => f.student_count || 0),
            label: 'Số sinh viên theo Khoa',
            backgroundColor: '#1976d2',
            borderColor: '#1565c0',
            borderWidth: 1
          }]
        };
      }
    });

    // Also load additional data from old endpoint for backwards compatibility
    this.loadAdditionalStats();
  }

  /**
   * Load additional statistics (for backwards compatibility with existing dashboard)
   */
  loadAdditionalStats(): void {
    const token = localStorage.getItem('token');

    this.http.get<any>(`${this.apiUrl}/admin/dashboard/stats`, {
      headers: { 'Authorization': `Bearer ${token}` }
    }).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.processData(response.data);
        }
      },
      error: (error) => {
        console.error('Additional stats error:', error);
        // Don't show error to user, this is optional data
      }
    });
  }

  /**
   * Process API response data (legacy method - kept for compatibility)
   */
  processData(data: any): void {
    // Use setTimeout to avoid ExpressionChangedAfterItHasBeenCheckedError
    setTimeout(() => {
      // Update statistics with more detailed data
      this.stats = {
        totalStudents: data.total_students || this.stats.totalStudents,
        activeStudents: data.active_students || this.stats.activeStudents,
        inactiveStudents: data.inactive_students || this.stats.inactiveStudents,
        graduatedStudents: data.graduated_students || 0,
        suspendedStudents: data.suspended_students || 0,
        totalMajors: data.total_majors || this.stats.totalMajors,
        averageGPA: data.average_gpa || 0,
        totalFaculties: data.total_faculties || this.stats.totalFaculties,
        totalNews: data.total_news || 0,
        totalChatConversations: data.total_chat_conversations || 0,
        pendingTasks: data.pending_tasks || 0
      };

      // Students by Major (only update if we have data)
      if (data.students_by_major && data.students_by_major.length > 0) {
        this.majorChartData = {
          labels: data.students_by_major.map((m: any) => m.major_name),
          datasets: [{
            data: data.students_by_major.map((m: any) => m.count),
            label: 'Số sinh viên',
            backgroundColor: '#1976d2',
            borderColor: '#1565c0',
            borderWidth: 1
          }]
        };
      }

      // Status Distribution
      if (data.students_by_status) {
        this.statusChartData = {
          labels: ['Đang học', 'Tạm nghỉ', 'Đã tốt nghiệp', 'Đình chỉ'],
          datasets: [{
            data: [
              data.students_by_status.active || 0,
              data.students_by_status.inactive || 0,
              data.students_by_status.graduated || 0,
              data.students_by_status.suspended || 0
            ],
            backgroundColor: ['#4caf50', '#ff9800', '#2196f3', '#f44336'],
            borderWidth: 2,
            borderColor: '#ffffff'
          }]
        };
      }

      // Enrollment by Year
      if (data.students_by_year && data.students_by_year.length > 0) {
        this.enrollmentChartData = {
          labels: data.students_by_year.map((y: any) => y.year.toString()),
          datasets: [{
            data: data.students_by_year.map((y: any) => y.count),
            label: 'Số sinh viên nhập học',
            borderColor: '#1976d2',
            backgroundColor: 'rgba(25, 118, 210, 0.1)',
            fill: true,
            tension: 0.4,
            pointRadius: 5,
            pointHoverRadius: 7
          }]
        };
      }

      // GPA Distribution
      if (data.gpa_distribution) {
        this.gpaChartData = {
          labels: ['0-1.0', '1.0-2.0', '2.0-2.5', '2.5-3.0', '3.0-3.5', '3.5-4.0'],
          datasets: [{
            data: [
              data.gpa_distribution['0-1'] || 0,
              data.gpa_distribution['1-2'] || 0,
              data.gpa_distribution['2-2.5'] || 0,
              data.gpa_distribution['2.5-3'] || 0,
              data.gpa_distribution['3-3.5'] || 0,
              data.gpa_distribution['3.5-4'] || 0
            ],
            label: 'Số sinh viên',
            backgroundColor: ['#f44336', '#ff9800', '#ffc107', '#8bc34a', '#4caf50', '#2196f3'],
            borderWidth: 1
          }]
        };
      }
    });
  }

  /**
   * Load mock data for development/testing
   */
  loadMockData(): void {
    this.stats = {
      totalStudents: 150,
      activeStudents: 120,
      inactiveStudents: 15,
      graduatedStudents: 10,
      suspendedStudents: 5,
      totalMajors: 8,
      averageGPA: 3.2,
      totalFaculties: 7,
      totalNews: 24,
      totalChatConversations: 1250,
      pendingTasks: 12
    };

    // Module stats
    this.moduleStats = {
      news: {
        total: 24,
        published: 18,
        drafts: 6,
        thisWeek: 5
      },
      chatbot: {
        totalConversations: 1250,
        totalMessages: 5800,
        avgResponseTime: 2.3,
        satisfactionRate: 92
      },
      students: {
        newThisMonth: 15,
        activeToday: 85
      }
    };

    // Recent activities
    this.recentActivities = [
      {
        id: 1,
        type: 'student',
        icon: 'person_add',
        message: 'Sinh viên mới đăng ký: Nguyễn Văn A',
        timestamp: new Date(Date.now() - 2 * 60000),
        status: 'success'
      },
      {
        id: 2,
        type: 'news',
        icon: 'article',
        message: 'Tin tức "Tuyển sinh 2026" được xuất bản',
        timestamp: new Date(Date.now() - 15 * 60000),
        status: 'success'
      },
      {
        id: 3,
        type: 'chatbot',
        icon: 'chat',
        message: '45 hội thoại chatbot mới trong 1 giờ qua',
        timestamp: new Date(Date.now() - 60 * 60000),
        status: 'info'
      },
      {
        id: 4,
        type: 'system',
        icon: 'warning',
        message: 'Tài liệu học tập cần phê duyệt: 3 file',
        timestamp: new Date(Date.now() - 90 * 60000),
        status: 'warning'
      },
      {
        id: 5,
        type: 'system',
        icon: 'error',
        message: 'Sao lưu hệ thống thất bại',
        timestamp: new Date(Date.now() - 3 * 60 * 60000),
        status: 'error'
      }
    ];

    this.majorChartData = {
      labels: ['CNTT', 'Kinh tế', 'Kế toán', 'Marketing', 'Quản trị', 'Luật', 'Ngoại ngữ', 'Du lịch'],
      datasets: [{
        data: [35, 28, 22, 18, 15, 12, 10, 10],
        label: 'Số sinh viên',
        backgroundColor: '#1976d2',
        borderColor: '#1565c0',
        borderWidth: 1
      }]
    };

    this.statusChartData = {
      labels: ['Đang học', 'Tạm nghỉ', 'Đã tốt nghiệp', 'Đình chỉ'],
      datasets: [{
        data: [120, 15, 10, 5],
        backgroundColor: ['#4caf50', '#ff9800', '#2196f3', '#f44336'],
        borderWidth: 2,
        borderColor: '#ffffff'
      }]
    };

    this.enrollmentChartData = {
      labels: ['2020', '2021', '2022', '2023', '2024', '2025'],
      datasets: [{
        data: [25, 30, 28, 32, 20, 15],
        label: 'Số sinh viên nhập học',
        borderColor: '#1976d2',
        backgroundColor: 'rgba(25, 118, 210, 0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 5,
        pointHoverRadius: 7
      }]
    };

    this.gpaChartData = {
      labels: ['0-1.0', '1.0-2.0', '2.0-2.5', '2.5-3.0', '3.0-3.5', '3.5-4.0'],
      datasets: [{
        data: [2, 8, 20, 45, 50, 25],
        label: 'Số sinh viên',
        backgroundColor: ['#f44336', '#ff9800', '#ffc107', '#8bc34a', '#4caf50', '#2196f3'],
        borderWidth: 1
      }]
    };
  }

  /**
   * Refresh dashboard data
   */
  refresh(): void {
    this.loadDashboardData();
    this.toastr.info('Đang tải lại dữ liệu...');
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
}
