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
    averageGPA: 0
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
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  /**
   * Load all dashboard data
   */
  loadDashboardData(): void {
    this.isLoading = true;
    const token = localStorage.getItem('token');

    this.http.get<any>(`${this.apiUrl}/admin/dashboard/stats`, {
      headers: { 'Authorization': `Bearer ${token}` }
    }).subscribe({
      next: (response) => {
        this.isLoading = false;
        
        if (response.success && response.data) {
          this.processData(response.data);
        } else {
          this.toastr.error('Failed to load dashboard data');
        }
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Dashboard error:', error);
        this.toastr.error('Failed to load dashboard data');
        
        // Load mock data for development
        this.loadMockData();
      }
    });
  }

  /**
   * Process API response data
   */
  processData(data: any): void {
    // Statistics
    this.stats = {
      totalStudents: data.total_students || 0,
      activeStudents: data.active_students || 0,
      inactiveStudents: data.inactive_students || 0,
      graduatedStudents: data.graduated_students || 0,
      suspendedStudents: data.suspended_students || 0,
      totalMajors: data.total_majors || 0,
      averageGPA: data.average_gpa || 0
    };

    // Students by Major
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
      averageGPA: 3.2
    };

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
}
