import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { catchError, finalize, of } from 'rxjs';
import { PublicService } from '../../../core/services/public.service';
import {
  Resource,
  ResourceCategory,
  ResourceFilters,
  ResourceType
} from '../../../shared/models/public.model';
import { environment } from '@env/environment';

interface CategoryChip {
  value: string;
  label: string;
  icon: string;
  color: string;
  count?: number;
}

type ResourceTypeFilter = 'all' | Resource['type'];

type SortValue = 'newest' | 'downloads';

interface TypeOption {
  value: ResourceTypeFilter;
  label: string;
  icon: string;
  count?: number;
}

interface SortOption {
  value: SortValue;
  label: string;
  description: string;
}

interface HeroHighlight {
  icon: string;
  text: string;
}

@Component({
  selector: 'app-resources',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatPaginatorModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    MatSnackBarModule
  ],
  templateUrl: './resources.component.html',
  styleUrls: ['./resources.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ResourcesComponent implements OnInit {
  private readonly publicService = inject(PublicService);
  private readonly snackBar = inject(MatSnackBar);

  readonly pageSizeOptions = [9, 18, 27, 36];

  readonly heroHighlights: HeroHighlight[] = [
    { icon: 'workspace_premium', text: 'Nguồn tài nguyên đã được khoa thẩm định' },
    { icon: 'cloud_download', text: 'Tải xuống tốc độ cao, không giới hạn' },
    { icon: 'language', text: 'Liên kết trực tiếp tới nền tảng học trực tuyến uy tín' }
  ];

  // UI signals
  readonly isLoading = signal(true);
  readonly isPopularLoading = signal(true);
  readonly areFiltersLoading = signal(true);
  readonly error = signal<string | null>(null);

  // Data signals
  readonly resources = signal<Resource[]>([]);
  readonly featuredResources = signal<Resource[]>([]);
  readonly categories = signal<CategoryChip[]>(this.getDefaultCategories());
  readonly typeOptions = signal<TypeOption[]>(this.getDefaultTypeOptions());
  readonly totalResources = signal(0);

  // Filter state
  readonly searchTerm = signal('');
  readonly selectedCategory = signal<string>('all');
  readonly selectedType = signal<ResourceTypeFilter>('all');
  readonly selectedSort = signal<SortValue>('newest');
  readonly pageIndex = signal(0);
  readonly pageSize = signal(9);

  readonly sortOptions: SortOption[] = [
    { value: 'newest', label: 'Mới nhất', description: 'Ưu tiên tài nguyên được cập nhật gần đây' },
    { value: 'downloads', label: 'Tải nhiều nhất', description: 'Xếp theo lượt tải xuống thực tế' }
  ];

  readonly heroStats = computed(() => {
    const total = this.totalResources();
    const categoryCount = Math.max(this.categories().length - 1, 0);
    const featured = this.featuredResources().length;

    return [
      { label: 'Tài nguyên khả dụng', value: total > 0 ? total.toLocaleString('vi-VN') : '0+' },
      { label: 'Danh mục chuyên đề', value: categoryCount.toString() },
      { label: 'Được tải nhiều', value: featured.toString() }
    ];
  });

  readonly hasActiveFilters = computed(() => {
    return (
      this.searchTerm().trim().length > 0 ||
      this.selectedCategory() !== 'all' ||
      this.selectedType() !== 'all' ||
      this.selectedSort() !== 'newest'
    );
  });

  ngOnInit(): void {
    this.loadCategories();
    this.loadResourceTypes();
    this.loadResources();
    this.loadPopularResources();
  }

  onSearchChange(term: string): void {
    this.searchTerm.set(term);
    this.resetPagination();
    this.loadResources();
  }

  onCategorySelect(category: string): void {
    if (this.selectedCategory() === category) {
      return;
    }
    this.selectedCategory.set(category);
    this.resetPagination();
    this.loadResources();
  }

  onTypeChange(value: ResourceTypeFilter): void {
    this.selectedType.set(value);
    this.resetPagination();
    this.loadResources();
  }

  onSortChange(value: SortValue): void {
    this.selectedSort.set(value);
    this.resources.update(list => this.sortResources(list));
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
    this.loadResources();
    window.scrollTo({ top: 360, behavior: 'smooth' });
  }

  clearFilters(): void {
    this.searchTerm.set('');
    this.selectedCategory.set('all');
    this.selectedType.set('all');
    this.selectedSort.set('newest');
    this.resetPagination();
    this.loadResources();
  }

  getCategoryLabel(category: string): string {
    const found = this.categories().find(item => item.value === category);
    return found?.label ?? this.formatLabel(category);
  }

  getSelectedCategoryLabel(): string {
    if (this.selectedCategory() === 'all') {
      return 'Tất cả tài nguyên học tập';
    }
    return this.getCategoryLabel(this.selectedCategory());
  }

  getCategoryColor(category: string): string {
    const found = this.categories().find(item => item.value === category);
    return found?.color ?? '#6366F1';
  }

  getTypeIcon(type: Resource['type'] | string | undefined): string {
    const option = this.typeOptions().find(item => item.value === type);
    return option?.icon ?? 'insert_drive_file';
  }

  getThumbnail(resource: Resource): string | null {
    return resource.thumbnail_url ?? null;
  }

  // Chuẩn hóa URL để tránh tình trạng 404 khi backend trả về đường dẫn tương đối
  getResourceLink(resource: Resource): string | null {
    const link = resource.external_url || resource.file_url || (resource as Resource & { url?: string }).url || null;
    if (!link) {
      return null;
    }
    if (link.startsWith('http')) {
      return link;
    }
    if (link.startsWith('/')) {
      return `${environment.apiUrl}${link}`;
    }
    return link;
  }

  openResource(resource: Resource): void {
    const link = this.getResourceLink(resource);
    if (!link) {
      this.snackBar.open('Tài nguyên chưa có liên kết truy cập. Vui lòng thử lại sau.', 'Đóng', {
        duration: 3000
      });
      return;
    }
    window.open(link, '_blank');
  }

  formatDownloads(value?: number): string {
    const safeValue = value ?? 0;
    if (safeValue >= 1000) {
      return `${(safeValue / 1000).toFixed(1)}K`;
    }
    return safeValue.toString();
  }

  formatFileSize(value?: string | number | null): string {
    if (!value && value !== 0) {
      return 'Đang cập nhật';
    }
    return typeof value === 'number' ? `${value} MB` : value;
  }

  formatDate(value?: string | null): string {
    if (!value) {
      return 'Đang cập nhật';
    }
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(new Date(value));
  }

  loadResources(): void {
    this.isLoading.set(true);
    this.error.set(null);

    const filters = this.buildFilters();

    this.publicService
      .getResources(filters)
      .pipe(
        catchError(error => {
          console.error('Load resources error:', error);
          this.error.set('Không thể tải dữ liệu tài nguyên. Vui lòng thử lại sau.');
          this.resources.set([]);
          this.totalResources.set(0);
          return of(null);
        }),
        finalize(() => this.isLoading.set(false))
      )
      .subscribe(response => {
        if (!response) {
          return;
        }

        const data = response.data ?? [];
        this.resources.set(this.sortResources(data));

        const pagination = response.meta?.pagination;
        if (pagination) {
          this.totalResources.set(pagination.total ?? data.length);
          this.pageIndex.set(Math.max((pagination.page ?? 1) - 1, 0));
          this.pageSize.set(pagination.limit ?? this.pageSize());
        } else {
          this.totalResources.set(data.length);
        }
      });
  }

  loadPopularResources(): void {
    this.isPopularLoading.set(true);

    this.publicService
      .getPopularResources(6)
      .pipe(
        catchError(error => {
          console.error('Load popular resources error:', error);
          this.featuredResources.set([]);
          return of([]);
        }),
        finalize(() => this.isPopularLoading.set(false))
      )
      .subscribe(resources => {
        this.featuredResources.set(resources);
      });
  }


  // Gom nhóm category theo dữ liệu thật từ API để hiển thị chip lọc
  private loadCategories(): void {
    this.areFiltersLoading.set(true);

    this.publicService
      .getResourceCategories()
      .pipe(
        catchError(error => {
          console.error('Load resource categories error:', error);
          this.areFiltersLoading.set(false);
          return of<ResourceCategory[]>([]);
        })
      )
      .subscribe(categories => {
        const aggregated = categories.reduce<Record<string, number>>((acc, category) => {
          const key = category.category || 'other';
          acc[key] = (acc[key] ?? 0) + (category.count ?? 0);
          return acc;
        }, {});

        const dynamicChips: CategoryChip[] = Object.entries(aggregated)
          .map(([key, count]) => ({
            value: key,
            label: this.formatLabel(key),
            icon: this.getCategoryIcon(key),
            color: this.getCategoryColorToken(key),
            count
          }))
          .sort((a, b) => (b.count ?? 0) - (a.count ?? 0));

        this.categories.set([
          {
            value: 'all',
            label: 'Tất cả tài nguyên',
            icon: 'apps',
            color: '#6366F1',
            count: Object.values(aggregated).reduce((sum, val) => sum + val, 0)
          },
          ...dynamicChips
        ]);

        this.areFiltersLoading.set(false);
      });
  }

  // Đồng bộ thống kê loại file để hiển thị badge số lượng trên combobox
  private loadResourceTypes(): void {
    this.publicService
      .getResourceTypes()
      .pipe(
        catchError(error => {
          console.error('Load resource types error:', error);
          return of<ResourceType[]>([]);
        })
      )
      .subscribe(types => {
        this.typeOptions.set(this.getDefaultTypeOptions(types));
      });
  }

  private buildFilters(): ResourceFilters {
    const filters: ResourceFilters = {
      page: this.pageIndex() + 1,
      limit: this.pageSize()
    };

    const search = this.searchTerm().trim();
    if (search) {
      filters.search = search;
    }

    const category = this.selectedCategory();
    if (category !== 'all') {
      filters.category = category;
    }

    const type = this.selectedType();
    if (type !== 'all') {
      filters.type = type;
    }

    return filters;
  }

  private resetPagination(): void {
    this.pageIndex.set(0);
  }

  // Sắp xếp client-side vì API hiện chưa hỗ trợ đa dạng tuỳ chọn sort
  private sortResources(resources: Resource[]): Resource[] {
    const sortBy = this.selectedSort();
    const list = [...resources];

    if (sortBy === 'downloads') {
      return list.sort((a, b) => (b.downloads ?? 0) - (a.downloads ?? 0));
    }

    return list.sort((a, b) => {
      const dateB = new Date(b.published_at ?? b.updated_at ?? b.created_at ?? 0).getTime();
      const dateA = new Date(a.published_at ?? a.updated_at ?? a.created_at ?? 0).getTime();
      return dateB - dateA;
    });
  }

  private getDefaultCategories(): CategoryChip[] {
    return [
      {
        value: 'all',
        label: 'Tất cả tài nguyên',
        icon: 'apps',
        color: '#6366F1',
        count: 0
      }
    ];
  }

  private getDefaultTypeOptions(types: ResourceType[] = []): TypeOption[] {
    const base: TypeOption[] = [
      { value: 'all', label: 'Tất cả định dạng', icon: 'layers' },
      { value: 'document', label: 'Tài liệu học thuật', icon: 'description' },
      { value: 'video', label: 'Video bài giảng', icon: 'play_circle' },
      { value: 'link', label: 'Nguồn tham khảo', icon: 'link' },
      { value: 'tool', label: 'Công cụ học tập', icon: 'handyman' }
    ];

    if (!types.length) {
      return base;
    }

    return base.map(option => {
      if (option.value === 'all') {
        option.count = types.reduce((sum, item) => sum + (item.count ?? 0), 0);
        return option;
      }
      const typeStat = types.find(item => item.type === option.value);
      return {
        ...option,
        count: typeStat?.count ?? 0
      };
    });
  }

  private getCategoryIcon(category: string): string {
    const mapping: Record<string, string> = {
      programming: 'code',
      algorithms: 'timeline',
      marketing: 'campaign',
      accounting: 'calculate',
      law: 'gavel',
      design: 'palette',
      finance: 'savings',
      research: 'science',
      development: 'terminal',
      productivity: 'schedule',
      writing: 'edit',
      templates: 'table_chart',
      thesis: 'menu_book',
      'exam-prep': 'quiz',
      'web-development': 'laptop',
      tools: 'handyman',
      'online-courses': 'school'
    };
    return mapping[category] ?? 'library_books';
  }

  private getCategoryColorToken(category: string): string {
    const mapping: Record<string, string> = {
      programming: '#4F46E5',
      algorithms: '#0EA5E9',
      marketing: '#EC4899',
      accounting: '#14B8A6',
      law: '#F97316',
      design: '#8B5CF6',
      finance: '#22C55E',
      research: '#0EA5E9',
      development: '#6366F1',
      productivity: '#A855F7',
      writing: '#F97316',
      templates: '#0EA5E9',
      thesis: '#9333EA',
      'exam-prep': '#F87171',
      'web-development': '#2563EB',
      tools: '#059669',
      'online-courses': '#0284C7'
    };
    return mapping[category] ?? '#475569';
  }

  private formatLabel(label: string): string {
    if (!label) {
      return 'Khác';
    }
    return label
      .replace(/[-_]/g, ' ')
      .replace(/\w\S*/g, txt => txt.charAt(0).toUpperCase() + txt.substring(1));
  }
}
