import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

// Material imports
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';

// Services
import { HttpClient } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';
import { environment } from '../../../../environments/environment';

// Models
interface News {
  id: number;
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  category: 'academic' | 'event' | 'admission' | 'general' | 'announcement';
  status: 'draft' | 'published' | 'archived';
  author_id: number;
  view_count: number;
  published_at?: Date;
  created_at: Date;
  updated_at: Date;
  author?: {
    full_name: string;
    email: string;
  };
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  meta?: {
    pagination?: {
      total: number;
      page: number;
      limit: number;
      total_pages: number;
    };
  };
}

@Component({
  selector: 'app-news-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatChipsModule,
    MatMenuModule,
    MatDialogModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    MatDividerModule
  ],
  templateUrl: './news-management.component.html',
  styleUrls: ['./news-management.component.scss']
})
export class NewsManagementComponent implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);
  private toastr = inject(ToastrService);
  private dialog = inject(MatDialog);

  // Table configuration
  displayedColumns: string[] = ['id', 'title', 'category', 'status', 'view_count', 'published_at', 'actions'];
  dataSource: News[] = [];
  
  // Loading state
  isLoading = false;

  // Pagination
  totalItems = 0;
  pageSize = 10;
  pageIndex = 0;
  pageSizeOptions = [5, 10, 25, 50];

  // Filters
  searchQuery = '';
  categoryFilter = '';
  statusFilter = '';

  // Categories
  categories = [
    { value: 'academic', label: 'Học thuật' },
    { value: 'event', label: 'Sự kiện' },
    { value: 'admission', label: 'Tuyển sinh' },
    { value: 'general', label: 'Chung' },
    { value: 'announcement', label: 'Thông báo' }
  ];

  // Statuses
  statuses = [
    { value: 'draft', label: 'Nháp' },
    { value: 'published', label: 'Đã xuất bản' },
    { value: 'archived', label: 'Lưu trữ' }
  ];

  private apiUrl = environment.apiUrl;

  ngOnInit(): void {
    this.loadNews();
  }

  /**
   * Load news from API
   */
  loadNews(): void {
    this.isLoading = true;

    const params: any = {
      page: this.pageIndex + 1,
      limit: this.pageSize
    };

    if (this.searchQuery) {
      params.search = this.searchQuery;
    }

    if (this.categoryFilter) {
      params.category = this.categoryFilter;
    }

    if (this.statusFilter) {
      params.status = this.statusFilter;
    }

    const token = localStorage.getItem(environment.jwtTokenKey);
    const headers = { Authorization: `Bearer ${token}` };

    this.http.get<ApiResponse<News[]>>(`${this.apiUrl}/news`, { params, headers })
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.dataSource = response.data;
            this.totalItems = response.meta?.pagination?.total || 0;
          }
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Load news error:', error);
          this.toastr.error('Không thể tải danh sách tin tức', 'Lỗi');
          this.isLoading = false;
        }
      });
  }

  /**
   * Handle page change
   */
  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadNews();
  }

  /**
   * Apply filters
   */
  applyFilters(): void {
    this.pageIndex = 0; // Reset to first page
    this.loadNews();
  }

  /**
   * Clear all filters
   */
  clearFilters(): void {
    this.searchQuery = '';
    this.categoryFilter = '';
    this.statusFilter = '';
    this.pageIndex = 0;
    this.loadNews();
  }

  /**
   * Get category label
   */
  getCategoryLabel(category: string): string {
    const found = this.categories.find(c => c.value === category);
    return found ? found.label : category;
  }

  /**
   * Get status label
   */
  getStatusLabel(status: string): string {
    const found = this.statuses.find(s => s.value === status);
    return found ? found.label : status;
  }

  /**
   * Get status color class
   */
  getStatusColor(status: string): string {
    switch (status) {
      case 'published': return 'status-published';
      case 'draft': return 'status-draft';
      case 'archived': return 'status-archived';
      default: return '';
    }
  }

  /**
   * Create new news
   */
  createNews(): void {
    this.router.navigate(['/admin/news/create']);
  }

  /**
   * View news detail
   */
  viewNews(news: News): void {
    this.router.navigate(['/admin/news', news.id]);
  }

  /**
   * Edit news
   */
  editNews(news: News): void {
    this.router.navigate(['/admin/news', news.id, 'edit']);
  }

  /**
   * Delete news
   */
  deleteNews(news: News): void {
    if (!confirm(`Bạn có chắc chắn muốn xóa tin tức "${news.title}"?`)) {
      return;
    }

    const token = localStorage.getItem(environment.jwtTokenKey);
    const headers = { Authorization: `Bearer ${token}` };

    this.http.delete<ApiResponse<any>>(`${this.apiUrl}/news/${news.id}`, { headers })
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.toastr.success('Đã xóa tin tức thành công', 'Thành công');
            this.loadNews();
          }
        },
        error: (error) => {
          console.error('Delete news error:', error);
          this.toastr.error('Không thể xóa tin tức', 'Lỗi');
        }
      });
  }

  /**
   * Toggle news status (publish/unpublish)
   */
  toggleStatus(news: News): void {
    const newStatus = news.status === 'published' ? 'draft' : 'published';
    const action = newStatus === 'published' ? 'xuất bản' : 'chuyển về nháp';

    if (!confirm(`Bạn có chắc chắn muốn ${action} tin tức "${news.title}"?`)) {
      return;
    }

    const token = localStorage.getItem(environment.jwtTokenKey);
    const headers = { Authorization: `Bearer ${token}` };

    this.http.put<ApiResponse<News>>(`${this.apiUrl}/news/${news.id}`, 
      { status: newStatus }, 
      { headers }
    ).subscribe({
      next: (response) => {
        if (response.success) {
          this.toastr.success(`Đã ${action} tin tức thành công`, 'Thành công');
          this.loadNews();
        }
      },
      error: (error) => {
        console.error('Toggle status error:', error);
        this.toastr.error(`Không thể ${action} tin tức`, 'Lỗi');
      }
    });
  }

  /**
   * Format date
   */
  formatDate(date: Date | string | undefined): string {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('vi-VN');
  }
}
