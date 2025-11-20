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
      this.history.set(result.history);
      this.partnerTypeStats.set(result.partnerTypes || []);
      this.isLoading.set(false);
    });
  }

  openChatbot(): void {
    console.log('Opening chatbot for university information...');
    // TODO: Integrate with actual chatbot widget
  }
}
