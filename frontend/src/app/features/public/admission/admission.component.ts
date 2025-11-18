import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatStepperModule } from '@angular/material/stepper';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { PublicService } from '../../../core/services/public.service';
import { 
  AdmissionMethod as AdmissionMethodModel,
  AdmissionTimeline as AdmissionTimelineModel,
  AdmissionScore 
} from '../../../shared/models/public.model';
import { catchError, of, forkJoin } from 'rxjs';

// Local interfaces for UI display
interface TimelineEvent {
  month: string;
  title: string;
  description: string;
  status: 'completed' | 'active' | 'upcoming';
}

interface ScoreData {
  program: string;
  code: string;
  score2024: number;
  score2023: number;
  score2022: number;
}

@Component({
  selector: 'app-admission',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatStepperModule,
    MatTableModule,
    MatChipsModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './admission.component.html',
  styleUrls: ['./admission.component.scss']
})
export class AdmissionComponent implements OnInit {
  currentYear = new Date().getFullYear();
  
  // Loading states
  isLoading = signal(true);
  error = signal<string | null>(null);
  
  // Data from API
  admissionMethods = signal<AdmissionMethodModel[]>([]);
  timeline = signal<TimelineEvent[]>([]);
  scoreData = signal<ScoreData[]>([]);
  
  // Table columns
  scoreColumns: string[] = ['program', 'code', 'score2024', 'score2023', 'score2022'];
  
  // UI stats (can be calculated from API data later)
  stats = [
    { icon: 'groups', value: '5,000+', label: 'Chỉ tiêu tuyển sinh' },
    { icon: 'school', value: '20+', label: 'Ngành đào tạo' },
    { icon: 'workspace_premium', value: '4', label: 'Phương thức xét tuyển' },
    { icon: 'verified', value: '98%', label: 'Tỷ lệ đỗ đầu ra' }
  ];

  constructor(
    private router: Router,
    private publicService: PublicService
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  /**
   * Load all admission data from API
   */
  loadData(): void {
    this.isLoading.set(true);
    this.error.set(null);

    // Load all data in parallel
    forkJoin({
      methods: this.publicService.getAdmissionMethods().pipe(
        catchError(err => {
          console.error('Error loading admission methods:', err);
          return of([]);
        })
      ),
      timeline: this.publicService.getAdmissionTimeline(this.currentYear).pipe(
        catchError(err => {
          console.error('Error loading timeline:', err);
          return of([]);
        })
      ),
      scores: this.publicService.getAdmissionScores({ year: this.currentYear }).pipe(
        catchError(err => {
          console.error('Error loading scores:', err);
          return of([]);
        })
      )
    }).subscribe({
      next: (data) => {
        this.admissionMethods.set(data.methods);
        this.timeline.set(this.convertTimeline(data.timeline));
        this.scoreData.set(this.convertScores(data.scores));
        this.isLoading.set(false);
        
        // Update stats if we have methods count
        if (data.methods.length > 0) {
          this.stats[2].value = data.methods.length.toString();
        }
      },
      error: (err) => {
        console.error('Error loading admission data:', err);
        this.error.set('Không thể tải thông tin tuyển sinh. Vui lòng thử lại sau.');
        this.isLoading.set(false);
      }
    });
  }

  /**
   * Convert API timeline to UI timeline format
   */
  private convertTimeline(apiTimeline: AdmissionTimelineModel[]): TimelineEvent[] {
    if (!apiTimeline || apiTimeline.length === 0) {
      return this.getDefaultTimeline();
    }

    return apiTimeline.map(event => {
      const month = this.getMonthDisplay(event.start_date);
      const status = this.getEventStatus(event.start_date, event.end_date);
      
      return {
        month,
        title: event.event_name,
        description: event.description || '',
        status
      };
    });
  }

  /**
   * Get month display from date string
   */
  private getMonthDisplay(dateString: string): string {
    const date = new Date(dateString);
    const month = date.getMonth() + 1;
    return `Tháng ${month}`;
  }

  /**
   * Determine event status based on dates
   */
  private getEventStatus(startDate: string, endDate?: string): 'completed' | 'active' | 'upcoming' {
    const now = new Date();
    const start = new Date(startDate);
    const end = endDate ? new Date(endDate) : start;

    if (now > end) {
      return 'completed';
    } else if (now >= start && now <= end) {
      return 'active';
    } else {
      return 'upcoming';
    }
  }

  /**
   * Default timeline if API data is empty
   */
  private getDefaultTimeline(): TimelineEvent[] {
    return [
      {
        month: 'Tháng 3',
        title: 'Công bố phương thức tuyển sinh',
        description: 'Thông tin chi tiết về chỉ tiêu, phương thức và điều kiện xét tuyển',
        status: 'completed'
      },
      {
        month: 'Tháng 4-5',
        title: 'Đăng ký xét tuyển',
        description: 'Thí sinh đăng ký nguyện vọng và nộp hồ sơ online',
        status: 'completed'
      },
      {
        month: 'Tháng 6',
        title: 'Thi tốt nghiệp THPT',
        description: 'Kỳ thi THPT quốc gia diễn ra',
        status: 'active'
      },
      {
        month: 'Tháng 7',
        title: 'Công bố điểm chuẩn',
        description: 'Trường công bố điểm chuẩn và danh sách trúng tuyển đợt 1',
        status: 'upcoming'
      },
      {
        month: 'Tháng 8',
        title: 'Nhập học',
        description: 'Thí sinh trúng tuyển xác nhận nhập học và hoàn tất thủ tục',
        status: 'upcoming'
      },
      {
        month: 'Tháng 9',
        title: 'Khai giảng năm học mới',
        description: 'Chính thức bắt đầu năm học đại học',
        status: 'upcoming'
      }
    ];
  }

  /**
   * Convert API scores to table format
   */
  private convertScores(apiScores: AdmissionScore[]): ScoreData[] {
    if (!apiScores || apiScores.length === 0) {
      return this.getDefaultScores();
    }

    // Group scores by major
    const scoresByMajor = new Map<number, AdmissionScore[]>();
    
    apiScores.forEach(score => {
      if (!scoresByMajor.has(score.major_id)) {
        scoresByMajor.set(score.major_id, []);
      }
      scoresByMajor.get(score.major_id)!.push(score);
    });

    // Convert to table format
    const result: ScoreData[] = [];
    
    scoresByMajor.forEach((scores, majorId) => {
      const majorName = scores[0].major_name || 'N/A';
      const score2024 = scores.find(s => s.year === 2024)?.score || 0;
      const score2023 = scores.find(s => s.year === 2023)?.score || 0;
      const score2022 = scores.find(s => s.year === 2022)?.score || 0;

      result.push({
        program: majorName,
        code: majorId.toString(),
        score2024,
        score2023,
        score2022
      });
    });

    return result.length > 0 ? result : this.getDefaultScores();
  }

  /**
   * Default scores if API data is empty
   */
  private getDefaultScores(): ScoreData[] {
    return [
      { program: 'Công nghệ thông tin', code: '7480201', score2024: 24.5, score2023: 24.0, score2022: 23.5 },
      { program: 'Kinh tế', code: '7310101', score2024: 23.0, score2023: 22.5, score2022: 22.0 },
      { program: 'Quản trị kinh doanh', code: '7340101', score2024: 22.5, score2023: 22.0, score2022: 21.5 },
      { program: 'Marketing', code: '7340115', score2024: 22.0, score2023: 21.5, score2022: 21.0 },
      { program: 'Kế toán', code: '7340301', score2024: 21.5, score2023: 21.0, score2022: 20.5 },
      { program: 'Tài chính - Ngân hàng', code: '7340201', score2024: 23.5, score2023: 23.0, score2022: 22.5 },
      { program: 'Thương mại quốc tế', code: '7310301', score2024: 21.0, score2023: 20.5, score2022: 20.0 },
      { program: 'Logistics', code: '7510605', score2024: 20.5, score2023: 20.0, score2022: 19.5 }
    ];
  }

  navigateToPrograms(): void {
    this.router.navigate(['/programs']);
  }

  registerNow(): void {
    console.log('Navigating to registration form...');
    // TODO: Navigate to actual registration form
  }

  openChatbot(): void {
    console.log('Opening chatbot for admission consultation...');
    // TODO: Integrate with actual chatbot widget
  }

  downloadGuide(): void {
    console.log('Downloading admission guide...');
    // TODO: Implement file download
  }
}
