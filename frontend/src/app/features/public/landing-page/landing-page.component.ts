import { Component, signal, computed, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { ChatbotWidget } from '../chatbot-widget/chatbot-widget';
import { PublicService } from '../../../core/services/public.service';
import {
  LandingStats,
  Testimonial as TestimonialModel,
  Partner,
  PlatformFeature,
  Resource,
  Leader
} from '../../../shared/models/public.model';
import { ProgramDetailListItem } from '../../../shared/models/major.model';
import { catchError, of } from 'rxjs';

interface StatCard {
  icon: string;
  value: string;
  label: string;
  description: string;
}

interface HeroHighlight {
  icon: string;
  text: string;
}


@Component({
  selector: 'app-landing-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    ChatbotWidget
  ],
  templateUrl: './landing-page.component.html',
  styleUrl: './landing-page.component.scss'
})
export class LandingPageComponent implements OnInit, OnDestroy {
  /** Các điểm nhấn chính hiển thị dưới tiêu đề hero. */
  readonly heroHighlights: HeroHighlight[] = [
    { icon: 'check_circle', text: 'Lộ trình học tập cá nhân hóa theo từng ngành' },
    { icon: 'play_circle', text: 'Video bài giảng & workshop trực tuyến mỗi tuần' },
    { icon: 'shield', text: 'Giám sát tiến độ và cố vấn học thuật 1:1' }
  ];

  /** Dữ liệu động cho các block lấy từ API để tránh nội dung giả lập. */
  featuredPrograms = signal<ProgramDetailListItem[]>([]);
  highlightedFeatures = signal<PlatformFeature[]>([]);
  popularResources = signal<Resource[]>([]);
  mentorLeader = signal<Leader | null>(null);

  /** Thống kê hiển thị ở section immersive, tính toán trực tiếp từ API. */
  communityStats = computed(() => {
    const stats = this.stats();
    if (!stats) {
      return [];
    }

    return [
      {
        label: 'Sinh viên đang học',
        value: this.formatNumber(stats.total_students),
        subtext: 'Đang học trên Elearning Hub'
      },
      {
        label: 'Chương trình đào tạo',
        value: this.formatNumber(stats.total_programs),
        subtext: 'Được kiểm định chất lượng'
      },
      {
        label: 'Tỷ lệ việc làm',
        value: `${stats.employment_rate}%`,
        subtext: 'Sinh viên có việc sau tốt nghiệp'
      }
    ];
  });

  primaryFeature = computed(() => this.highlightedFeatures()[0] ?? null);
  heroPrograms = computed(() => this.featuredPrograms().slice(0, 3));
  // Loading states
  isLoading = signal(true);
  error = signal<string | null>(null);

  // Data từ API
  stats = signal<LandingStats | null>(null);
  private readonly defaultStatCards: StatCard[] = [
    { icon: 'groups', value: '—', label: 'Sinh viên', description: 'Đang cập nhật' },
    { icon: 'school', value: '—', label: 'Ngành học', description: 'Đang cập nhật' },
    { icon: 'work', value: '—', label: 'Có việc làm', description: 'Đang cập nhật' },
    { icon: 'emoji_events', value: '—', label: 'Đối tác', description: 'Đang cập nhật' }
  ];
  statsCards = signal<StatCard[]>(this.defaultStatCards);
  testimonials = signal<TestimonialModel[]>([]);
  partners = signal<Partner[]>([]);
  readonly placeholderLogo =
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="220" height="100"><rect width="220" height="100" rx="12" fill="%23f3f4f6"/><text x="50%" y="55%" dominant-baseline="middle" text-anchor="middle" fill="%23717c87" font-family="Arial" font-size="16">NTT Partner</text></svg>';
  private readonly fallbackPartners: Partner[] = [
    { id: 1, name: 'Vingroup', logo_url: 'https://logo.clearbit.com/vingroup.net', website_url: 'https://vingroup.net', type: 'company', is_featured: true, created_at: '' },
    { id: 2, name: 'FPT', logo_url: 'https://logo.clearbit.com/fpt.com.vn', website_url: 'https://fpt.com.vn', type: 'company', is_featured: true, created_at: '' },
    { id: 3, name: 'VNPT', logo_url: 'https://logo.clearbit.com/vnpt.vn', website_url: 'https://vnpt.vn', type: 'company', is_featured: true, created_at: '' },
    { id: 4, name: 'Viettel', logo_url: 'https://logo.clearbit.com/viettel.com.vn', website_url: 'https://viettel.com.vn', type: 'company', is_featured: true, created_at: '' },
    { id: 5, name: 'KMS Technology', logo_url: 'https://logo.clearbit.com/kms-technology.com', website_url: 'https://kms-technology.com', type: 'company', is_featured: true, created_at: '' },
    { id: 6, name: 'NashTech', logo_url: 'https://logo.clearbit.com/nashtechglobal.com', website_url: 'https://nashtechglobal.com', type: 'company', is_featured: true, created_at: '' },
    { id: 7, name: 'CMC', logo_url: 'https://logo.clearbit.com/cmc.com.vn', website_url: 'https://cmc.com.vn', type: 'company', is_featured: true, created_at: '' },
    { id: 8, name: 'KPMG', logo_url: 'https://logo.clearbit.com/kpmg.com', website_url: 'https://kpmg.com', type: 'company', is_featured: true, created_at: '' },
    { id: 9, name: 'Deloitte', logo_url: 'https://logo.clearbit.com/deloitte.com', website_url: 'https://deloitte.com', type: 'company', is_featured: true, created_at: '' },
    { id: 10, name: 'PwC', logo_url: 'https://logo.clearbit.com/pwc.com', website_url: 'https://pwc.com', type: 'company', is_featured: true, created_at: '' }
  ];

  // UI state
  currentTestimonialIndex = signal(0);
  private testimonialIntervalId?: number;

  constructor(
    private router: Router,
    private publicService: PublicService
  ) {
    // Tự động chuyển testimonial để tạo cảm giác sinh động
    this.testimonialIntervalId = window.setInterval(() => {
      if (this.testimonials().length > 0) {
        this.nextTestimonial();
      }
    }, 5000);
  }

  ngOnInit(): void {
    this.loadData();
  }

  ngOnDestroy(): void {
    if (this.testimonialIntervalId) {
      clearInterval(this.testimonialIntervalId);
    }
  }

  /**
   * Load all data from API
   */
  private loadData(): void {
    this.isLoading.set(true);
    this.error.set(null);

    // Load stats
    this.publicService.getLandingStats().pipe(
      catchError(err => {
        console.error('Error loading stats:', err);
        this.error.set('Không thể tải thống kê. Vui lòng thử lại sau.');
        return of(null);
      })
    ).subscribe(stats => {
      if (stats) {
        this.stats.set(stats);
        this.statsCards.set([
          {
            icon: 'groups',
            value: `${stats.total_students.toLocaleString()}+`,
            label: 'Sinh viên',
            description: 'Đang học học tại trường'
          },
          {
            icon: 'school',
            value: `${stats.total_programs}+`,
            label: 'Ngành học',
            description: 'Chương trình được kiểm định'
          },
          {
            icon: 'work',
            value: `${stats.employment_rate}%`,
            label: 'Có việc làm',
            description: 'Sau khi tốt nghiệp'
          },
          {
            icon: 'emoji_events',
            value: `${stats.international_partners}+`,
            label: 'Đối tác quốc tế',
            description: 'Cùng triển khai học phần'
          }
        ]);
      }
    });

    // Load testimonials
    this.publicService.getTestimonials(5).pipe(
      catchError(err => {
        console.error('Error loading testimonials:', err);
        return of([]);
      })
    ).subscribe(testimonials => {
      console.log('Loaded testimonials:', testimonials);
      this.testimonials.set(testimonials);
      this.isLoading.set(false);
    });

    // Load featured partners
    this.publicService.getFeaturedPartners(10).pipe(
      catchError(err => {
        console.error('Error loading partners:', err);
        return of([]);
      })
    ).subscribe(partners => {
      if (partners && partners.length > 0) {
        this.partners.set(partners);
      } else {
        this.partners.set(this.fallbackPartners);
      }
    });

    // Load highlighted programs
    this.publicService.getProgramDetailsList({ limit: 4 }).pipe(
      catchError(err => {
        console.error('Error loading programs:', err);
        return of({ programs: [] });
      })
    ).subscribe(response => {
      const programs = (response?.programs ?? []).map(program => this.normalizeProgram(program));
      this.featuredPrograms.set(programs);
    });

    // Load highlighted platform features
    this.publicService.getHighlightedFeatures(4).pipe(
      catchError(err => {
        console.error('Error loading features:', err);
        return of([]);
      })
    ).subscribe(features => {
      this.highlightedFeatures.set(features);
    });

    // Load popular resources
    this.publicService.getPopularResources(3).pipe(
      catchError(err => {
        console.error('Error loading resources:', err);
        return of([]);
      })
    ).subscribe(resources => {
      this.popularResources.set(resources);
    });

    // Load mentor/leader highlight
    this.publicService.getLeaders().pipe(
      catchError(err => {
        console.error('Error loading leaders:', err);
        return of([]);
      })
    ).subscribe(leaders => {
      this.mentorLeader.set(leaders[0] ?? null);
    });
  }

  onPartnerLogoError(partnerId: number): void {
    this.partners.update(list =>
      list.map(p =>
        p.id === partnerId ? { ...p, logo_url: this.placeholderLogo } : p
      )
    );
  }

  navigateToPrograms(): void {
    this.router.navigate(['/programs']);
  }

  navigateToAdmission(): void {
    this.router.navigate(['/admission']);
  }

  openChatbot(): void {
    console.log('Open chatbot');
  }

  private formatNumber(value: number): string {
    if (typeof value !== 'number' || Number.isNaN(value)) {
      return '—';
    }
    return value >= 1000 ? value.toLocaleString('vi-VN') : value.toString();
  }

  private normalizeProgram(raw: any): ProgramDetailListItem {
    return {
      id: raw?.id ?? crypto.randomUUID(),
      program_code: raw?.program_code ?? raw?.code ?? 'NTT-PRG',
      program_name: raw?.program_name ?? raw?.name ?? 'Chương trình đào tạo',
      major_name: raw?.major_name ?? raw?.major ?? 'Ngành học',
      faculty_name: raw?.faculty_name ?? raw?.faculty ?? 'Khoa/Viện',
      faculty_id: raw?.faculty_id ?? raw?.major?.faculty_id ?? raw?.faculty?.id,
      degree_name: raw?.degree_name ?? raw?.degree ?? 'Bằng cấp',
      degree_type: raw?.degree_type ?? raw?.degree ?? 'bachelor',
      duration: raw?.duration ?? raw?.duration_text ?? 'Đang cập nhật',
      tuition_fee: raw?.tuition_fee ?? raw?.tuition ?? undefined,
      accreditation: raw?.accreditation ?? undefined,
      total_credits: raw?.total_credits ?? raw?.credits ?? undefined,
      next_intake: raw?.next_intake ?? undefined,
      has_detail: raw?.has_detail ?? raw?.syllabus_available ?? false
    };
  }

  nextTestimonial(): void {
    const testimonialsCount = this.testimonials().length;
    if (testimonialsCount > 0) {
      const next = (this.currentTestimonialIndex() + 1) % testimonialsCount;
      this.currentTestimonialIndex.set(next);
    }
  }

  previousTestimonial(): void {
    const testimonialsCount = this.testimonials().length;
    if (testimonialsCount > 0) {
      const prev = (this.currentTestimonialIndex() - 1 + testimonialsCount) % testimonialsCount;
      this.currentTestimonialIndex.set(prev);
    }
  }

  onImageError(event: Event): void {
    console.error('Failed to load avatar image:', event);
    const img = event.target as HTMLImageElement;
    // Set fallback to Material icon by removing the image
    img.style.display = 'none';
  }
}
