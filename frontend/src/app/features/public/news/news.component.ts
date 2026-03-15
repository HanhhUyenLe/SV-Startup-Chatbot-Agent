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

  private readonly fallbackNews: News[] = [
    {
      id: 1,
      title: 'NTT Student ra mắt hệ sinh thái học tập thông minh',
      category: 'academic',
      summary: 'Phiên bản mới của nền tảng NTT Student tích hợp AI hỗ trợ học tập và quản lý thời khóa biểu thông minh.',
      content: 'NTT Student chính thức ra mắt phiên bản mới với giao diện hiện đại, tích hợp AI cố vấn học tập, hệ thống quản lý học vụ đồng bộ và trải nghiệm đa nền tảng.',
      thumbnail_url: 'https://images.unsplash.com/photo-1522071901873-411886a10004?auto=format&fit=crop&w=1200&q=80',
      author: 'Phòng Truyền thông',
      published_at: new Date().toISOString(),
      view_count: 1204,
      is_featured: true,
      tags: ['Nền tảng số', 'AI', 'Học tập thông minh']
    },
    {
      id: 2,
      title: 'Thêm 5 chương trình đào tạo đạt chuẩn quốc tế AUN-QA',
      category: 'academic',
      summary: 'NTT University vừa nhận chứng nhận AUN-QA cho 5 chương trình đào tạo trọng điểm.',
      content: 'Hội đồng kiểm định AUN-QA đã công nhận thêm 5 chương trình đào tạo của NTT University đạt chuẩn chất lượng khu vực ASEAN, nâng tổng số chương trình được kiểm định lên 12.',
      thumbnail_url: 'https://tqa.iuh.edu.vn/wp-content/uploads/2023/12/10ba786b9e33366d6f22-1024x682.jpg',
      author: 'Ban Đảm bảo chất lượng',
      published_at: new Date(Date.now() - 86400000).toISOString(),
      view_count: 986,
      is_featured: false,
      tags: ['Kiểm định chất lượng', 'AUN-QA']
    },
    {
      id: 3,
      title: 'Sinh viên NTT đạt giải Nhất Hackathon quốc tế 2025',
      category: 'event',
      summary: 'Đội tuyển NTT FutureTech đã xuất sắc vượt qua 120 đội thi để giành giải cao nhất.',
      content: 'Với dự án nền tảng hỗ trợ y tế từ xa, đội tuyển NTT FutureTech đã giành giải Nhất tại Hackathon quốc tế 2025 tổ chức tại Singapore.',
      thumbnail_url: 'https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?auto=format&fit=crop&w=1200&q=80',
      author: 'Phòng Công tác Sinh viên',
      published_at: new Date(Date.now() - 259200000).toISOString(),
      view_count: 1520,
      is_featured: true,
      tags: ['Hackathon', 'Sinh viên', 'Khoa CNTT']
    }
  ];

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

  formatDate(date?: string | null): string {
    if (!date) {
      return 'Đang cập nhật';
    }
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(new Date(date));
  }

  getArticleBackgroundImage(article: News): string {
    const imageUrl = article.cover_image_url ?? article.thumbnail_url ?? '';
    return imageUrl ? `url(${imageUrl})` : 'none';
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
        if (!response || !response.news?.length) {
          this.articles.set(this.fallbackNews);
          this.totalArticles.set(this.fallbackNews.length);
          if (!this.featuredArticles().length) {
            this.featuredArticles.set(this.fallbackNews.slice(0, 3));
          }
          return;
        }

        const normalizedNews = response.news.map(item => this.normalizeNews(item));

        this.articles.set(normalizedNews);
        const pagination = response.pagination;
        if (pagination) {
          this.totalArticles.set(pagination.total ?? normalizedNews.length);
          this.pageIndex.set(Math.max((pagination.page ?? 1) - 1, 0));
          this.pageSize.set(pagination.limit ?? this.pageSize());
        } else {
          this.totalArticles.set(normalizedNews.length);
        }

        if (!this.featuredArticles().length && normalizedNews.length) {
          this.featuredArticles.set(normalizedNews.slice(0, 3));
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
          if (!this.featuredArticles().length) {
            this.featuredArticles.set(this.fallbackNews.slice(0, 3));
          }
          return;
        }
        this.featuredArticles.set(response.news.map(item => this.normalizeNews(item)));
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

  private normalizeNews(raw: any): News {
    return {
      id: raw?.id ?? crypto.randomUUID(),
      title: raw?.title ?? 'Tin tức NTT University',
      slug: raw?.slug,
      category: this.normalizeCategory(raw?.category),
      summary: raw?.summary ?? raw?.description ?? '',
      content: raw?.content ?? raw?.body ?? '',
      thumbnail_url: raw?.thumbnail_url ?? raw?.cover_image_url ?? raw?.image_url ?? '',
      cover_image_url: raw?.cover_image_url ?? raw?.thumbnail_url ?? raw?.image_url ?? '',
      author: raw?.author ?? raw?.author_name ?? 'Phòng Truyền thông',
      published_at: raw?.published_at ?? raw?.created_at ?? new Date().toISOString(),
      created_at: raw?.created_at ?? new Date().toISOString(),
      updated_at: raw?.updated_at ?? raw?.created_at ?? new Date().toISOString(),
      view_count: raw?.view_count ?? raw?.views ?? 0,
      is_featured: raw?.is_featured ?? false,
      tags: raw?.tags ?? []
    };
  }

  private normalizeCategory(category: string | null | undefined): NewsCategory {
    if (!category) {
      return 'other';
    }

    const normalized = category.toString().toLowerCase();

    if (['event', 'academic', 'admission', 'announcement', 'other'].includes(normalized)) {
      return normalized as NewsCategory;
    }

    switch (normalized) {
      case 'events':
      case 'sukien':
        return 'event';
      case 'hoc-thuat':
      case 'academic-news':
        return 'academic';
      case 'tuyen-sinh':
      case 'admissions':
        return 'admission';
      case 'thong-bao':
      case 'announcement-news':
        return 'announcement';
      default:
        return 'other';
    }
  }
}
