import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { MarkdownModule } from 'ngx-markdown';

import { NewsService } from '@core/services/news.service';
import { News, NewsAuthor } from '@shared/models/news.model';

/**
 * News Detail Component
 * 
 * Chi tiết tin tức với:
 * - Full content với Markdown rendering
 * - Author info
 * - Published date
 * - View count
 * - Category badge
 * - Back navigation
 */
@Component({
  selector: 'app-news-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatDividerModule,
    MarkdownModule
  ],
  templateUrl: './news-detail.component.html',
  styleUrls: ['./news-detail.component.scss']
})
export class NewsDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private newsService = inject(NewsService);

  // Signals
  news = signal<News | null>(null);
  isLoading = signal<boolean>(false);
  error = signal<string | null>(null);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadNewsDetail(parseInt(id, 10));
    } else {
      this.error.set('ID tin tức không hợp lệ');
    }
  }

  /**
   * Load news detail from API
   */
  loadNewsDetail(id: number): void {
    this.isLoading.set(true);
    this.error.set(null);

    this.newsService.getNewsById(id).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.news.set(response.data as News);
        } else {
          this.error.set('Không tìm thấy tin tức');
        }
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading news detail:', error);
        this.error.set('Không thể tải tin tức. Vui lòng thử lại sau.');
        this.isLoading.set(false);
      }
    });
  }

  /**
   * Go back to news list
   */
  goBack(): void {
    this.router.navigate(['/student/news']);
  }

  /**
   * Format date to Vietnamese
   */
  formatDate(date?: string | Date | null): string {
    if (!date) {
      return 'Đang cập nhật';
    }
    const d = new Date(date);
    return d.toLocaleDateString('vi-VN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  /**
   * Get category label
   */
  getCategoryLabel(category: string): string {
    const categories: { [key: string]: string } = {
      announcement: 'Thông báo',
      event: 'Sự kiện',
      news: 'Tin tức',
      academic: 'Học tập',
      admission: 'Tuyển sinh'
    };
    return categories[category] || category;
  }

  /**
   * Get category color
   */
  getCategoryColor(category: string): string {
    const colors: { [key: string]: string } = {
      announcement: 'warn',
      event: 'accent',
      news: 'primary',
      academic: 'primary',
      admission: 'accent'
    };
    return colors[category] || 'primary';
  }

  /**
   * Get image URL or default
   */
  getImageUrl(news: News): string {
    return (
      news.thumbnail_url ||
      news.cover_image_url ||
      '/assets/images/news-placeholder.svg'
    );
  }

  getAuthorName(author?: string | NewsAuthor | null): string {
    if (!author) {
      return 'Phòng Truyền thông';
    }
    if (typeof author === 'string') {
      return author;
    }
    return author.full_name || 'Phòng Truyền thông';
  }

  getViewCount(news: News | null): number {
    return news?.view_count ?? 0;
  }
}
