import { CommonModule } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { User } from '@shared/models/user.model';
import {
  AppShellComponent,
  AppShellNavItem,
  AppShellUserInfo
} from '@shared/components/app-shell/app-shell.component';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    AppShellComponent
  ],
  templateUrl: './admin-layout.html',
  styleUrls: ['./admin-layout.scss']
})
export class AdminLayout {
  currentUser = signal<User | null>(null);
  notificationCount = signal(0);

  brand = {
    title: 'NTT Admin',
    subtitle: 'Student Support Platform'
  };

  menuItems: AppShellNavItem[] = [
    {
      icon: 'dashboard',
      label: 'Bảng điều khiển',
      route: '/admin/dashboard',
      description: 'Tổng quan thống kê'
    },
    {
      icon: 'people',
      label: 'Quản lý sinh viên',
      route: '/admin/students',
      description: 'Danh sách, thêm, sửa, xóa sinh viên'
    },
    {
      icon: 'business',
      label: 'Quản lý Khoa/Viện',
      route: '/admin/faculties',
      description: 'Quản lý các khoa/viện'
    },
    {
      icon: 'school',
      label: 'Quản lý chương trình',
      route: '/admin/programs',
      description: 'Quản lý chương trình đào tạo'
    },
    {
      icon: 'menu_book',
      label: 'Quản lý môn học',
      route: '/admin/courses',
      description: 'Quản lý môn học và khóa học'
    },
    {
      icon: 'schedule',
      label: 'Quản lý lịch học',
      route: '/admin/schedules',
      description: 'Quản lý lịch học và thời khóa biểu'
    },
    {
      icon: 'class',
      label: 'Quản lý ngành học',
      route: '/admin/majors',
      description: 'Danh sách ngành học'
    },
    {
      icon: 'school',
      label: 'Quản lý giảng viên',
      route: '/admin/instructors',
      description: 'Danh sách giảng viên theo khoa'
    },
    {
      icon: 'article',
      label: 'Quản lý tin tức',
      route: '/admin/news',
      description: 'Quản lý tin tức và thông báo'
    },
    {
      icon: 'analytics',
      label: 'Thống kê Chatbot',
      route: '/admin/chatbot-analytics',
      description: 'Phân tích hiệu suất AI chatbot'
    },
    {
      icon: 'book',
      label: 'Knowledge Base',
      route: '/admin/knowledge-base',
      description: 'Quản lý Q&A cho chatbot'
    },
    {
      icon: 'upload_file',
      label: 'Import/Export',
      route: '/admin/import',
      description: 'Nhập/xuất dữ liệu Excel'
    },
    {
      icon: 'analytics',
      label: 'Thống kê',
      route: '/admin/analytics',
      description: 'Báo cáo và phân tích'
    },
    {
      icon: 'settings',
      label: 'Cài đặt',
      route: '/admin/settings',
      description: 'Cấu hình hệ thống'
    }
  ];

  /**
   * Chuyển dữ liệu người dùng sang định dạng AppShell cần dùng.
   */
  readonly userInfo = computed<AppShellUserInfo | null>(() => {
    const user = this.currentUser();
    if (!user) {
      return null;
    }

    return {
      fullName: user.full_name,
      email: user.email || '',
      role: user.role || 'Administrator',
      code: user.admin?.employee_code || user.student?.student_code || 'ADMIN'
    };
  });

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    // Get current user
    this.authService.currentUser$.subscribe(user => {
      this.currentUser.set(user);
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }

  /**
   * Tạm thời chỉ log ra console cho trung tâm thông báo.
   */
  openNotificationCenter(): void {
    console.info('🔔 Notification center chưa được triển khai.');
  }
}
