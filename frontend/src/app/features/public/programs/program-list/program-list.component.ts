import { ChangeDetectionStrategy, Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { PublicService } from '../../../../core/services/public.service';
import { ProgramDetailListItem } from '../../../../shared/models/major.model';
import { LandingStats } from '../../../../shared/models/public.model';

type DegreeFilter = 'all' | 'bachelor' | 'master' | 'doctor';

interface DegreeFilterOption {
  id: DegreeFilter;
  label: string;
  icon: string;
}

type ProgramListItemView = ProgramDetailListItem & {
  major_code?: string | null;
  views_count?: number | null;
};

@Component({
  selector: 'app-program-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './program-list.component.html',
  styleUrls: ['./program-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProgramListComponent implements OnInit {
  private readonly pageSize = 16;
  private searchDebounce?: number;

  readonly degreeFilters: DegreeFilterOption[] = [
    { id: 'all', label: 'Tất cả bậc đào tạo', icon: 'layers' },
    { id: 'bachelor', label: 'Đại học', icon: 'school' },
    { id: 'master', label: 'Thạc sĩ', icon: 'insights' },
    { id: 'doctor', label: 'Tiến sĩ', icon: 'science' }
  ];

  programs = signal<ProgramListItemView[]>([]);
  pagination = signal({ total: 0, page: 0, total_pages: 0, limit: this.pageSize });
  stats = signal<LandingStats | null>(null);
  isLoading = signal(false);
  error = signal<string | null>(null);
  selectedDegree = signal<DegreeFilter>('all');
  selectedFacultyId = signal<number | 'all'>('all');
  searchKeyword = signal('');
  facultiesLookup = signal<Record<number, string>>({});

  readonly visiblePrograms = computed<ProgramListItemView[]>(() => {
    const degree = this.selectedDegree();
    let dataset = this.programs();

    // Lọc theo bậc đào tạo trên dữ liệu thật để bám sát thiết kế.
    if (degree !== 'all') {
      dataset = dataset.filter(program => program.degree_type === degree);
    }

    return dataset;
  });

  readonly featuredProgram = computed<ProgramListItemView | null>(() => {
    const programs = this.visiblePrograms();
    return programs.length > 0 ? programs[0] : null;
  });

  readonly faculties = computed(() => {
    return Object.entries(this.facultiesLookup())
      .map(([id, name]) => ({ id: Number(id), name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  });

  readonly hasMore = computed(() => {
    const meta = this.pagination();
    return meta.page < meta.total_pages;
  });

  readonly programsWithSyllabus = computed(() =>
    this.visiblePrograms().filter(program => program.has_detail).length
  );

  readonly selectedFacultyName = computed(() => {
    const facultyId = this.selectedFacultyId();
    if (facultyId === 'all') {
      return null;
    }
    return this.faculties().find(faculty => faculty.id === facultyId)?.name ?? null;
  });

  constructor(private publicService: PublicService) {}

  ngOnInit(): void {
    this.loadStats();
    this.loadPrograms();
  }

  /**
   * Gọi API công khai để lấy thống kê tổng quan hiển thị trên hero.
   */
  private loadStats(): void {
    this.publicService.getLandingStats().subscribe({
      next: (data) => this.stats.set(data),
      error: (err) => console.error('Không thể tải thống kê landing:', err)
    });
  }

  /**
   * Tải danh sách ngành học theo filter hiện tại.
   */
  loadPrograms(options: { reset?: boolean } = {}): void {
    const reset = options.reset ?? true;
    const nextPage = reset ? 1 : this.pagination().page + 1;

    this.isLoading.set(true);
    this.error.set(null);

    const params: Record<string, any> = {
      page: nextPage,
      limit: this.pageSize
    };

    const facultyId = this.selectedFacultyId();
    if (facultyId !== 'all') {
      params['faculty_id'] = facultyId;
    }

    const keyword = this.searchKeyword().trim();
    if (keyword) {
      params['search'] = keyword;
    }

    this.publicService.getProgramDetailsList(params).subscribe({
      next: (response) => {
        const incoming = response.programs ?? [];
        const merged = reset ? incoming : [...this.programs(), ...incoming];

        this.programs.set(merged);
        this.pagination.set(response.pagination ?? {
          total: merged.length,
          page: nextPage,
          total_pages: nextPage,
          limit: this.pageSize
        });

        this.collectFaculties(incoming);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Không thể tải danh sách ngành học:', error);
        this.error.set(error.error?.message || 'Hiện không truy cập được dữ liệu.');
        this.isLoading.set(false);
      }
    });
  }

  /**
   * Gom danh sách khoa dựa trên dữ liệu trả về để hiển thị filter.
   */
  private collectFaculties(programs: ProgramListItemView[]): void {
    if (!programs.length) {
      return;
    }

    const current = { ...this.facultiesLookup() };

    programs.forEach(program => {
      const facultyId = program.faculty_id;
      if (!facultyId || current[facultyId]) {
        return;
      }
      current[facultyId] = program.faculty_name;
    });

    this.facultiesLookup.set(current);
  }

  onSearchChange(value: string): void {
    window.clearTimeout(this.searchDebounce);
    this.searchKeyword.set(value);

    this.searchDebounce = window.setTimeout(() => {
      this.loadPrograms({ reset: true });
    }, 350);
  }

  selectFaculty(value: number | 'all'): void {
    if (this.selectedFacultyId() === value) {
      return;
    }
    this.selectedFacultyId.set(value);
    this.loadPrograms({ reset: true });
  }

  selectDegree(filter: DegreeFilter): void {
    this.selectedDegree.set(filter);
  }

  clearFilters(): void {
    this.selectedDegree.set('all');
    this.selectedFacultyId.set('all');
    this.searchKeyword.set('');
    this.loadPrograms({ reset: true });
  }

  loadMore(): void {
    if (this.isLoading() || !this.hasMore()) {
      return;
    }
    this.loadPrograms({ reset: false });
  }

  degreeLabel(type?: string): string {
    switch (type) {
      case 'bachelor':
        return 'Đại học';
      case 'master':
        return 'Thạc sĩ';
      case 'doctor':
        return 'Tiến sĩ';
      default:
        return 'Bậc đào tạo khác';
    }
  }

  formatNumber(value?: number): string {
    if (typeof value !== 'number' || Number.isNaN(value)) {
      return '—';
    }
    return new Intl.NumberFormat('vi-VN').format(value);
  }

  trackByProgram(_: number, program: ProgramListItemView): number {
    return program.id;
  }

  openChatbot(): void {
    console.log('Opening chatbot for program consultation...');
  }
}
