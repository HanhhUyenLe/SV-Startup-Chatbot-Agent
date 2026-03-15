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
 * Instructor Layout Component
 * 
 * Main layout wrapper cho instructor features
 */
@Component({
  selector: 'app-instructor-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    AppShellComponent,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="instructor-layout">
      @if (isLoadingUser()) {
        <div class="loading-container">
          <mat-spinner diameter="40"></mat-spinner>
        </div>
      } @else {
        <app-shell
          [brand]="brand"
          [navigation]="menuItems"
          [user]="userInfo()"
          (logout)="onLogout()">
          <router-outlet></router-outlet>
        </app-shell>
      }
    </div>
  `,
  styles: [`
    .instructor-layout {
      width: 100%;
      height: 100vh;
    }

    .loading-container {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 100vh;
    }
  `]
})
export class InstructorLayoutComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);

  currentUser = signal<User | null>(null);
  isLoadingUser = signal(true);

  brand = {
    title: 'NTT Instructor',
    subtitle: 'Giảng viên - NTT'
  };

  /**
   * Navigation menu items for instructor
   */
  menuItems: AppShellNavItem[] = [
    {
      icon: 'dashboard',
      label: 'Trang chủ',
      route: '/instructor/dashboard',
      badge: null
    },
    {
      icon: 'fact_check',
      label: 'Điểm danh',
      route: '/instructor/attendance',
      badge: null
    },
    {
      icon: 'grade',
      label: 'Quản lý điểm',
      route: '/instructor/grades',
      badge: null
    },
    {
      icon: 'schedule',
      label: 'Lịch giảng dạy',
      route: '/instructor/schedule',
      badge: null
    },
    {
      icon: 'people',
      label: 'Sinh viên',
      route: '/instructor/students',
      badge: null
    }
  ];

  /**
   * User info for header display
   */
  userInfo = computed(() => {
    const user = this.currentUser();
    if (!user) return null;

    return {
      fullName: user.full_name || user.email,
      email: user.email,
      avatarUrl: undefined,
      role: 'Giảng viên'
    } as AppShellUserInfo;
  });

  ngOnInit(): void {
    this.loadCurrentUser();
  }

  /**
   * Load current user from auth service
   */
  private loadCurrentUser(): void {
    this.isLoadingUser.set(true);
    
    const user = this.authService.getCurrentUser();
    if (user) {
      this.currentUser.set(user);
      this.isLoadingUser.set(false);
    } else {
      // Fetch from API if not in memory
      this.authService.fetchCurrentUser().subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.currentUser.set(response.data);
          }
          this.isLoadingUser.set(false);
        },
        error: () => {
          this.isLoadingUser.set(false);
          this.router.navigate(['/auth/login']);
        }
      });
    }
  }

  /**
   * Handle logout
   */
  onLogout(): void {
    if (confirm('Bạn có chắc chắn muốn đăng xuất?')) {
      this.authService.logout();
    }
  }
}
