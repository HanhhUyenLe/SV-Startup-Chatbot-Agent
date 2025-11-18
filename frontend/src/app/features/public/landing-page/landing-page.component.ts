import { Component, signal, OnInit } from '@angular/core';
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
  Partner 
} from '../../../shared/models/public.model';
import { catchError, of } from 'rxjs';

interface StatCard {
  icon: string;
  value: string;
  label: string;
}

interface Program {
  icon: string;
  name: string;
  code: string;
  description: string;
  route: string;
}

interface WhyChooseUsItem {
  icon: string;
  title: string;
  description: string;
}

interface Testimonial {
  quote: string;
  author: string;
  position: string;
  company: string;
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
export class LandingPageComponent implements OnInit {
  // Loading states
  isLoading = signal(true);
  error = signal<string | null>(null);

  // Data from API
  stats = signal<LandingStats | null>(null);
  statsCards = signal<StatCard[]>([]);
  testimonials = signal<TestimonialModel[]>([]);
  partners = signal<Partner[]>([]);

  // UI state
  currentTestimonialIndex = signal(0);

  // Hardcoded UI data (not from API)
  featuredPrograms: Program[] = [
    {
      icon: 'computer',
      name: 'Công nghệ thông tin',
      code: '7480201',
      description: 'Đào tạo kỹ sư phần mềm, AI, bảo mật mạng với 98% có việc làm',
      route: '/programs/cntt'
    },
    {
      icon: 'account_balance',
      name: 'Kinh tế',
      code: '7340101',
      description: 'Phân tích kinh tế, tài chính, đầu tư với giảng viên giàu kinh nghiệm',
      route: '/programs/kinh-te'
    },
    {
      icon: 'business_center',
      name: 'Quản trị kinh doanh',
      code: '7340101',
      description: 'Quản lý doanh nghiệp, khởi nghiệp, marketing hiện đại',
      route: '/programs/quan-tri'
    },
    {
      icon: 'campaign',
      name: 'Marketing',
      code: '7340115',
      description: 'Digital marketing, content, branding cho thời đại 4.0',
      route: '/programs/marketing'
    }
  ];

  whyChooseUs: WhyChooseUsItem[] = [
    {
      icon: 'verified',
      title: 'Chất lượng đào tạo hàng đầu',
      description: 'Top 10 trường tốt nhất TP.HCM với chương trình chuẩn quốc tế'
    },
    {
      icon: 'people',
      title: 'Giảng viên giàu kinh nghiệm',
      description: '90% giảng viên có học vị Thạc sĩ, Tiến sĩ và kinh nghiệm thực tế'
    },
    {
      icon: 'apartment',
      title: 'Cơ sở vật chất hiện đại',
      description: '4 cơ sở tại TP.HCM, phòng lab hiện đại, thư viện số đầy đủ'
    },
    {
      icon: 'attach_money',
      title: 'Học phí hợp lý',
      description: 'Từ 15-18 triệu/năm với nhiều chương trình học bổng hấp dẫn'
    },
    {
      icon: 'trending_up',
      title: 'Hỗ trợ việc làm',
      description: '98% sinh viên có việc làm sau 6 tháng tốt nghiệp'
    }
  ];

  constructor(
    private router: Router,
    private publicService: PublicService
  ) {
    // Auto-rotate testimonials every 5 seconds
    setInterval(() => {
      if (this.testimonials().length > 0) {
        this.nextTestimonial();
      }
    }, 5000);
  }

  ngOnInit(): void {
    this.loadData();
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
          { icon: 'groups', value: stats.total_students.toLocaleString() + '+', label: 'Sinh viên' },
          { icon: 'school', value: stats.total_programs + '+', label: 'Ngành học' },
          { icon: 'work', value: stats.employment_rate + '%', label: 'Có việc làm' },
          { icon: 'emoji_events', value: stats.international_partners + '+', label: 'Đối tác quốc tế' }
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
