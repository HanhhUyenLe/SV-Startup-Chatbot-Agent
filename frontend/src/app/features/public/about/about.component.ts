import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { PublicService } from '../../../core/services/public.service';
import { 
  Leader as LeaderModel,
  Facility as FacilityModel,
  Partner as PartnerModel,
  AboutPageData
} from '../../../shared/models/public.model';
import { catchError, of } from 'rxjs';

// Local interfaces for UI display (achievements)
interface Achievement {
  icon: string;
  title: string;
  description: string;
}

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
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

  // Hardcoded achievements (not in database yet)
  achievements: Achievement[] = [
    {
      icon: 'emoji_events',
      title: 'Top 20 Đại học tư thục',
      description: 'Xếp hạng hàng đầu Việt Nam năm 2024'
    },
    {
      icon: 'school',
      title: '50,000+ Sinh viên',
      description: 'Đào tạo thành công trong 20+ năm'
    },
    {
      icon: 'workspace_premium',
      title: 'Kiểm định chất lượng',
      description: 'Đạt chuẩn kiểm định quốc gia và quốc tế'
    },
    {
      icon: 'groups',
      title: '500+ Giảng viên',
      description: 'Đội ngũ chất lượng cao, nhiều kinh nghiệm'
    },
    {
      icon: 'business',
      title: '200+ Doanh nghiệp',
      description: 'Hợp tác đào tạo và tuyển dụng'
    },
    {
      icon: 'public',
      title: 'Hợp tác quốc tế',
      description: 'Liên kết với 30+ trường đại học thế giới'
    }
  ];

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

    // Use getAboutPage() to fetch all data at once
    this.publicService.getAboutPage().pipe(
      catchError(err => {
        console.error('Error loading about page:', err);
        this.error.set('Không thể tải thông tin giới thiệu. Vui lòng thử lại sau.');
        return of(null);
      })
    ).subscribe(data => {
      if (data) {
        this.aboutData.set(data);
        this.leaders.set(data.leaders || []);
        this.facilities.set(data.facilities || []);
        this.partners.set(data.partners || []);
      }
      this.isLoading.set(false);
    });
  }

  openChatbot(): void {
    console.log('Opening chatbot for university information...');
    // TODO: Integrate with actual chatbot widget
  }
}
