import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';

// Material imports
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDividerModule } from '@angular/material/divider';

// Public Chatbot
import { PublicChatbotComponent } from '../public-chatbot/public-chatbot.component';

@Component({
  selector: 'app-public-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatSidenavModule,
    MatListModule,
    MatFormFieldModule,
    MatInputModule,
    MatDividerModule,
    PublicChatbotComponent
  ],
  templateUrl: './public-layout.component.html',
  styleUrls: ['./public-layout.component.scss']
})
export class PublicLayoutComponent {
  // Menu state for mobile
  isMobileMenuOpen = false;

  // Current year for footer
  currentYear = new Date().getFullYear();

  // Navigation menu items
  menuItems = [
    { label: 'Trang chủ', route: '/landing-page', icon: 'home' },
    { label: 'Ngành học', route: '/programs', icon: 'school' },
    { label: 'Tuyển sinh', route: '/admission', icon: 'how_to_reg' },
    { label: 'Tin tức', route: '/news', icon: 'article' },
    { label: 'Giới thiệu', route: '/about', icon: 'info' },
    { label: 'Tính năng', route: '/features', icon: 'star' },
    { label: 'Liên hệ', route: '/contact', icon: 'contact_mail' }
  ];

  // Social media links
  socialLinks = [
    { name: 'Facebook', url: 'https://facebook.com/ntt.edu.vn', icon: 'facebook' },
    { name: 'YouTube', url: 'https://youtube.com/@ntt', icon: 'youtube' },
    { name: 'Email', url: 'mailto:support@ntt.edu.vn', icon: 'email' }
  ];

  constructor(private router: Router) {}

  /**
   * Toggle mobile menu
   */
  toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  /**
   * Close mobile menu
   */
  closeMobileMenu(): void {
    this.isMobileMenuOpen = false;
  }

  /**
   * Navigate to login
   */
  navigateToLogin(): void {
    this.router.navigate(['/auth/login']);
    this.closeMobileMenu();
  }

  /**
   * Navigate to register
   */
  navigateToRegister(): void {
    this.router.navigate(['/auth/register']);
    this.closeMobileMenu();
  }

  /**
   * Scroll to top
   */
  scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
