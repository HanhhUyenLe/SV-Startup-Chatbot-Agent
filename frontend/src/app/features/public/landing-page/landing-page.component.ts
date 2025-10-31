import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatToolbarModule } from '@angular/material/toolbar';
import { GuideService } from '../../../core/services/guide';
import { Guide } from '../../../shared/models/guide.model';
import { ChatbotWidget } from '../chatbot-widget/chatbot-widget';

@Component({
  selector: 'app-landing-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatToolbarModule,
    ChatbotWidget
  ],
  templateUrl: './landing-page.component.html',
  styleUrl: './landing-page.component.scss'
})
export class LandingPageComponent implements OnInit {
  private router = inject(Router);
  private guideService = inject(GuideService);

  // Danh sách guides theo section
  enrollmentGuides: Guide[] = [];
  academicGuides: Guide[] = [];
  procedureGuides: Guide[] = [];
  usefulGuides: Guide[] = [];

  // Trạng thái mở/đóng của các section (mặc định là mở)
  enrollmentExpanded = signal(true);
  academicExpanded = signal(true);
  proceduresExpanded = signal(true);
  usefulExpanded = signal(true);

  ngOnInit(): void {
    this.loadGuides();
  }

  loadGuides(): void {
    // Load guides cho từng section
    this.guideService.getGuidesBySection('enrollment').subscribe({
      next: (guides) => this.enrollmentGuides = guides
    });

    this.guideService.getGuidesBySection('academic').subscribe({
      next: (guides) => this.academicGuides = guides
    });

    this.guideService.getGuidesBySection('procedures').subscribe({
      next: (guides) => this.procedureGuides = guides
    });

    this.guideService.getGuidesBySection('useful').subscribe({
      next: (guides) => this.usefulGuides = guides
    });
  }

  navigateToGuide(slug: string): void {
    this.router.navigate(['/guides', slug]);
  }

  // Toggle section mở/đóng
  toggleSection(section: 'enrollment' | 'academic' | 'procedures' | 'useful'): void {
    switch(section) {
      case 'enrollment':
        this.enrollmentExpanded.update(v => !v);
        break;
      case 'academic':
        this.academicExpanded.update(v => !v);
        break;
      case 'procedures':
        this.proceduresExpanded.update(v => !v);
        break;
      case 'useful':
        this.usefulExpanded.update(v => !v);
        break;
    }
  }

  goToLogin(): void {
    this.router.navigate(['/auth/login']);
  }

  goToAdmission(): void {
    window.open('https://tuyensinh.ntt.edu.vn', '_blank');
  }

  goToCareer(): void {
    window.open('https://vieclam.ntt.edu.vn', '_blank');
  }
}
