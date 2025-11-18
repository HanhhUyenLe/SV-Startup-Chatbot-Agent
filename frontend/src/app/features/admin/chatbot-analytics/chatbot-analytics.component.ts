import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';

/**
 * Interface cho thống kê tổng quan chatbot
 */
interface ChatbotMetrics {
  totalConversations: number;
  totalMessages: number;
  activeUsers: number;
  avgResponseTime: number;
  satisfactionRate: number;
  resolutionRate: number;
}

/**
 * Interface cho câu hỏi phổ biến
 */
interface TopQuestion {
  question: string;
  count: number;
  category: string;
  avgConfidence: number;
}

/**
 * Interface cho câu hỏi chưa trả lời được
 */
interface UnansweredQuestion {
  id: number;
  question: string;
  timestamp: Date;
  userId?: string;
  sessionId: string;
  attempts: number;
}

/**
 * Interface cho dữ liệu theo giờ
 */
interface HourlyData {
  hour: string;
  conversations: number;
  messages: number;
}

/**
 * Interface cho dữ liệu xu hướng theo ngày
 */
interface TrendData {
  date: string;
  conversations: number;
  satisfaction: number;
}

@Component({
  selector: 'app-chatbot-analytics',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatTableModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatChipsModule,
    MatTooltipModule,
    MatProgressBarModule,
    BaseChartDirective
  ],
  templateUrl: './chatbot-analytics.component.html',
  styleUrls: ['./chatbot-analytics.component.scss']
})
export class ChatbotAnalyticsComponent implements OnInit {
  // Signals for reactive state
  metrics = signal<ChatbotMetrics>({
    totalConversations: 0,
    totalMessages: 0,
    activeUsers: 0,
    avgResponseTime: 0,
    satisfactionRate: 0,
    resolutionRate: 0
  });

  topQuestions = signal<TopQuestion[]>([]);
  unansweredQuestions = signal<UnansweredQuestion[]>([]);
  hourlyData = signal<HourlyData[]>([]);
  trendData = signal<TrendData[]>([]);

  isLoading = signal(false);
  selectedTimeRange = signal('7days');

  // Table configuration
  displayedColumns: string[] = ['question', 'timestamp', 'attempts', 'actions'];
  pageSize = 10;
  pageIndex = 0;
  totalItems = signal(0);

  // Charts configuration
  // Top Questions Bar Chart
  topQuestionsChartData = signal<ChartData<'bar'>>({
    labels: [],
    datasets: [
      {
        data: [],
        label: 'Số lần hỏi',
        backgroundColor: 'rgba(102, 126, 234, 0.8)',
        borderColor: 'rgba(102, 126, 234, 1)',
        borderWidth: 1
      }
    ]
  });

  topQuestionsChartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y',
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        callbacks: {
          label: (context) => `${context.parsed.x} lần hỏi`
        }
      }
    },
    scales: {
      x: {
        beginAtZero: true,
        ticks: {
          stepSize: 1
        }
      }
    }
  };

  topQuestionsChartType: 'bar' = 'bar';

  // Peak Hours Line Chart
  peakHoursChartData = signal<ChartData<'line'>>({
    labels: [],
    datasets: [
      {
        data: [],
        label: 'Hội thoại',
        borderColor: 'rgba(74, 144, 226, 1)',
        backgroundColor: 'rgba(74, 144, 226, 0.1)',
        fill: true,
        tension: 0.4
      },
      {
        data: [],
        label: 'Tin nhắn',
        borderColor: 'rgba(39, 174, 96, 1)',
        backgroundColor: 'rgba(39, 174, 96, 0.1)',
        fill: true,
        tension: 0.4
      }
    ]
  });

  peakHoursChartOptions: ChartConfiguration<'line'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top'
      }
    },
    scales: {
      y: {
        beginAtZero: true
      }
    }
  };

  peakHoursChartType: 'line' = 'line';

  // Trend Line Chart
  trendChartData = signal<ChartData<'line'>>({
    labels: [],
    datasets: [
      {
        data: [],
        label: 'Số hội thoại',
        borderColor: 'rgba(102, 126, 234, 1)',
        backgroundColor: 'rgba(102, 126, 234, 0.1)',
        yAxisID: 'y',
        fill: true,
        tension: 0.4
      },
      {
        data: [],
        label: 'Độ hài lòng (%)',
        borderColor: 'rgba(243, 156, 18, 1)',
        backgroundColor: 'rgba(243, 156, 18, 0.1)',
        yAxisID: 'y1',
        fill: true,
        tension: 0.4
      }
    ]
  });

  trendChartOptions: ChartConfiguration<'line'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false
    },
    plugins: {
      legend: {
        display: true,
        position: 'top'
      }
    },
    scales: {
      y: {
        type: 'linear',
        display: true,
        position: 'left',
        beginAtZero: true,
        title: {
          display: true,
          text: 'Số hội thoại'
        }
      },
      y1: {
        type: 'linear',
        display: true,
        position: 'right',
        beginAtZero: true,
        max: 100,
        title: {
          display: true,
          text: 'Độ hài lòng (%)'
        },
        grid: {
          drawOnChartArea: false
        }
      }
    }
  };

  trendChartType: 'line' = 'line';

  // Satisfaction Doughnut Chart
  satisfactionChartData = signal<ChartData<'doughnut'>>({
    labels: ['Hài lòng', 'Trung bình', 'Không hài lòng'],
    datasets: [
      {
        data: [0, 0, 0],
        backgroundColor: [
          'rgba(39, 174, 96, 0.8)',
          'rgba(243, 156, 18, 0.8)',
          'rgba(231, 76, 60, 0.8)'
        ],
        borderColor: [
          'rgba(39, 174, 96, 1)',
          'rgba(243, 156, 18, 1)',
          'rgba(231, 76, 60, 1)'
        ],
        borderWidth: 1
      }
    ]
  });

  satisfactionChartOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'bottom'
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const label = context.label || '';
            const value = context.parsed || 0;
            const total = (context.dataset.data as number[]).reduce((a, b) => a + b, 0);
            const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : '0';
            return `${label}: ${value} (${percentage}%)`;
          }
        }
      }
    }
  };

  satisfactionChartType: 'doughnut' = 'doughnut';

  ngOnInit(): void {
    this.loadAnalytics();
  }

  /**
   * Load analytics data
   */
  loadAnalytics(): void {
    this.isLoading.set(true);

    // Simulate API call
    setTimeout(() => {
      this.loadMetrics();
      this.loadTopQuestions();
      this.loadUnansweredQuestions();
      this.loadHourlyData();
      this.loadTrendData();
      this.loadSatisfactionData();
      this.isLoading.set(false);
    }, 800);
  }

  /**
   * Load metrics
   */
  private loadMetrics(): void {
    this.metrics.set({
      totalConversations: 1250,
      totalMessages: 5800,
      activeUsers: 342,
      avgResponseTime: 2.3,
      satisfactionRate: 92,
      resolutionRate: 85
    });
  }

  /**
   * Load top questions
   */
  private loadTopQuestions(): void {
    const questions: TopQuestion[] = [
      { question: 'Học phí năm 2025 là bao nhiêu?', count: 245, category: 'Học phí', avgConfidence: 0.95 },
      { question: 'Cách đăng ký môn học như thế nào?', count: 198, category: 'Đăng ký học', avgConfidence: 0.92 },
      { question: 'Lịch thi học kỳ 2 khi nào?', count: 176, category: 'Lịch học', avgConfidence: 0.89 },
      { question: 'Điều kiện xét học bổng?', count: 154, category: 'Học bổng', avgConfidence: 0.91 },
      { question: 'Thủ tục chuyển ngành ra sao?', count: 132, category: 'Thủ tục', avgConfidence: 0.88 },
      { question: 'Địa chỉ phòng đào tạo ở đâu?', count: 118, category: 'Thông tin', avgConfidence: 0.96 },
      { question: 'Cách xin giấy xác nhận sinh viên?', count: 105, category: 'Thủ tục', avgConfidence: 0.94 },
      { question: 'Thời gian làm việc của thư viện?', count: 89, category: 'Thông tin', avgConfidence: 0.97 },
      { question: 'Quy định về bảo lưu kết quả?', count: 76, category: 'Quy định', avgConfidence: 0.85 },
      { question: 'Liên hệ phòng tài chính như thế nào?', count: 63, category: 'Thông tin', avgConfidence: 0.93 }
    ];

    this.topQuestions.set(questions);

    // Update chart
    const top5 = questions.slice(0, 5);
    this.topQuestionsChartData.set({
      labels: top5.map(q => this.truncateQuestion(q.question)),
      datasets: [
        {
          data: top5.map(q => q.count),
          label: 'Số lần hỏi',
          backgroundColor: 'rgba(102, 126, 234, 0.8)',
          borderColor: 'rgba(102, 126, 234, 1)',
          borderWidth: 1
        }
      ]
    });
  }

  /**
   * Load unanswered questions
   */
  private loadUnansweredQuestions(): void {
    const questions: UnansweredQuestion[] = [
      {
        id: 1,
        question: 'Tôi có thể đăng ký thực tập doanh nghiệp ở đâu?',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
        userId: 'SV001',
        sessionId: 'sess-001',
        attempts: 3
      },
      {
        id: 2,
        question: 'Làm sao để xin hoãn thi vì lý do sức khỏe?',
        timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
        userId: 'SV002',
        sessionId: 'sess-002',
        attempts: 2
      },
      {
        id: 3,
        question: 'Có chương trình trao đổi sinh viên quốc tế không?',
        timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000),
        sessionId: 'sess-003',
        attempts: 1
      },
      {
        id: 4,
        question: 'Quy trình xin nghỉ học dài hạn?',
        timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000),
        userId: 'SV004',
        sessionId: 'sess-004',
        attempts: 4
      },
      {
        id: 5,
        question: 'Làm thế nào để đăng ký tham gia CLB khoa học?',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
        sessionId: 'sess-005',
        attempts: 2
      }
    ];

    this.unansweredQuestions.set(questions);
    this.totalItems.set(questions.length);
  }

  /**
   * Load hourly data for peak hours chart
   */
  private loadHourlyData(): void {
    const hours: HourlyData[] = [
      { hour: '00:00', conversations: 12, messages: 45 },
      { hour: '01:00', conversations: 8, messages: 28 },
      { hour: '02:00', conversations: 5, messages: 18 },
      { hour: '03:00', conversations: 3, messages: 10 },
      { hour: '04:00', conversations: 4, messages: 15 },
      { hour: '05:00', conversations: 7, messages: 25 },
      { hour: '06:00', conversations: 15, messages: 58 },
      { hour: '07:00', conversations: 32, messages: 125 },
      { hour: '08:00', conversations: 58, messages: 230 },
      { hour: '09:00', conversations: 75, messages: 310 },
      { hour: '10:00', conversations: 82, messages: 345 },
      { hour: '11:00', conversations: 68, messages: 280 },
      { hour: '12:00', conversations: 45, messages: 180 },
      { hour: '13:00', conversations: 52, messages: 210 },
      { hour: '14:00', conversations: 70, messages: 295 },
      { hour: '15:00', conversations: 78, messages: 320 },
      { hour: '16:00', conversations: 65, messages: 265 },
      { hour: '17:00', conversations: 48, messages: 195 },
      { hour: '18:00', conversations: 35, messages: 140 },
      { hour: '19:00', conversations: 28, messages: 110 },
      { hour: '20:00', conversations: 22, messages: 88 },
      { hour: '21:00', conversations: 18, messages: 70 },
      { hour: '22:00', conversations: 15, messages: 58 },
      { hour: '23:00', conversations: 10, messages: 38 }
    ];

    this.hourlyData.set(hours);

    // Update chart
    this.peakHoursChartData.set({
      labels: hours.map(h => h.hour),
      datasets: [
        {
          data: hours.map(h => h.conversations),
          label: 'Hội thoại',
          borderColor: 'rgba(74, 144, 226, 1)',
          backgroundColor: 'rgba(74, 144, 226, 0.1)',
          fill: true,
          tension: 0.4
        },
        {
          data: hours.map(h => h.messages),
          label: 'Tin nhắn',
          borderColor: 'rgba(39, 174, 96, 1)',
          backgroundColor: 'rgba(39, 174, 96, 0.1)',
          fill: true,
          tension: 0.4
        }
      ]
    });
  }

  /**
   * Load trend data
   */
  private loadTrendData(): void {
    const trends: TrendData[] = [
      { date: '01/11', conversations: 145, satisfaction: 88 },
      { date: '02/11', conversations: 158, satisfaction: 90 },
      { date: '03/11', conversations: 142, satisfaction: 87 },
      { date: '04/11', conversations: 175, satisfaction: 91 },
      { date: '05/11', conversations: 182, satisfaction: 93 },
      { date: '06/11', conversations: 168, satisfaction: 92 },
      { date: '07/11', conversations: 190, satisfaction: 94 }
    ];

    this.trendData.set(trends);

    // Update chart
    this.trendChartData.set({
      labels: trends.map(t => t.date),
      datasets: [
        {
          data: trends.map(t => t.conversations),
          label: 'Số hội thoại',
          borderColor: 'rgba(102, 126, 234, 1)',
          backgroundColor: 'rgba(102, 126, 234, 0.1)',
          yAxisID: 'y',
          fill: true,
          tension: 0.4
        },
        {
          data: trends.map(t => t.satisfaction),
          label: 'Độ hài lòng (%)',
          borderColor: 'rgba(243, 156, 18, 1)',
          backgroundColor: 'rgba(243, 156, 18, 0.1)',
          yAxisID: 'y1',
          fill: true,
          tension: 0.4
        }
      ]
    });
  }

  /**
   * Load satisfaction data
   */
  private loadSatisfactionData(): void {
    this.satisfactionChartData.set({
      labels: ['Hài lòng', 'Trung bình', 'Không hài lòng'],
      datasets: [
        {
          data: [1150, 85, 15],
          backgroundColor: [
            'rgba(39, 174, 96, 0.8)',
            'rgba(243, 156, 18, 0.8)',
            'rgba(231, 76, 60, 0.8)'
          ],
          borderColor: [
            'rgba(39, 174, 96, 1)',
            'rgba(243, 156, 18, 1)',
            'rgba(231, 76, 60, 1)'
          ],
          borderWidth: 1
        }
      ]
    });
  }

  /**
   * Handle time range change
   */
  onTimeRangeChange(range: string): void {
    this.selectedTimeRange.set(range);
    this.loadAnalytics();
  }

  /**
   * Handle pagination
   */
  onPageChange(event: PageEvent): void {
    this.pageSize = event.pageSize;
    this.pageIndex = event.pageIndex;
  }

  /**
   * View conversation details
   */
  viewConversation(question: UnansweredQuestion): void {
    console.log('View conversation:', question);
    // TODO: Navigate to conversation detail page
  }

  /**
   * Add to knowledge base
   */
  addToKnowledgeBase(question: UnansweredQuestion): void {
    console.log('Add to KB:', question);
    // TODO: Open dialog to create Q&A pair
  }

  /**
   * Refresh analytics
   */
  refreshAnalytics(): void {
    this.loadAnalytics();
  }

  /**
   * Export report
   */
  exportReport(): void {
    console.log('Export report');
    // TODO: Generate and download Excel/PDF report
  }

  /**
   * Truncate question for chart display
   */
  private truncateQuestion(question: string, maxLength: number = 40): string {
    return question.length > maxLength ? question.substring(0, maxLength) + '...' : question;
  }

  /**
   * Get relative time
   */
  getRelativeTime(date: Date): string {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 60) {
      return `${minutes} phút trước`;
    } else if (hours < 24) {
      return `${hours} giờ trước`;
    } else {
      return `${days} ngày trước`;
    }
  }

  /**
   * Get confidence color
   */
  getConfidenceColor(confidence: number): string {
    if (confidence >= 0.9) return 'success';
    if (confidence >= 0.7) return 'warning';
    return 'danger';
  }
}
