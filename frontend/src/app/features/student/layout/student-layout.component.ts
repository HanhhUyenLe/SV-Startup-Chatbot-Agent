import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { AuthService } from '@core/services/auth.service';
import { User } from '@shared/models/user.model';
import {
  AppShellComponent,
  AppShellNavItem,
  AppShellUserInfo
} from '@shared/components/app-shell/app-shell.component';

/**
 * Student Layout Component
 * 
 * Main layout wrapper cho student features với:
 * - Sidebar navigation (desktop) / Hamburger menu (mobile)
 * - Top toolbar với user menu & notifications
 * - Router outlet cho child components
 * - Responsive design cho mobile/tablet/desktop
 */
@Component({
  selector: 'app-student-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    AppShellComponent,
    MatProgressSpinnerModule
  ],
  templateUrl: './student-layout.component.html',
  styleUrls: ['./student-layout.component.scss']
})
export class StudentLayoutComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);

  currentUser = signal<User | null>(null);
  isLoadingUser = signal(true);

  brand = {
    title: 'NTT Student',
    subtitle: 'Student Support Platform'
  };

  /**
   * Navigation menu items for sidebar
   */
  menuItems: AppShellNavItem[] = [
    {
      icon: 'home',
      label: 'Trang chủ',
      route: '/student/home',
      badge: null
    },
    {
      icon: 'chat',
      label: 'Trò chuyện',
      route: '/student/chat',
      badge: null
    },
    {
      icon: 'dashboard',
      label: 'Thống kê điểm danh',
      route: '/student/attendance',
      badge: null
    },
    {
      icon: 'dashboard',
      label: 'Kết quả học tập',
      route: '/student/grades',
      badge: null
    },
    {
      icon: 'library_books',
      label: 'Thư viện',
      route: '/student/resources',
      badge: null
    },
    {
      icon: 'article',
      label: 'Tin tức',
      route: '/student/news',
      badge: null // Will be updated with unread count
    },
    {
      icon: 'event_note',
      label: 'Lịch thi',
      route: '/student/exams/list',
      badge: null
    },
    {
      icon: 'school',
      label: 'Học bổng',
      route: '/student/scholarships',
      badge: null
    },
    {
      icon: 'event',
      label: 'Sự kiện',
      route: '/student/events',
      badge: null
    },
    {
      icon: 'person',
      label: 'Hồ sơ',
      route: '/student/profile',
      badge: null
    },
    {
      icon: 'settings',
      label: 'Cài đặt',
      route: '/student/settings',
      badge: null
    }
  ];

  /**
   * Chuẩn hóa dữ liệu người dùng để đổ vào AppShell.
   */
  readonly userInfo = computed<AppShellUserInfo | null>(() => {
    const user = this.currentUser();
    if (!user) {
      return null;
    }

    return {
      fullName: user.full_name,
      email: user.email,
      avatarUrl: this.getPhotoUrl(user),
      role: this.getStatusLabel(user.student?.status || 'active'),
      code: user.student?.student_code
    };
  });

  ngOnInit(): void {
    this.loadCurrentUser();
  }

  /**
   * Load current logged-in user data
   * Only fetches from API if authenticated to avoid unnecessary 401 errors
   */
  loadCurrentUser(): void {
    // Kiểm tra auth trước khi gọi API
    if (!this.authService.isAuthenticated()) {
      console.warn('⚠️ User not authenticated, redirecting to login');
      this.router.navigate(['/auth/login']);
      return;
    }

    this.isLoadingUser.set(true);

    // Thử lấy user từ cache trước (nhanh hơn)
    const cachedUser = this.authService.getCurrentUser();
    if (cachedUser) {
      this.currentUser.set(cachedUser);
      this.isLoadingUser.set(false);
      console.log('✅ Loaded user from cache:', cachedUser.email);
    }

    // Sau đó refresh từ API để đảm bảo data mới nhất
    this.authService.fetchCurrentUser().subscribe({
      next: (response) => {
        if (response.data) {
          this.currentUser.set(response.data);
          console.log('✅ Refreshed user from API:', response.data.email);
        }
        this.isLoadingUser.set(false);
      },
      error: (error: any) => {
        console.error('❌ Failed to load user from API:', error);
        this.isLoadingUser.set(false);
        
        // If we have cached user, use it
        if (cachedUser) {
          console.log('ℹ️ Using cached user instead');
          this.currentUser.set(cachedUser);
        }
        // ErrorInterceptor đã handle 401 logout tự động
      }
    });
  }

  /**
   * Handle user logout
   */
  logout(): void {
    if (confirm('Bạn có chắc chắn muốn đăng xuất?')) {
      this.authService.logout();
    }
  }

  /**
   * Get student status label in Vietnamese
   */
  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'active': 'Đang học',
      'inactive': 'Nghỉ học',
      'graduated': 'Đã tốt nghiệp',
      'suspended': 'Bị đình chỉ'
    };
    return labels[status] || status;
  }

  /**
   * Navigate to notifications page
   * TODO: Implement when notifications feature is ready
   */
  goToNotifications(): void {
    console.log('Notifications feature coming soon!');
  }

  private getPhotoUrl(user: User): string | undefined {
    const photoUrl = user.student?.photo_url;
    if (!photoUrl) {
      return undefined;
    }

    if (photoUrl.startsWith('http')) {
      return photoUrl;
    }

    return `http://localhost:3000${photoUrl}`;
  }
}
