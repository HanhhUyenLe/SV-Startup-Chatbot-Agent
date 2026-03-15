import { Component, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';

import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDividerModule } from '@angular/material/divider';
import {
  AppShellComponent,
  AppShellNavItem
} from '@shared/components/app-shell/app-shell.component';

// Public Chatbot
import { PublicChatbotComponent } from '../public-chatbot/public-chatbot.component';

@Component({
  selector: 'app-public-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatDividerModule,
    AppShellComponent,
    PublicChatbotComponent
  ],
  templateUrl: './public-layout.component.html',
  styleUrls: ['./public-layout.component.scss']
})
export class PublicLayoutComponent implements AfterViewInit {
  @ViewChild('scrollContainer') scrollContainer!: ElementRef;
  
  /** Năm hiện tại dùng cho footer. */
  readonly currentYear = new Date().getFullYear();

  /** Dữ liệu thương hiệu hiển thị ở AppShell. */
  readonly brand = {
    title: 'NTT Student Support',
    subtitle: 'Cổng hỗ trợ sinh viên & tân sinh viên'
  };

  /** Navigation chính cho khách truy cập. */
  readonly menuItems: AppShellNavItem[] = [
    { label: 'Trang chủ', route: '/landing-page', icon: 'home' },
    { label: 'Ngành học', route: '/programs', icon: 'school' },
    { label: 'Tuyển sinh', route: '/admission', icon: 'how_to_reg' },
    { label: 'Tin tức', route: '/news', icon: 'article' },
    { label: 'Giới thiệu', route: '/about', icon: 'info' },
    { label: 'Liên hệ', route: '/contact', icon: 'contact_mail' }
  ];

  // Social media links
  socialLinks = [
    { name: 'Facebook', url: 'https://facebook.com/ntt.edu.vn', icon: 'facebook' },
    { name: 'YouTube', url: 'https://youtube.com/@ntt', icon: 'youtube' },
    { name: 'Email', url: 'mailto:support@ntt.edu.vn', icon: 'email' }
  ];


  constructor(private router: Router) {}

  ngAfterViewInit(): void {
    // Component initialized
  }

  /**
   * Navigate to login
   */
  navigateToLogin(): void {
    this.router.navigate(['/auth/login']);
  }

  /**
   * Navigate to register - DISABLED
   * Self-registration disabled. Redirect to login instead.
   */
  navigateToRegister(): void {
    // this.router.navigate(['/auth/register']);
    this.router.navigate(['/auth/login']);
  }

  /**
   * Scroll to top - Target app-shell-content (mat-sidenav-content)
   */
  scrollToTop(): void {
    console.log('🔝 Scroll to top clicked!');
    
    // Priority 1: app-shell-content is the actual scroll container
    const appShellContent = document.querySelector('.app-shell-content') as HTMLElement;
    if (appShellContent) {
      console.log('✅ Found .app-shell-content, current scroll:', appShellContent.scrollTop);
      appShellContent.scrollTo({
        top: 0,
        left: 0,
        behavior: 'smooth'
      });
      return;
    }
    
    // Priority 2: Try mat-sidenav-content (Angular Material's actual class)
    const sidenavContent = document.querySelector('mat-sidenav-content') as HTMLElement;
    if (sidenavContent) {
      console.log('✅ Found mat-sidenav-content, scrolling...');
      sidenavContent.scrollTo({
        top: 0,
        left: 0,
        behavior: 'smooth'
      });
      return;
    }
    
    // Priority 3: Standard fallback
    console.log('⚠️ Using fallback scroll');
    (document.scrollingElement || document.documentElement).scrollTo({
      top: 0,
      left: 0,
      behavior: 'smooth'
    });
  }

  /**
   * Placeholder khi bấm icon thông báo (public chưa có tính năng).
   */
  openNotificationCenter(): void {
    console.info('Thông báo dành cho khách đang được phát triển.');
  }
}
