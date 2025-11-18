import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from '@core/services/auth.service';
import { User } from '@shared/models/user.model';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatSidenavModule,
    MatToolbarModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatDividerModule
  ],
  templateUrl: './admin-layout.html',
  styleUrls: ['./admin-layout.scss']
})
export class AdminLayout {
  isSidenavOpen = signal(true);
  currentUser = signal<User | null>(null);

  menuItems = [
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

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    // Get current user
    this.authService.currentUser$.subscribe(user => {
      this.currentUser.set(user);
    });
  }

  toggleSidenav(): void {
    this.isSidenavOpen.set(!this.isSidenavOpen());
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }

  navigateToProfile(): void {
    this.router.navigate(['/admin/profile']);
  }

  getUserInitials(): string {
    const user = this.currentUser();
    if (!user || !user.full_name) return 'AD';
    
    const names = user.full_name.split(' ');
    if (names.length >= 2) {
      return (names[0][0] + names[names.length - 1][0]).toUpperCase();
    }
    return user.full_name.substring(0, 2).toUpperCase();
  }
}
