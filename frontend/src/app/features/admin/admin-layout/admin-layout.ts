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
      icon: 'article',
      label: 'Quản lý tin tức',
      route: '/admin/news',
      description: 'Quản lý tin tức và thông báo'
    },
    {
      icon: 'school',
      label: 'Quản lý ngành học',
      route: '/admin/majors',
      description: 'Danh sách ngành học'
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
