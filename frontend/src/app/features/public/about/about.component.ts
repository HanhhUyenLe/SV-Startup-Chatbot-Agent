import { Component, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { PublicService } from '../../../core/services/public.service';
import {
  Leader as LeaderModel,
  Facility as FacilityModel,
  Partner as PartnerModel,
  AboutPageData,
  UniversityHistory,
  PartnerTypeStats,
  AboutInfo
} from '../../../shared/models/public.model';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatTooltipModule
  ],
  templateUrl: './about.component.html',
  styleUrls: ['./about.component.scss']
})
export class AboutComponent implements OnInit {
  // Loading states
  isLoading = signal(true);
  error = signal<string | null>(null);

  // Data from API
  aboutData = signal<AboutPageData | null>(null);
  leaders = signal<LeaderModel[]>([]);
  facilities = signal<FacilityModel[]>([]);
  partners = signal<PartnerModel[]>([]);
  history = signal<UniversityHistory | null>(null);
  partnerTypeStats = signal<PartnerTypeStats[]>([]);

  heroInfo = computed<AboutInfo | null>(() => this.aboutData()?.university_info || null);

  heroStats = computed(() => {
    const totalPartners = this.partners().length;
    return [
      {
        label: 'Ban lãnh đạo',
        value: this.leaders().length,
        icon: 'groups'
      },
      {
        label: 'Cơ sở vật chất',
        value: this.facilities().length,
        icon: 'corporate_fare'
      },
      {
        label: 'Đối tác chiến lược',
        value: totalPartners,
        icon: 'handshake'
      }
    ];
  });

  achievementBlocks = computed(() => {
    const milestoneAchievements = this.history()?.achievements || [];
    const iconPool = ['emoji_events', 'workspace_premium', 'school', 'travel_explore', 'hub', 'military_tech'];
    return milestoneAchievements.map((description, index) => ({
      icon: iconPool[index % iconPool.length],
      title: `Thành tựu ${index + 1}`,
      description
    }));
  });

  timelineEvents = computed(() => this.history()?.milestones || []);

  constructor(private publicService: PublicService) {}

  private readonly fallbackHistory: UniversityHistory = {
    founding_year: 1995,
    history_timeline: 'Đại học Nguyễn Tất Thành hình thành và phát triển từ năm 1995, mở rộng quy mô đào tạo và nâng cao chất lượng nghiên cứu qua từng giai đoạn.',
    achievements: [
      '23000+ sinh viên tốt nghiệp đóng góp cho lực lượng lao động chất lượng cao',
      '61+ chương trình đào tạo đa ngành, đa lĩnh vực',
      'Hơn 25 đối tác chiến lược trong và ngoài nước',
      'Cơ sở vật chất đạt chuẩn kiểm định chất lượng giáo dục quốc gia'
    ],
    milestones: [
      { year: 1996, event: 'Thành lập trường và tuyển sinh khóa đầu tiên' },
      { year: 2005, event: 'Mở rộng 15 ngành đào tạo, đầu tư mạnh về cơ sở vật chất' },
      { year: 2015, event: 'Khánh thành khu campus hiện đại tại TP.HCM' },
      { year: 2022, event: 'Đạt chuẩn kiểm định chất lượng giáo dục quốc gia' }
    ]
  };

  ngOnInit(): void {
    this.loadData();
  }

  /**
   * Load all about page data from API
   */
  loadData(): void {
    this.isLoading.set(true);
    this.error.set(null);

    forkJoin({
      about: this.publicService.getAboutPage(),
      history: this.publicService.getHistory(),
      partnerTypes: this.publicService.getPartnerTypes()
    }).pipe(
      catchError(err => {
        console.error('Error loading about page:', err);
        this.error.set('Không thể tải thông tin giới thiệu. Vui lòng thử lại sau.');
        this.isLoading.set(false);
        return of(null);
      })
    ).subscribe(result => {
      if (!result) {
        return;
      }

      this.aboutData.set(result.about);
      this.leaders.set(result.about.leaders || []);
      this.facilities.set(result.about.facilities || []);
      this.partners.set(result.about.partners || []);
      const historyData = result.history;
      const hasHistoryData = !!historyData &&
        ((historyData.milestones && historyData.milestones.length > 0) ||
         (historyData.achievements && historyData.achievements.length > 0));

      this.history.set(hasHistoryData ? historyData : this.fallbackHistory);
      this.partnerTypeStats.set(result.partnerTypes || []);
      this.isLoading.set(false);
    });
  }

  openChatbot(): void {
    console.log('Opening chatbot for university information...');
    // TODO: Integrate with actual chatbot widget
  }
}
