import { Routes } from '@angular/router';
import { instructorGuard } from '@core/guards/instructor.guard';

/**
 * Instructor Feature Routes
 * 
 * Routes for instructor dashboard and features:
 * - /instructor/dashboard - Instructor home
 * - /instructor/attendance - Attendance management
 * - /instructor/grades - Grades management
 * - /instructor/schedule - Teaching schedule
 * - /instructor/students - Student list
 */
export const INSTRUCTOR_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./layout/instructor-layout.component').then(m => m.InstructorLayoutComponent),
    canActivate: [instructorGuard],
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./dashboard/instructor-dashboard.component').then(m => m.InstructorDashboardComponent),
        title: 'Trang chủ giảng viên - NTT'
      },
      {
        path: 'attendance',
        loadComponent: () =>
          import('./attendance/instructor-attendance.component').then(m => m.InstructorAttendanceComponent),
        title: 'Quản lý điểm danh - NTT'
      },
      {
        path: 'grades',
        loadComponent: () =>
          import('./grades/instructor-grades.component').then(m => m.InstructorGradesComponent),
        title: 'Quản lý điểm số - NTT'
      },
      {
        path: 'schedule',
        loadComponent: () =>
          import('./schedule/instructor-schedule.component').then(m => m.InstructorScheduleComponent),
        title: 'Lịch giảng dạy - NTT'
      },
      {
        path: 'students',
        loadComponent: () =>
          import('./classes/instructor-classes.component').then(m => m.InstructorClassesComponent),
        title: 'Lớp học - NTT'
      },
      {
        path: 'classes',
        loadComponent: () =>
          import('./classes/instructor-classes.component').then(m => m.InstructorClassesComponent),
        title: 'Danh sách lớp học - NTT'
      },
      {
        path: 'classes/:id/students',
        loadComponent: () =>
          import('./classes/class-students.component').then(m => m.ClassStudentsComponent),
        title: 'Danh sách sinh viên - NTT'
      }
    ]
  }
];
