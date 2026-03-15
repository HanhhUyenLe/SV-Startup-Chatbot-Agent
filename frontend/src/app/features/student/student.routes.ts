import { Routes } from '@angular/router';
import { StudentLayoutComponent } from './layout/student-layout.component';
import { authGuard } from '@core/guards/auth.guard';

/**
 * Student Feature Routes
 * 
 * All routes under /student require authentication (authGuard)
 * Layout component wraps all child routes with sidebar navigation
 * 
 * Routes:
 * - /student/home - Student dashboard home page
 * - /student/schedule - Full weekly/monthly schedule view
 * - /student/grades - Complete grade history & GPA
 * - /student/attendance - Attendance tracking & statistics
 * - /student/tuition - Tuition payment & billing history
 * - /student/exams - Exam schedules (list, calendar, conflicts)
 * - /student/chat - Chat with AI assistant
 * - /student/portal - Student Portal Dashboard (requires login)
 * - /student/resources - Learning Resources Library (requires login)
 * - /student/news - News list
 * - /student/news/:id - News detail
 * - /student/profile - Student profile
 * - /student/settings - Settings page
 */
export const STUDENT_ROUTES: Routes = [
  {
    path: '',
    component: StudentLayoutComponent,
    canActivate: [authGuard], // Require authentication
    children: [
      {
        path: '',
        redirectTo: 'home',
        pathMatch: 'full'
      },
      {
        path: 'home',
        loadComponent: () =>
          import('./home/student-home.component').then(m => m.StudentHomeComponent),
        title: 'Trang chủ - NTT Student'
      },
      {
        path: 'schedule',
        loadComponent: () =>
          import('./schedule/schedule.component').then(m => m.ScheduleComponent),
        title: 'Thời khóa biểu - NTT Student'
      },
      {
        path: 'grades',
        loadComponent: () =>
          import('./grades/grades.component').then(m => m.GradesComponent),
        title: 'Bảng điểm - NTT Student'
      },
      {
        path: 'attendance',
        loadComponent: () =>
          import('./attendance/attendance.component').then(m => m.AttendanceComponent),
        title: 'Điểm danh - NTT Student'
      },
      {
        path: 'tuition',
        loadComponent: () =>
          import('./tuition/tuition.component').then(m => m.TuitionComponent),
        title: 'Học phí - NTT Student'
      },
      {
        path: 'tuition/pay',
        loadComponent: () =>
          import('./tuition/tuition-payment.component').then(m => m.TuitionPaymentComponent),
        title: 'Thanh toán học phí - NTT Student'
      },
      {
        path: 'exams',
        children: [
          {
            path: '',
            redirectTo: 'list',
            pathMatch: 'full'
          },
          {
            path: 'list',
            loadComponent: () =>
              import('./exams/exam-list.component').then(m => m.ExamListComponent),
            title: 'Lịch thi - NTT Student'
          },
          {
            path: 'calendar',
            loadComponent: () =>
              import('./exams/exam-calendar.component').then(m => m.ExamCalendarComponent),
            title: 'Lịch thi theo tháng - NTT Student'
          },
          {
            path: 'conflicts',
            loadComponent: () =>
              import('./exams/exam-conflicts.component').then(m => m.ExamConflictsComponent),
            title: 'Kiểm tra xung đột - NTT Student'
          }
        ]
      },
      {
        path: 'scholarships',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./scholarships/scholarship-list.component').then(m => m.ScholarshipListComponent),
            title: 'Học bổng - NTT Student'
          },
          {
            path: 'applications',
            loadComponent: () =>
              import('./scholarships/my-applications.component').then(m => m.MyScholarshipApplicationsComponent),
            title: 'Đơn học bổng của tôi - NTT Student'
          },
          {
            path: ':id/apply',
            loadComponent: () =>
              import('./scholarships/scholarship-apply.component').then(m => m.ScholarshipApplyComponent),
            title: 'Nộp đơn học bổng - NTT Student'
          },
          {
            path: ':id',
            loadComponent: () =>
              import('./scholarships/scholarship-detail.component').then(m => m.ScholarshipDetailComponent),
            title: 'Chi tiết học bổng - NTT Student'
          }
        ]
      },
      {
        path: 'events',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./events/event-list.component').then(m => m.EventListComponent),
            title: 'Sự kiện - NTT Student'
          },
          {
            path: 'registrations',
            loadComponent: () =>
              import('./events/my-event-registrations.component').then(m => m.MyEventRegistrationsComponent),
            title: 'Đăng ký sự kiện của tôi - NTT Student'
          }
        ]
      },
      {
        path: 'chat',
        loadComponent: () =>
          import('./chat/chat-page.component').then(m => m.ChatPageComponent),
        title: 'Trò chuyện - NTT Student'
      },
      {
        path: 'news',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./news/news-list.component').then(m => m.NewsListComponent),
            title: 'Tin tức - NTT Student'
          },
          {
            path: ':id',
            loadComponent: () =>
              import('./news/news-detail.component').then(m => m.NewsDetailComponent),
            title: 'Chi tiết tin tức - NTT Student'
          }
        ]
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./profile/student-profile.component').then(m => m.StudentProfileComponent),
        title: 'Hồ sơ của tôi - NTT Student'
      },
      {
        path: 'library',
        loadComponent: () =>
          import('./library/student-library.component').then(m => m.StudentLibraryComponent),
        title: 'Thư viện tài liệu - NTT Student'
      },
      {
        path: 'resources',
        loadComponent: () =>
          import('../public/resources/resources.component').then(m => m.ResourcesComponent),
        title: 'Thư viện Tài nguyên - NTT Student'
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./settings/settings.component').then(m => m.SettingsComponent),
        title: 'Cài đặt - NTT Student'
      }
    ]
  }
];
