import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

import { NewsService } from '@core/services/news.service';
import { News, NewsAuthor } from '@shared/models/news.model';
import { environment } from '../../../../environments/environment';

/**
 * News List Component
 * 
 * Hiển thị danh sách tin tức/thông báo với:
 * - Card layout responsive
 * - Search functionality
 * - Category filter
 * - Pagination
 * - Thumbnail images
 * - Excerpt preview
 */
@Component({
  selector: 'app-news-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatChipsModule,
    MatPaginatorModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './news-list.component.html',
  styleUrls: ['./news-list.component.scss']
})
export class NewsListComponent implements OnInit {
  private newsService = inject(NewsService);

  // Signals for reactive state
  newsList = signal<News[]>([]);
  filteredNews = signal<News[]>([]);
  paginatedNews = signal<News[]>([]);
  isLoading = signal<boolean>(false);
  error = signal<string | null>(null);

  // Pagination
  totalItems = signal<number>(0);
  pageSize = 9;
  pageIndex = 0;

  // Filters
  searchControl = new FormControl('');
  selectedCategory = signal<string>('all');

  // Categories
  categories = [
    { value: 'all', label: 'Tất cả' },
    { value: 'announcement', label: 'Thông báo' },
    { value: 'event', label: 'Sự kiện' },
    { value: 'news', label: 'Tin tức' },
    { value: 'academic', label: 'Học tập' },
    { value: 'admission', label: 'Tuyển sinh' }
  ];

  ngOnInit(): void {
    this.loadNews();
    this.setupSearchFilter();
  }

  /**
   * Load news from API
   */
  loadNews(): void {
    this.isLoading.set(true);
    this.error.set(null);

    this.newsService.getNews().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.newsList.set(response.data as News[]);
          this.applyFilters();
        }
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading news:', error);
        this.error.set('Không thể tải tin tức. Vui lòng thử lại sau.');
        this.isLoading.set(false);
      }
    });
  }

  /**
   * Setup search filter with debounce
   */
  private setupSearchFilter(): void {
    this.searchControl.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged()
      )
      .subscribe(() => {
        this.applyFilters();
      });
  }

  /**
   * Apply search and category filters
   */
  applyFilters(): void {
    let filtered = this.newsList();

    // Category filter
    if (this.selectedCategory() !== 'all') {
      filtered = filtered.filter(news => news.category === this.selectedCategory());
    }

    // Search filter
    const searchTerm = this.searchControl.value?.toLowerCase().trim();
    if (searchTerm) {
      filtered = filtered.filter(news =>
        news.title.toLowerCase().includes(searchTerm) ||
        (news.content?.toLowerCase().includes(searchTerm) ?? false)
      );
    }

    this.filteredNews.set(filtered);
    this.totalItems.set(filtered.length);
    this.pageIndex = 0; // Reset to first page
    this.updatePaginatedNews();
  }

  /**
   * Update paginated news based on current page
   */
  private updatePaginatedNews(): void {
    const startIndex = this.pageIndex * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    const paginated = this.filteredNews().slice(startIndex, endIndex);
    this.paginatedNews.set(paginated);
  }

  /**
   * Handle page change event
   */
  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.updatePaginatedNews();
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /**
   * Handle category change
   */
  onCategoryChange(category: string): void {
    this.selectedCategory.set(category);
    this.applyFilters();
  }

  /**
   * Clear search and filters
   */
  clearFilters(): void {
    this.searchControl.setValue('');
    this.selectedCategory.set('all');
    this.applyFilters();
  }

  /**
   * Get category label
   */
  getCategoryLabel(category: string): string {
    return this.categories.find(c => c.value === category)?.label || category;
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
   * Format date to Vietnamese
   */
  formatDate(date?: string | Date | null): string {
    if (!date) {
      return 'Đang cập nhật';
    }
    const d = new Date(date);
    return d.toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  /**
   * Get excerpt from content
   */
  getExcerpt(news: News): string {
    // Check if content exists
    if (!news.content) {
      return 'Nội dung đang được cập nhật...';
    }
    
    // Truncate content to 150 characters
    const plainText = news.content.replace(/<[^>]*>/g, '').trim();
    return plainText.length > 150 
      ? plainText.substring(0, 150) + '...' 
      : plainText;
  }

  /**
   * Get thumbnail URL or default image
   */
  getThumbnail(news: News): string {
    const thumb = news.thumbnail_url || news.cover_image_url || (news as any).image_url || '';
    if (!thumb) {
      return '/assets/images/news-placeholder.svg';
    }
    if (/^https?:\/\//i.test(thumb) || thumb.startsWith('data:')) {
      return thumb;
    }
    return `${environment.apiUrl}${thumb.startsWith('/') ? '' : '/'}${thumb}`;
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

  getViewCount(news: News): number {
    return news.view_count ?? 0;
  }
}
