import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, computed, inject, signal } from '@angular/core';
import { RouterModule } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatRippleModule } from '@angular/material/core';
import { map, shareReplay } from 'rxjs';
import { ThemeService } from '@core/services/theme.service';

export interface AppShellNavItem {
  icon: string;
  label: string;
  route: string;
  badge?: number | string | null;
  description?: string;
}

export interface AppShellUserInfo {
  fullName: string;
  email?: string;
  avatarUrl?: string;
  role?: string;
  code?: string;
}

/**
 * Thành phần shell tái sử dụng để gom top bar, thanh điều hướng và khu vực chính.
 * Cho phép truyền dữ liệu thương hiệu, menu, thông báo và thông tin người dùng để tái dùng cho admin/student/public.
 */
@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatSidenavModule,
    MatToolbarModule,
    MatIconModule,
    MatListModule,
    MatButtonModule,
    MatMenuModule,
    MatBadgeModule,
    MatDividerModule,
    MatTooltipModule,
    MatRippleModule
  ],
  templateUrl: './app-shell.component.html',
  styleUrls: ['./app-shell.component.scss']
})
export class AppShellComponent {
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly themeService = inject(ThemeService);

  @Input() brand = {
    title: 'NTT Platform',
    subtitle: 'Student support'
  };

  @Input() navigation: AppShellNavItem[] = [];
  @Input() user?: AppShellUserInfo | null;
  // Tắt thông báo và dark-mode toggle theo yêu cầu
  @Input() stickyHeader = true;
  @Input() showThemeToggle = false;
  @Input() showNotifications = false;
  @Input() showUserMenu = true;
  @Input() showLogoutButton = true;

  @Output() logout = new EventEmitter<void>();
  @Output() notificationClick = new EventEmitter<void>();
  @Output() menuToggle = new EventEmitter<boolean>();

  readonly theme = this.themeService.theme;

  readonly isHandset$ = this.breakpointObserver
    .observe([Breakpoints.Handset])
    .pipe(
      map(result => result.matches),
      shareReplay()
    );

  readonly sidenavOpened = signal(true);

  /**
   * Tạo ký tự viết tắt cho avatar khi không có ảnh.
   */
  readonly userInitials = computed(() => {
    if (!this.user?.fullName) {
      return 'NT';
    }
    const tokens = this.user.fullName.trim().split(' ');
    if (tokens.length === 1) {
      return tokens[0].slice(0, 2).toUpperCase();
    }
    return `${tokens[0][0]}${tokens[tokens.length - 1][0]}`.toUpperCase();
  });

  /**
   * Đổi theme sáng/tối thông qua ThemeService.
   */
  toggleTheme(): void {
    // Theme toggle bị vô hiệu hóa
  }

  /**
   * Bắn sự kiện đăng xuất ra bên ngoài.
   */
  onLogout(): void {
    this.logout.emit();
  }

  /**
   * Bắn sự kiện mở trung tâm thông báo.
   */
  onNotificationClick(): void {
    // Notification bị vô hiệu hóa
  }

  /**
   * Điều khiển trạng thái mở/đóng menu trái cho cả mobile và desktop.
   */
  toggleMenu(forced?: boolean): void {
    if (typeof forced === 'boolean') {
      this.sidenavOpened.set(forced);
      this.menuToggle.emit(this.sidenavOpened());
      return;
    }
    this.sidenavOpened.set(!this.sidenavOpened());
    this.menuToggle.emit(this.sidenavOpened());
  }
}
