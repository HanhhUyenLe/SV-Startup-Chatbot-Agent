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
            description: 'Đang học trên nền tảng'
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
      this.partners.set(partners);
    });

    // Load highlighted programs
    this.publicService.getProgramDetailsList({ limit: 4 }).pipe(
      catchError(err => {
        console.error('Error loading programs:', err);
        return of({ programs: [] });
      })
    ).subscribe(response => {
      this.featuredPrograms.set(response?.programs ?? []);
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
}
