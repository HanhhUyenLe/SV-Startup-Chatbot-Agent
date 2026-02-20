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
      icon: 'event',
      label: 'Quản lý sự kiện',
      route: '/admin/events',
      description: 'Tạo và theo dõi sự kiện'
    },
    {
      icon: 'event_available',
      label: 'Đăng ký sự kiện',
      route: '/admin/events/registrations',
      description: 'Xem và duyệt đăng ký sự kiện'
    },
    {
      icon: 'workspace_premium',
      label: 'Quản lý học bổng',
      route: '/admin/scholarships',
      description: 'Tạo/sửa học bổng và suất cấp'
    },
    {
      icon: 'inventory_2',
      label: 'Đơn học bổng',
      route: '/admin/scholarships/applications',
      description: 'Duyệt đơn học bổng'
    },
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
