import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { catchError, finalize, of } from 'rxjs';
import { PublicService } from '../../../core/services/public.service';
import { News, NewsCategory, NewsAuthor } from '../../../shared/models/news.model';

interface CategoryOption {
  value: 'all' | NewsCategory;
  label: string;
  icon: string;
  color: string;
}

@Component({
  selector: 'app-news',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatPaginatorModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  templateUrl: './news.component.html',
  styleUrls: ['./news.component.scss']
})
export class NewsComponent implements OnInit {
  private publicService = inject(PublicService);
  private snackBar = inject(MatSnackBar);

  readonly pageSizeOptions = [6, 12, 24];

  // UI State
  readonly isLoading = signal(true);
  readonly isFeaturedLoading = signal(true);
  readonly error = signal<string | null>(null);
  readonly featuredError = signal<string | null>(null);

  // Data signals
  readonly articles = signal<News[]>([]);
  readonly featuredArticles = signal<News[]>([]);
  readonly totalArticles = signal(0);
  readonly pageIndex = signal(0);
  readonly pageSize = signal(6);
  readonly selectedCategory = signal<'all' | NewsCategory>('all');

  readonly categories: CategoryOption[] = [
    { value: 'all', label: 'Tất cả', icon: 'grid_view', color: '#667eea' },
    { value: 'event', label: 'Sự kiện', icon: 'event', color: '#4A90E2' },
    { value: 'academic', label: 'Học thuật', icon: 'menu_book', color: '#2ecc71' },
    { value: 'admission', label: 'Tuyển sinh', icon: 'school', color: '#e91e63' },
    { value: 'announcement', label: 'Thông báo', icon: 'campaign', color: '#f39c12' },
    { value: 'other', label: 'Khác', icon: 'auto_stories', color: '#9b59b6' }
  ];

  readonly heroStats = computed(() => {
    const total = this.totalArticles();
    const featured = this.featuredArticles().length;
    return [
      { label: 'Tin đang hiển thị', value: total > 0 ? total.toString() : '0' },
      { label: 'Tin nổi bật', value: featured > 0 ? featured.toString() : '0' },
      { label: 'Danh mục', value: (this.categories.length - 1).toString() }
    ];
  });

  ngOnInit(): void {
    this.loadFeaturedArticles();
    this.loadArticles();
  }

  selectCategory(category: 'all' | NewsCategory): void {
    if (this.selectedCategory() === category) {
      return;
    }
    this.selectedCategory.set(category);
    this.pageIndex.set(0);
    this.loadArticles();
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
    this.loadArticles();
    window.scrollTo({ top: 400, behavior: 'smooth' });
  }

  getCategoryInfo(category: string): CategoryOption {
    return this.categories.find(cat => cat.value === category) || this.categories[0];
  }

  formatDate(date: string): string {
    if (!date) {
      return 'Đang cập nhật';
    }
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(new Date(date));
  }

  formatViews(views?: number): string {
    if (!views && views !== 0) {
      return '0';
    }
    if (views >= 1000) {
      return `${(views / 1000).toFixed(1)}K`;
    }
    return views.toString();
  }

  notifyComingSoon(): void {
    this.snackBar.open('Trang chi tiết tin tức sẽ sớm được cập nhật.', 'Đóng', {
      duration: 3000,
      panelClass: ['info-snackbar']
    });
  }

  loadArticles(): void {
    this.isLoading.set(true);
    this.error.set(null);

    const params: Record<string, number | string | boolean> = {
      page: this.pageIndex() + 1,
      limit: this.pageSize()
    };

    const selectedCategory = this.selectedCategory();
    if (selectedCategory !== 'all') {
      params['category'] = selectedCategory;
    }

    this.publicService
      .getNewsList(params)
      .pipe(
        catchError(error => {
          console.error('Load news error:', error);
          this.error.set('Không thể tải danh sách tin tức. Vui lòng thử lại sau.');
          this.articles.set([]);
          this.totalArticles.set(0);
          return of(null);
        }),
        finalize(() => this.isLoading.set(false))
      )
      .subscribe(response => {
        if (!response) {
          return;
        }

        this.articles.set(response.news ?? []);
        const pagination = response.pagination;
        if (pagination) {
          this.totalArticles.set(pagination.total ?? 0);
          this.pageIndex.set(Math.max((pagination.page ?? 1) - 1, 0));
          this.pageSize.set(pagination.limit ?? this.pageSize());
        } else {
          this.totalArticles.set(response.news?.length ?? 0);
        }

        if (!this.featuredArticles().length && response.news?.length) {
          this.featuredArticles.set(response.news.slice(0, 3));
        }
      });
  }

  loadFeaturedArticles(): void {
    this.isFeaturedLoading.set(true);
    this.featuredError.set(null);

    this.publicService
      .getNewsList({ limit: 3, is_featured: true })
      .pipe(
        catchError(error => {
          console.error('Load featured news error:', error);
          this.featuredError.set('Không thể tải tin nổi bật.');
          this.featuredArticles.set([]);
          return of(null);
        }),
        finalize(() => this.isFeaturedLoading.set(false))
      )
      .subscribe(response => {
        if (!response || !response.news?.length) {
          return;
        }
        this.featuredArticles.set(response.news);
      });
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
}
