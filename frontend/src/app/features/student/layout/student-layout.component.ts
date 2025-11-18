import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { Observable } from 'rxjs';
import { map, shareReplay } from 'rxjs/operators';

import { AuthService } from '@core/services/auth.service';
import { User } from '@shared/models/user.model';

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
    MatSidenavModule,
    MatToolbarModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatBadgeModule,
    MatDividerModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './student-layout.component.html',
  styleUrls: ['./student-layout.component.scss']
})
export class StudentLayoutComponent implements OnInit {
  private breakpointObserver = inject(BreakpointObserver);
  private authService = inject(AuthService);
  private router = inject(Router);

  currentUser: User | null = null;
  notificationCount = 0; // Will be updated from notification service later
  isLoadingUser = true;

  /**
   * Check if current screen is mobile/handset
   * Used to toggle sidebar behavior (overlay vs side)
   */
  isHandset$: Observable<boolean> = this.breakpointObserver
    .observe([Breakpoints.Handset])
    .pipe(
      map(result => result.matches),
      shareReplay()
    );

  /**
   * Navigation menu items for sidebar
   */
  menuItems = [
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
      label: 'Student Portal',
      route: '/student/portal',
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

  ngOnInit(): void {
    this.loadCurrentUser();
    // TODO: Load notification count from service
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

    this.isLoadingUser = true;

    // Thử lấy user từ cache trước (nhanh hơn)
    const cachedUser = this.authService.getCurrentUser();
    if (cachedUser) {
      this.currentUser = cachedUser;
      this.isLoadingUser = false;
      console.log('✅ Loaded user from cache:', cachedUser.email);
    }

    // Sau đó refresh từ API để đảm bảo data mới nhất
    this.authService.fetchCurrentUser().subscribe({
      next: (response) => {
        if (response.data) {
          this.currentUser = response.data;
          console.log('✅ Refreshed user from API:', response.data.email);
        }
        this.isLoadingUser = false;
      },
      error: (error: any) => {
        console.error('❌ Failed to load user from API:', error);
        this.isLoadingUser = false;
        
        // If we have cached user, use it
        if (cachedUser) {
          console.log('ℹ️ Using cached user instead');
          this.currentUser = cachedUser;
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
   * Get user initials for avatar fallback
   * Returns first letter of last name
   */
  getUserInitials(): string {
    if (!this.currentUser?.full_name) return 'U';
    const names = this.currentUser.full_name.split(' ');
    return names[names.length - 1].charAt(0).toUpperCase();
  }

  /**
   * Get user photo URL with fallback to default avatar
   */
  getPhotoUrl(): string {
    if (this.currentUser?.student?.photo_url) {
      // If photo_url is relative, prepend API base URL
      const photoUrl = this.currentUser.student.photo_url;
      if (photoUrl.startsWith('http')) {
        return photoUrl;
      }
      return `http://localhost:3000${photoUrl}`;
    }
    return '/assets/images/default-avatar.svg';
  }

  /**
   * Get student code for display
   */
  getStudentCode(): string {
    return this.currentUser?.student?.student_code || 'N/A';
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
    // this.router.navigate(['/student/notifications']);
    console.log('Notifications feature coming soon!');
  }
}
