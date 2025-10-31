import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MarkdownModule } from 'ngx-markdown';
import { Guide } from '../../../shared/models/guide.model';
import { GuideService } from '../../../core/services/guide';

@Component({
  selector: 'app-guide-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatButtonModule,
    MatIconModule,
    MatListModule,
    MarkdownModule
  ],
  templateUrl: './guide-detail.component.html',
  styleUrl: './guide-detail.component.scss'
})
export class GuideDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private sanitizer = inject(DomSanitizer);
  private guideService = inject(GuideService);

  guide = signal<Guide | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);
  relatedGuides = signal<Guide[]>([]);

  ngOnInit(): void {
    // Listen to route changes to reload guide when navigating between guides
    this.route.params.subscribe(() => {
      this.loadGuide();
    });
  }

  loadGuide(): void {
    const slug = this.route.snapshot.paramMap.get('slug');
    
    if (!slug) {
      this.error.set('Không tìm thấy slug');
      this.loading.set(false);
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.guideService.getGuideBySlug(slug).subscribe({
      next: (guide) => {
        if (guide) {
          this.guide.set(guide);
          this.guideService.incrementViews(guide.id);
          this.loadRelatedGuides(guide.id);
        } else {
          this.error.set('Không tìm thấy tài liệu');
        }
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error loading guide:', err);
        this.error.set('Đã xảy ra lỗi khi tải tài liệu');
        this.loading.set(false);
      }
    });
  }

  loadRelatedGuides(currentGuideId: string): void {
    this.guideService.getRelatedGuides(currentGuideId, 5).subscribe({
      next: (guides) => {
        this.relatedGuides.set(guides);
      },
      error: (err) => {
        console.error('Error loading related guides:', err);
      }
    });
  }

  getSafePdfUrl(url: string): SafeResourceUrl {
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  navigateToRelatedGuide(slug: string): void {
    this.router.navigate(['/guides', slug]).then(() => {
      window.scrollTo(0, 0);
    });
  }

  goBack(): void {
    this.router.navigate(['/']);
  }

  retry(): void {
    this.loadGuide();
  }
}
