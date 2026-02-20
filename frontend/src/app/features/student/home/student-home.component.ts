import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { MatBadgeModule } from '@angular/material/badge';
import { MatChipsModule } from '@angular/material/chips';

import { AuthService } from '@core/services/auth.service';
import { LoadingService } from '@core/services/loading.service';
import { NewsService } from '@core/services/news.service';
import { StudentHomeService as OldStudentHomeService } from '@core/services/student-home.service'; // Old service (profile, schedules, etc)
import { StudentHomeService } from './student-home.service'; // OLD Dashboard APIs service (student-home endpoints)
import { StudentDashboardService, WeeklyScheduleResponse, AttendanceResponse, ExamsResponse, TuitionResponse, GradesResponse, DaySchedule } from '@core/services/student-dashboard.service'; // 🔥 NEW Real Data Dashboard APIs
import { GradesService } from '@core/services/grades.service';
import { 
  StudentProfile, 
  CourseSchedule, 
  AttendanceStats, 
  AcademicStats, 
  TuitionInfo, 
  ExamSchedule,
  Exam 
} from '@shared/models/student-home.model';
import { User } from '@shared/models/user.model';
import { News } from '@shared/models/news.model';

type StatTrend = 'up' | 'down';

interface DashboardStatCard {
  icon: string;
  label: string;
  value: string;
  color: string;
  description: string;
  trend?: StatTrend;
  badge?: string;
}

/**
 * Student Home Component
 * 
 * Trang chủ student dashboard với:
 * - Welcome card với thông tin student
 * - Stats cards (GPA, Year, Class, Email)
 * - Latest news widget (3 tin mới nhất)
 * - Quick action buttons
 */
@Component({
  selector: 'app-student-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatGridListModule,
    MatDividerModule,
    MatProgressSpinnerModule,
    MatProgressBarModule,
    MatTableModule,
    MatBadgeModule,
    MatChipsModule
  ],
  templateUrl: './student-home.component.html',
  styleUrls: ['./student-home.component.scss']
})
export class StudentHomeComponent implements OnInit {
  private authService = inject(AuthService);
  private newsService = inject(NewsService);
  private oldStudentHomeService = inject(OldStudentHomeService); // Old APIs
  private studentHomeService = inject(StudentHomeService); // OLD student-home APIs
  private dashboardService = inject(StudentDashboardService); // 🔥 NEW Real Data Dashboard APIs
  private gradesService = inject(GradesService);
  private router = inject(Router);
  private loadingService = inject(LoadingService);

  // Signals for reactive state
  currentUser = signal<User | null>(null);
  studentProfile = signal<StudentProfile | null>(null);
  todaySchedule = signal<CourseSchedule[]>([]);
  attendanceStats = signal<AttendanceStats | null>(null);
  academicStats = signal<AcademicStats | null>(null);
  tuitionInfo = signal<TuitionInfo | null>(null);
  upcomingExams = signal<Exam[]>([]);
  latestNews = signal<News[]>([]);
  
  // NEW Dashboard API Signals (riêng biệt với OLD model)
  dashboardSchedule = signal<WeeklyScheduleResponse | null>(null);
  dashboardAttendance = signal<AttendanceResponse | null>(null);
  dashboardExams = signal<ExamsResponse | null>(null);
  dashboardTuition = signal<TuitionResponse | null>(null);
  dashboardGrades = signal<GradesResponse | null>(null); // 🆕 Grades data
  
  // 🔥 COMPUTED SIGNALS - Transform API responses to match template expectations
  // Template expects: dashboardSchedule()?.schedules
  // API returns: {schedule_by_day: {...}, total_courses: 5}
  scheduleDisplay = computed(() => {
    const data = this.dashboardSchedule();
    if (!data) return null;

    // Map day keys to metadata (match JS getDay: Sun=0)
    const dayMeta: Record<string, { index: number; label: string }> = {
      sunday: { index: 0, label: 'Chủ nhật' },
      monday: { index: 1, label: 'Thứ 2' },
      tuesday: { index: 2, label: 'Thứ 3' },
      wednesday: { index: 3, label: 'Thứ 4' },
      thursday: { index: 4, label: 'Thứ 5' },
      friday: { index: 5, label: 'Thứ 6' },
      saturday: { index: 6, label: 'Thứ 7' }
    };

    // Flatten and enrich with day info
    const schedules = Object.entries(data.schedule_by_day)
      .flatMap(([dayKey, classes]) => {
        const meta = dayMeta[dayKey] ?? { index: -1, label: dayKey };
        return classes.map((c: DaySchedule, idx: number) => ({
          ...c,
          day_key: dayKey,
          day_label: meta.label,
          day_of_week: meta.index,
          // Provide a stable id for tracking
          id: c.id ?? `${dayKey}-${idx}-${c.course_code}-${c.start_time}`,
          instructor_name: (c as any).instructor_name || c['instructor'] || 'Giảng viên TBD'
        }));
      })
      // Sort by day then time for consistent display
      .sort((a, b) => {
        if (a.day_of_week !== b.day_of_week) return a.day_of_week - b.day_of_week;
        return (a.start_time || '').localeCompare(b.start_time || '');
      });

    const todayIdx = new Date().getDay(); // 0=Sun
    const todaySchedules = schedules.filter((s) => s.day_of_week === todayIdx);

    return {
      schedules,
      todaySchedules,
      schedule_by_day: data.schedule_by_day, // Keep original for detailed view
      total_courses: data.total_courses,
      semester: data.semester,
      year: data.year
    };
  });

  // Template expects: dashboardTuition()?.current_semester?.total_fee
  // API returns: {summary: {total_fee, ...}, records: [...]}
  tuitionDisplay = computed(() => {
    const data = this.dashboardTuition();
    if (!data || !data.records || data.records.length === 0) return null;
    
    const firstRecord = data.records[0];
    
    // Transform to match old template structure
    return {
      current_semester: {
        semester: firstRecord.semester,           // ✅ Add semester
        academic_year: firstRecord.academic_year, // ✅ Add year
        total_fee: data.summary.total_fee,
        paid: data.summary.total_paid,
        debt: data.summary.total_debt,
        status: data.summary.status,
        payment_rate: data.summary.payment_rate
      },
      records: data.records,
      summary: data.summary // Keep original
    };
  });

  // Template expects: dashboardExams()?.exams (ALREADY CORRECT!)
  // API returns: {exams: [...], total: 7, upcoming_count: 3}
  // No transformation needed, template already uses correct property
  
  // Template expects: dashboardAttendance()?.summary (ALREADY CORRECT!)
  // API returns: {summary: {...}, by_course: [...], recent_records: [...]}
  // No transformation needed, template already uses correct structure
  
  // 🔥 NEW COMPUTED SIGNALS - Additional widgets
  
  /**
   * Recent Grades - Top 5 courses with scores
   * Extracts from academicStats semester_history
   */
  recentGrades = computed(() => {
    const stats = this.academicStats();
    if (!stats?.semester_history || stats.semester_history.length === 0) return [];
    
    // Flatten all courses from all semesters and sort by most recent
    const allCourses = stats.semester_history
      .flatMap(sem => 
        sem.courses.map(course => ({
          ...course,
          semester: sem.semester // Keep semester string (e.g., "HK1-2024-2025")
        }))
      )
      .filter(c => c.score != null)
      .sort((a, b) => {
        // Sort by semester string DESC (most recent first)
        return b.semester.localeCompare(a.semester);
      })
      .slice(0, 5); // Top 5 most recent
    
    return allCourses;
  });
  
  /**
   * Semester Progress Data
   * Credits earned vs required with percentage
   */
  progressData = computed(() => {
    const stats = this.academicStats();
    if (!stats) return null;
    
    const percentage = stats.credits_progress || 0;
    const remaining = stats.required_credits - stats.completed_credits;
    
    return {
      completed: stats.completed_credits || 0,
      required: stats.required_credits || 150,
      percentage: percentage,
      remaining: remaining > 0 ? remaining : 0,
      estimatedGraduation: this.calculateGraduationDate(stats),
      status: percentage >= 75 ? 'good' : percentage >= 50 ? 'fair' : 'warning'
    };
  });
  
  /**
   * GPA Trend Chart Data
   * Prepares data for Chart.js line chart
   */
  gpaChartData = computed(() => {
    const stats = this.academicStats();
    if (!stats?.semester_history || stats.semester_history.length === 0) return null;
    
    // Sort by semester string ASC (oldest to newest for chart)
    const sorted = [...stats.semester_history].sort((a, b) => {
      return a.semester.localeCompare(b.semester);
    });
    
    const labels = sorted.map(s => s.semester); // Use full semester string
    const data = sorted.map(s => s.avg_score || 0);
    
    return {
      labels,
      datasets: [{
        label: 'GPA Trung Bình',
        data,
        borderColor: '#3B82F6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true,
        pointRadius: 4,
        pointHoverRadius: 6
      }]
    };
  });
  
  /**
   * Calculate estimated graduation date
   */
  calculateGraduationDate(stats: AcademicStats): string {
    if (!stats.completed_credits || !stats.enrollment_year) return 'Chưa xác định';
    
    const creditsPerSemester = stats.completed_credits / (stats.current_semester || 1);
    if (creditsPerSemester <= 0) return 'Chưa xác định';
    
    const semestersRemaining = Math.ceil(
      (stats.required_credits - stats.completed_credits) / creditsPerSemester
    );
    
    const totalSemesters = (stats.current_semester || 1) + semestersRemaining;
    const graduationYear = stats.enrollment_year + Math.ceil(totalSemesters / 2);
    
    return `Dự kiến tốt nghiệp ${graduationYear}`;
  }
  
  // Loading states
  isLoadingProfile = signal<boolean>(false);
  isLoadingSchedule = signal<boolean>(false);
  isLoadingStats = signal<boolean>(false);
  isLoadingNews = signal<boolean>(false);
  isLoadingAllData = signal<boolean>(false);
  
  // Error states
  profileError = signal<string | null>(null);
  scheduleError = signal<string | null>(null);
  statsError = signal<string | null>(null);
  newsError = signal<string | null>(null);
  
  // Current date for hero section
  currentDate = new Date();
  
  // Helper method for time of day
  get currentHour(): number {
    return new Date().getHours();
  }
  
  // Helper for time-based greeting
  get timeOfDayEmoji(): string {
    const hour = this.currentHour;
    if (hour < 12) return '☀️';
    if (hour < 18) return '⛅';
    return '🌙';
  }
  
  get timeOfDayGreeting(): string {
    const hour = this.currentHour;
    if (hour < 12) return 'Chào buổi sáng';
    if (hour < 18) return 'Chào buổi chiều';
    return 'Chào buổi tối';
  }

  // Stats cards configuration (expanded to 5 cards)
  statsCards: DashboardStatCard[] = [
    {
      icon: 'school',
      label: 'Môn học',
      value: '12',
      color: '#667eea',
      description: 'Môn đang học',
      trend: 'up'
    },
    {
      icon: 'chat_bubble',
      label: 'Tin nhắn',
      value: '45',
      color: '#4caf50',
      description: 'Lượt trò chuyện',
      trend: 'up'
    },
    {
      icon: 'article',
      label: 'Tin tức',
      value: '8 mới',
      color: '#ff9800',
      description: 'Thông báo'
    },
    {
      icon: 'grade',
      label: 'GPA',
      value: '3.13',
      color: '#2196f3',
      description: 'Điểm trung bình',
      trend: 'up'
    },
    {
      icon: 'military_tech',
      label: 'Tín chỉ',
      value: '27/120',
      color: '#9c27b0',
      description: 'Đã hoàn thành'
    }
  ];

  // Quick action buttons (expanded to 12 items)
  quickActions = [
    // Row 1
    {
      icon: 'chat',
      label: 'Trò chuyện',
      description: 'Chat với AI Assistant',
      route: '/student/chat',
      color: '#667eea',
      badge: '3' // New messages
    },
    {
      icon: 'menu_book',
      label: 'Tài liệu',
      description: 'Tài liệu học tập',
      route: '/student/chat',
      color: '#4caf50'
    },
    {
      icon: 'calendar_today',
      label: 'Lịch học',
      description: 'Thời khóa biểu',
      route: '/student/chat',
      color: '#2196f3'
    },
    {
      icon: 'assignment',
      label: 'Bài tập',
      description: 'Quản lý bài tập',
      route: '/student/chat',
      color: '#ff9800',
      badge: '5' // Pending assignments
    },
    {
      icon: 'location_city',
      label: 'Cơ sở vật chất',
      description: 'Phòng học, thư viện',
      route: '/student/chat',
      color: '#9c27b0'
    },
    {
      icon: 'directions_bus',
      label: 'Tuyến xe bus',
      description: 'Tra cứu xe bus',
      route: '/student/chat',
      color: '#f44336'
    },
    // Row 2
    {
      icon: 'home_work',
      label: 'Phòng trọ',
      description: 'Tìm phòng trọ',
      route: '/student/chat',
      color: '#e91e63'
    },
    {
      icon: 'support_agent',
      label: 'Hỗ trợ',
      description: 'Liên hệ hỗ trợ',
      route: '/student/chat',
      color: '#00bcd4'
    },
    {
      icon: 'payments',
      label: 'Học phí',
      description: 'Tra cứu học phí',
      route: '/student/chat',
      color: '#ff5722'
    },
    {
      icon: 'local_library',
      label: 'Thư viện',
      description: 'Thư viện trường',
      route: '/student/chat',
      color: '#795548'
    },
    {
      icon: 'emoji_events',
      label: 'Học bổng',
      description: 'Thông tin học bổng',
      route: '/student/chat',
      color: '#ffc107',
      badge: '2' // Available scholarships
    },
    {
      icon: 'language',
      label: 'Website',
      description: 'Website trường',
      route: '/student/chat',
      color: '#607d8b'
    }
  ];

  ngOnInit(): void {
    // Force reset loading overlay (safety)
    this.loadingService.reset();
    
    // Load current user first
    this.loadCurrentUser();
    
    // 🔥 NEW: Load Student Dashboard REAL DATA from database
    console.log('🚀 Loading REAL dashboard data from /api/student/dashboard/*');
    this.loadWeeklyScheduleRealData();
    this.loadAttendanceSummaryRealData();
    this.loadUpcomingExamsRealData();
    this.loadTuitionStatusRealData();
    this.loadGradesRealData(); // 🆕 Load grades
    
    // Load news separately (optional data)
    this.loadLatestNews();
    
    console.log('✅ Student Home initialized - using REAL DATABASE APIs');
  }

  /**
   * Load ALL student data in parallel using forkJoin
   * Tải tất cả dữ liệu sinh viên song song (hiệu quả hơn)
   */
  loadAllStudentData(): void {
    this.isLoadingAllData.set(true);
    this.profileError.set(null);
    this.scheduleError.set(null);
    this.statsError.set(null);

    this.oldStudentHomeService.loadAllHomeData().subscribe({
      next: (data) => {
        console.log('✅ All student data loaded successfully:', data);
        
        // Profile
        if (data.profile.success && data.profile.data) {
          this.studentProfile.set(data.profile.data);
          this.updateStatsCards(data.profile.data);
          this.isLoadingProfile.set(false);
        }
        
        // Schedule
        if (data.schedule.success && data.schedule.data) {
          // Backend returns { schedules: [], enrollments_info: {}, ... }
          // Transform nested structure to flat structure expected by interface
          const scheduleData = data.schedule.data as any;
          if (scheduleData.schedules && Array.isArray(scheduleData.schedules)) {
            const transformedSchedules = scheduleData.schedules.map((s: any) => ({
              id: s.id,
              course_id: s.course_id,
              course_code: s.course?.code || '',
              course_name: s.course?.name || '',
              credits: s.course?.credits || 0,
              day_of_week: s.day_of_week,
              start_time: s.start_time,
              end_time: s.end_time,
              room: s.room,
              building: s.building || '',
              instructor_name: s.instructor?.user?.full_name || 'Chưa phân công',
              enrollment_info: {
                status: s.status || 'enrolled',
                grade: null,
                total_score: null
              }
            }));
            this.todaySchedule.set(transformedSchedules);
          } else {
            this.todaySchedule.set([]);
          }
          this.isLoadingSchedule.set(false);
        }
        
        // Attendance
        if (data.attendance.success && data.attendance.data) {
          this.attendanceStats.set(data.attendance.data);
        }
        
        // Academic Stats
        if (data.academicStats.success && data.academicStats.data) {
          this.academicStats.set(data.academicStats.data);
          this.updateStatsCardsFromAcademicStats(data.academicStats.data);
          this.isLoadingStats.set(false);
        }
        
        // Tuition
        if (data.tuition.success && data.tuition.data) {
          this.tuitionInfo.set(data.tuition.data);
        }
        
        // Exam Schedule
        if (data.examSchedule.success && data.examSchedule.data) {
          // Only show next 3 upcoming exams
          this.upcomingExams.set(data.examSchedule.data.exams.slice(0, 3));
        }
        
        this.isLoadingAllData.set(false);
      },
      error: (error: any) => {
        console.error('❌ Failed to load student data:', error);
        this.profileError.set('Không thể tải dữ liệu sinh viên. Vui lòng thử lại sau.');
        this.isLoadingAllData.set(false);
        this.isLoadingProfile.set(false);
        this.isLoadingSchedule.set(false);
        this.isLoadingStats.set(false);
      }
    });
  }

  /**
   * Load current user from auth service
   */
  loadCurrentUser(): void {
    const user = this.authService.getCurrentUser();
    this.currentUser.set(user);
  }

  /**
   * Load student profile from API
   * GET /api/student/profile
   * 
   * Note: This method is now REPLACED by loadAllStudentData()
   * Kept for backward compatibility if needed
   */
  loadStudentProfile(): void {
    this.isLoadingProfile.set(true);
    this.profileError.set(null);

    this.oldStudentHomeService.getProfile().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.studentProfile.set(response.data);
          this.updateStatsCards(response.data);
        }
        this.isLoadingProfile.set(false);
      },
      error: (error: any) => {
        console.error('Failed to load profile:', error);
        this.profileError.set('Không thể tải thông tin sinh viên');
        this.isLoadingProfile.set(false);
      }
    });
  }

  /**
   * Load today's schedule from API
   * GET /api/student/schedule
   * 
   * Note: This method is now REPLACED by loadAllStudentData()
   * Kept for backward compatibility if needed
   */
  loadTodaySchedule(): void {
    this.isLoadingSchedule.set(true);
    this.scheduleError.set(null);

    this.oldStudentHomeService.getSchedule().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.todaySchedule.set(response.data);
        }
        this.isLoadingSchedule.set(false);
      },
      error: (error: any) => {
        console.error('Failed to load schedule:', error);
        this.scheduleError.set('Không thể tải lịch học');
        this.isLoadingSchedule.set(false);
      }
    });
  }

  /**
   * Load attendance statistics from API
   * GET /api/student/attendance
   * 
   * Note: This method is now REPLACED by loadAllStudentData()
   * Kept for backward compatibility if needed
   */
  loadAttendanceStats(): void {
    this.oldStudentHomeService.getAttendance().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.attendanceStats.set(response.data);
        }
      },
      error: (error: any) => {
        console.error('Failed to load attendance:', error);
      }
    });
  }

  /**
   * Load academic statistics from API
   * GET /api/student/academic-stats
   * 
   * Note: This method is now REPLACED by loadAllStudentData()
   * Kept for backward compatibility if needed
   */
  loadAcademicStats(): void {
    this.isLoadingStats.set(true);
    this.statsError.set(null);

    this.oldStudentHomeService.getAcademicStats().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.academicStats.set(response.data);
          this.updateStatsCardsFromAcademicStats(response.data);
        }
        this.isLoadingStats.set(false);
      },
      error: (error: any) => {
        console.error('Failed to load academic stats:', error);
        this.statsError.set('Không thể tải thống kê học tập');
        this.isLoadingStats.set(false);
      }
    });
  }

  /**
   * Load notifications from API
   * GET /api/student/notifications
   * 
   * Note: REMOVED - notifications endpoint doesn't exist in Phase 2
   */
  loadNotifications(): void {
    // No-op - API doesn't exist yet
    console.warn('⚠️ Notifications API not implemented yet');
  }

  /**
   * Load tuition info from API
   * GET /api/student/tuition
   * 
   * Note: This method is now REPLACED by loadAllStudentData()
   * Kept for backward compatibility if needed
   */
  loadTuition(): void {
    this.oldStudentHomeService.getTuition().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.tuitionInfo.set(response.data);
        }
      },
      error: (error: any) => {
        console.error('Failed to load tuition:', error);
      }
    });
  }

  /**
   * Load upcoming exams from API
   * GET /api/student/exam-schedule
   * 
   * Note: This method is now REPLACED by loadAllStudentData()
   * Kept for backward compatibility if needed
   */
  loadUpcomingExams(): void {
    this.oldStudentHomeService.getExamSchedule().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          // Only get next 3 exams
          this.upcomingExams.set(response.data.exams.slice(0, 3));
        }
      },
      error: (error: any) => {
        console.error('Failed to load exam schedule:', error);
      }
    });
  }

  /**
   * Load 3 latest news articles
   */
  loadLatestNews(): void {
    this.isLoadingNews.set(true);
    this.newsError.set(null);

    this.newsService.getNews({ page: 1, limit: 3 }).subscribe({
      next: (response: any) => {
        if (response.success && response.data) {
          this.latestNews.set(response.data);
        }
        this.isLoadingNews.set(false);
      },
      error: (error: any) => {
        console.error('Failed to load news:', error);
        this.newsError.set('Không thể tải tin tức. Vui lòng thử lại sau.');
        this.isLoadingNews.set(false);
      }
    });
  }

  // ========================================
  // 🔥 NEW DASHBOARD APIs - REAL DATA
  // ========================================

  /**
   * Load weekly schedule from REAL DATABASE
   * GET /api/student/dashboard/schedule
   */
  loadWeeklyScheduleRealData(): void {
    this.isLoadingSchedule.set(true);
    this.scheduleError.set(null);

    this.dashboardService.getWeeklySchedule().subscribe({
      next: (data) => {
        console.log('✅ [REAL DATA] Weekly schedule loaded:', data);
        this.dashboardSchedule.set(data);
        this.isLoadingSchedule.set(false);
      },
      error: (error: any) => {
        console.error('❌ [REAL DATA] Failed to load weekly schedule:', error);
        this.scheduleError.set('Không thể tải lịch học tuần');
        this.isLoadingSchedule.set(false);
      }
    });
  }

  /**
   * Load attendance summary from REAL DATABASE
   * GET /api/student/dashboard/attendance
   */
  loadAttendanceSummaryRealData(): void {
    this.dashboardService.getAttendanceSummary().subscribe({
      next: (data) => {
        console.log('✅ [REAL DATA] Attendance summary loaded:', data);
        this.dashboardAttendance.set(data);
      },
      error: (error: any) => {
        console.error('❌ [REAL DATA] Failed to load attendance summary:', error);
      }
    });
  }

  /**
   * Load upcoming exams from REAL DATABASE
   * GET /api/student/dashboard/exams
   */
  loadUpcomingExamsRealData(): void {
    this.dashboardService.getUpcomingExams().subscribe({
      next: (data) => {
        console.log('✅ [REAL DATA] Upcoming exams loaded:', data);
        this.dashboardExams.set(data);
      },
      error: (error: any) => {
        console.error('❌ [REAL DATA] Failed to load upcoming exams:', error);
      }
    });
  }

  /**
   * Load tuition status from REAL DATABASE
   * GET /api/student/dashboard/tuition
   */
  loadTuitionStatusRealData(): void {
    this.dashboardService.getTuitionStatus().subscribe({
      next: (data) => {
        console.log('✅ [REAL DATA] Tuition status loaded:', data);
        this.dashboardTuition.set(data);
      },
      error: (error: any) => {
        console.error('❌ [REAL DATA] Failed to load tuition status:', error);
      }
    });
  }

  /**
   * Load student grades and GPA from REAL DATABASE
   * Đồng bộ với trang điểm/Kết quả học tập (GradesService)
   */
  loadGradesRealData(): void {
    this.gradesService.getGrades().subscribe({
      next: (gradesResp) => {
        console.log('✅ [REAL DATA] Grades loaded (from grades-v2):', gradesResp);
        // Lưu để tái sử dụng
        this.dashboardGrades.set(gradesResp as unknown as GradesResponse);

        const stats = gradesResp.statistics;
        const cumulativeGPA = stats?.gpa?.cumulativeGPA ?? 0;
        const totalCredits = stats?.credits?.totalCreditsEarned ?? 0;
        const totalCourses = stats?.performance?.totalCourses ?? 0;
        const failedCourses = stats?.performance?.failedCourses ?? 0;
        const requiredCredits = 150; // chuẩn CTĐT, cố định để % tiến độ ổn định
        const latestSemesterGPA = gradesResp.semesters?.[0]?.semesterGPA ?? cumulativeGPA;
        const enrollmentYear = new Date().getFullYear(); // Force year 1 for new student view

        // Map semesters -> semester_history cho dashboard
        const semester_history = (gradesResp.semesters || []).map((s) => ({
          semester: s.semesterDisplay || `HK${s.semester}-${s.year}`,
          total_credits: s.semesterCredits ?? 0,
          avg_score: s.semesterGPA ?? 0,
          gpa: s.semesterGPA ?? 0,
          credits_earned: s.semesterCredits ?? 0,
          credits_enrolled: s.semesterCredits ?? 0,
          courses_count: (s.courses || []).length,
          courses: (s.courses || []).map((c) => ({
            code: c.courseCode,
            name: c.courseName,
            credits: c.credits ?? 0,
            score: c.overallScore ?? null,
            grade: c.grade,
            status: c.passed ? 'passed' : 'failed'
          }))
        }));

        // Đồng bộ academicStats với dữ liệu trang điểm
        this.academicStats.set({
          gpa: cumulativeGPA,
          gpa_semester: latestSemesterGPA,
          completed_credits: totalCredits,
          enrolled_credits: 0,
          total_credits: totalCredits,
          required_credits: requiredCredits,
          credits_progress: requiredCredits ? Math.round((totalCredits / requiredCredits) * 100) : 0,
          classification: cumulativeGPA >= 3.6 ? 'Xuất sắc' : cumulativeGPA >= 3.2 ? 'Giỏi' : cumulativeGPA >= 2.5 ? 'Khá' : 'Trung bình',
          current_semester: semester_history.length ? semester_history.length : 1,
          total_semesters: semester_history.length,
          enrollment_year: enrollmentYear,
          status: 'active',
          course_stats: {
            total: totalCourses,
            completed: totalCourses,
            enrolled: 0,
            failed: failedCourses,
            retakes: 0
          },
          major: {
            name: '',
            code: '',
            faculty: ''
          },
          semester_history
        });

        // Đồng bộ thẻ thống kê (GPA & tín chỉ)
        this.updateStatsCardsFromAcademicStats(this.academicStats()!);
        // Cập nhật số môn ở thẻ đầu tiên (đã hoàn thành)
        this.statsCards[0].value = `${totalCourses}`;
        this.statsCards[0].description = 'Môn đã hoàn thành';
      },
      error: (error: any) => {
        console.error('❌ [REAL DATA] Failed to load grades:', error);
      }
    });
  }

  // ========================================
  // 🔄 OLD STUDENT-HOME APIs (DEPRECATED - kept for reference)
  // Use loadWeeklyScheduleRealData(), loadAttendanceSummaryRealData() instead
  // ========================================

  /*
  // DEPRECATED: Old API uses different response structure
  loadTodayScheduleNew(): void {
    this.isLoadingSchedule.set(true);
    this.scheduleError.set(null);

    this.studentHomeService.getTodaySchedule().subscribe({
      next: (data) => {
        console.log('✅ Today schedule loaded:', data);
        this.isLoadingSchedule.set(false);
      },
      error: (error: any) => {
        console.error('❌ Failed to load today schedule:', error);
        this.scheduleError.set('Không thể tải lịch học hôm nay');
        this.isLoadingSchedule.set(false);
      }
    });
  }

  // DEPRECATED: Old API uses different response structure
  loadAttendanceStatsNew(): void {
    this.studentHomeService.getAttendanceStats().subscribe({
      next: (data) => {
        console.log('✅ Attendance stats loaded:', data);
      },
      error: (error: any) => {
        console.error('❌ Failed to load attendance stats:', error);
      }
    });
  }

  // DEPRECATED: Old API uses different response structure
  loadUpcomingExamsNew(): void {
    this.studentHomeService.getUpcomingExams(3).subscribe({
      next: (data) => {
        console.log('✅ Upcoming exams loaded:', data);
      },
      error: (error: any) => {
        console.error('❌ Failed to load upcoming exams:', error);
      }
    });
  }

  // DEPRECATED: Old API uses different response structure
  loadTuitionStatusNew(): void {
    this.studentHomeService.getTuitionStatus().subscribe({
      next: (data) => {
        console.log('✅ Tuition status loaded:', data);
      },
      error: (error: any) => {
        console.error('❌ Failed to load tuition status:', error);
      }
    });
  }
  */

  /**
   * Update stats cards with student profile data
   * Chỉ cập nhật thông tin cơ bản từ profile
   */
  updateStatsCards(profile?: StudentProfile): void {
    const student = profile || this.studentProfile();
    if (!student) return;

    // Profile không có GPA - GPA sẽ được update từ academicStats
    // Chỉ update các field cơ bản nếu cần
    console.log('✅ Profile loaded:', student.user.full_name);
  }

  /**
   * Update stats cards from academic stats API
   * Cập nhật GPA và tín chỉ từ academic stats
   */
  updateStatsCardsFromAcademicStats(stats: AcademicStats): void {
    // Update GPA card (index 3) with 2 decimals to match grades page
    const gpaVal = typeof stats.gpa === 'number' ? stats.gpa : 0;
    this.statsCards[3].value = gpaVal.toFixed(2);
    
    // Update Credits card (index 4)
    const completedCredits = stats.completed_credits || 0;
    const requiredCredits = stats.required_credits || 150;
    this.statsCards[4].value = `${completedCredits}/${requiredCredits}`;
  }

  /**
   * Calculate current year level from enrollment year
   */
  getYearLevel(enrollmentYear: number): number {
    const currentYear = new Date().getFullYear();
    const academicYear = new Date().getMonth() >= 8 ? currentYear : currentYear - 1;
    return Math.min(academicYear - enrollmentYear + 1, 4);
  }

  /**
   * Get greeting message based on time of day
   */
  getGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Chào buổi sáng';
    if (hour < 18) return 'Chào buổi chiều';
    return 'Chào buổi tối';
  }

  /**
   * Get student status label in Vietnamese (for status field)
   */
  getStudentStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'active': 'Đang học',
      'inactive': 'Nghỉ học',
      'graduated': 'Đã tốt nghiệp',
      'suspended': 'Bị đình chỉ'
    };
    return labels[status] || status;
  }

  /**
   * Get status color
   */
  getStatusColor(status: string): string {
    const colors: { [key: string]: string } = {
      'active': '#4caf50',
      'inactive': '#f44336',
      'graduated': '#2196f3',
      'suspended': '#ff9800'
    };
    return colors[status] || '#757575';
  }

  /**
   * Get icon for news category
   */
  getNewsCategoryIcon(category: string): string {
    const icons: { [key: string]: string } = {
      'announcement': 'campaign',
      'event': 'event',
      'academic': 'school',
      'admission': 'how_to_reg',
      'other': 'article'
    };
    return icons[category] || 'article';
  }

  getNewsViewCount(article: News): number {
    return article.view_count ?? 0;
  }

  /**
   * Format date to Vietnamese format
   */
  formatDate(date?: Date | string): string {
    if (!date) {
      return 'Đang cập nhật';
    }

    return new Date(date).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  /**
   * Reload news
   */
  reloadNews(): void {
    this.loadLatestNews();
  }

  /**
   * Navigate to schedule view
   */
  openSchedule(): void {
    this.router.navigateByUrl('/student/schedule');
  }

  /**
   * Navigate to support/chat page
   */
  openSupport(): void {
    this.router.navigateByUrl('/student/chat');
  }

  /**
   * Navigate to a route from quick actions
   */
  navigate(route?: string): void {
    if (!route) {
      return;
    }
    this.router.navigateByUrl(route);
  }

  /**
   * Navigate to the detailed progress / grades page
   */
  openProgress(): void {
    this.router.navigateByUrl('/student/grades');
  }

  /**
   * Get notification emoji based on type
   */
  getNotificationEmoji(type: string): string {
    const emojis: { [key: string]: string } = {
      'deadline': '📝',
      'grade': '👨‍🏫',
      'announcement': '📢',
      'event': '🎓'
    };
    return emojis[type] || '📌';
  }

  /**
   * Get status label in Vietnamese
   */
  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'ongoing': 'Đang diễn ra',
      'upcoming': 'Sắp tới',
      'completed': 'Đã kết thúc'
    };
    return labels[status] || status;
  }

  /**
   * Get schedule period (Tiết mấy) based on start time
   */
  getSchedulePeriod(startTime: string): string {
    const hour = parseInt(startTime.split(':')[0]);
    if (hour >= 7 && hour < 9) return 'Tiết 1-3';
    if (hour >= 9 && hour < 10) return 'Tiết 4-6';
    if (hour >= 12 && hour < 15) return 'Tiết 7-9';
    if (hour >= 15 && hour < 18) return 'Tiết 10-12';
    return '';
  }
}

