import { Component, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatStepperModule } from '@angular/material/stepper';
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
  displayDate: string;
  title: string;
  description: string;
  status: 'completed' | 'active' | 'upcoming';
  startDate: string;
  endDate?: string;
}

interface ScoreRow {
  key: string;
  majorName: string;
  combinationCode: string;
  combinationName?: string;
  scores: Record<number, number>;
}

interface FallbackScoreRow {
  stt: number;
  majorName: string;
  code: string;
  scoreThiTN: string | number;
  scoreHocBa: string | number;
  scoreDGNLHCM: string | number;
  scoreDGNLHN: string | number;
  note?: string;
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
  scoreRows = signal<ScoreRow[]>([]);
  scoreYears = signal<number[]>([]);

  // Fallback bảng điểm chuẩn tham khảo (tĩnh) nếu API chưa có dữ liệu
  fallbackScoreRows: FallbackScoreRow[] = [
    { stt: 1, majorName: 'Y khoa', code: '7720101', scoreThiTN: 20.5, scoreHocBa: 23, scoreDGNLHCM: 650, scoreDGNLHN: 85, note: 'HL12 Tốt' },
    { stt: 2, majorName: 'Răng - Hàm - Mặt', code: '7720501', scoreThiTN: 20.5, scoreHocBa: 23, scoreDGNLHCM: 600, scoreDGNLHN: 75, note: 'HL12 Tốt' },
    { stt: 3, majorName: 'Y học cổ truyền', code: '7720115', scoreThiTN: 19, scoreHocBa: 21, scoreDGNLHCM: 570, scoreDGNLHN: 70, note: 'HL12 Tốt' },
    { stt: 4, majorName: 'Dược học', code: '7720201', scoreThiTN: 19, scoreHocBa: 21, scoreDGNLHCM: 570, scoreDGNLHN: 70, note: 'HL12 Khá' },
    { stt: 5, majorName: 'Y học dự phòng', code: '7720110', scoreThiTN: 17, scoreHocBa: 19, scoreDGNLHCM: 550, scoreDGNLHN: 70, note: 'HL12 Khá' },
    { stt: 6, majorName: 'Điều dưỡng', code: '7720301', scoreThiTN: 17, scoreHocBa: 19, scoreDGNLHCM: 550, scoreDGNLHN: 70, note: 'HL12 Khá' },
    { stt: 7, majorName: 'Kỹ thuật xét nghiệm y học', code: '7720601', scoreThiTN: 17, scoreHocBa: 19, scoreDGNLHCM: 550, scoreDGNLHN: 70, note: 'HL12 Khá' },
    { stt: 8, majorName: 'Kỹ thuật phục hồi chức năng', code: '7720603', scoreThiTN: 17, scoreHocBa: 19, scoreDGNLHCM: 550, scoreDGNLHN: 70, note: 'HL12 Khá' },
    { stt: 9, majorName: 'Luật', code: '7380101', scoreThiTN: 17, scoreHocBa: 18, scoreDGNLHCM: 520, scoreDGNLHN: 70 },
    { stt: 10, majorName: 'Luật Kinh tế', code: '7380107', scoreThiTN: 17, scoreHocBa: 18, scoreDGNLHCM: 520, scoreDGNLHN: 70 },
    { stt: 11, majorName: 'Công nghệ giáo dục', code: '7140247', scoreThiTN: 18, scoreHocBa: 18, scoreDGNLHCM: 520, scoreDGNLHN: 70 },
    { stt: 12, majorName: 'Thanh Nhạc', code: '7210205', scoreThiTN: 15, scoreHocBa: 18, scoreDGNLHCM: 550, scoreDGNLHN: 70 },
    { stt: 13, majorName: 'Piano', code: '7210208', scoreThiTN: 15, scoreHocBa: 18, scoreDGNLHCM: 550, scoreDGNLHN: 70 },
    { stt: 14, majorName: 'Diễn viên kịch, điện ảnh-truyền hình', code: '7210234', scoreThiTN: 15, scoreHocBa: 18, scoreDGNLHCM: 550, scoreDGNLHN: 70 },
    { stt: 15, majorName: 'Thiết kế đồ họa', code: '7210403', scoreThiTN: 15, scoreHocBa: 18, scoreDGNLHCM: 550, scoreDGNLHN: 70 },
    { stt: 16, majorName: 'Thiết kế thời trang', code: '7210404', scoreThiTN: 15, scoreHocBa: 18, scoreDGNLHCM: 550, scoreDGNLHN: 70 },
    { stt: 17, majorName: 'Ngôn ngữ Anh', code: '7220201', scoreThiTN: 15, scoreHocBa: 18, scoreDGNLHCM: 550, scoreDGNLHN: 70 },
    { stt: 18, majorName: 'Ngôn ngữ Trung Quốc', code: '7220204', scoreThiTN: 15, scoreHocBa: 18, scoreDGNLHCM: 550, scoreDGNLHN: 70 },
    { stt: 19, majorName: 'Kinh tế', code: '7310101', scoreThiTN: 15, scoreHocBa: 18, scoreDGNLHCM: 520, scoreDGNLHN: 70 },
    { stt: 20, majorName: 'Tâm lý học', code: '7310401', scoreThiTN: 15, scoreHocBa: 18, scoreDGNLHCM: 520, scoreDGNLHN: 70 },
    { stt: 21, majorName: 'Đông Phương học', code: '7310608', scoreThiTN: 15, scoreHocBa: 18, scoreDGNLHCM: 520, scoreDGNLHN: 70 },
    { stt: 22, majorName: 'Truyền thông đa phương tiện', code: '7320104', scoreThiTN: 15, scoreHocBa: 18, scoreDGNLHCM: 550, scoreDGNLHN: 70 },
    { stt: 23, majorName: 'Quan hệ công chúng', code: '7320108', scoreThiTN: 15, scoreHocBa: 18, scoreDGNLHCM: 550, scoreDGNLHN: 70 },
    { stt: 24, majorName: 'Quản trị kinh doanh', code: '7340101', scoreThiTN: 15, scoreHocBa: 18, scoreDGNLHCM: 520, scoreDGNLHN: 70 },
    { stt: 25, majorName: 'Marketing', code: '7340115', scoreThiTN: 15, scoreHocBa: 18, scoreDGNLHCM: 520, scoreDGNLHN: 70 },
    { stt: 26, majorName: 'Kinh doanh quốc tế', code: '7340120', scoreThiTN: 15, scoreHocBa: 18, scoreDGNLHCM: 520, scoreDGNLHN: 70 },
    { stt: 27, majorName: 'Thương mại điện tử', code: '7340122', scoreThiTN: 15, scoreHocBa: 18, scoreDGNLHCM: 520, scoreDGNLHN: 70 },
    { stt: 28, majorName: 'Tài chính - ngân hàng', code: '7340201', scoreThiTN: 15, scoreHocBa: 18, scoreDGNLHCM: 520, scoreDGNLHN: 70 },
    { stt: 29, majorName: 'Kế toán', code: '7340301', scoreThiTN: 15, scoreHocBa: 18, scoreDGNLHCM: 520, scoreDGNLHN: 70 },
    { stt: 30, majorName: 'Quản trị nhân lực', code: '7340404', scoreThiTN: 15, scoreHocBa: 18, scoreDGNLHCM: 520, scoreDGNLHN: 70 },
    { stt: 31, majorName: 'Công nghệ sinh học', code: '7420201', scoreThiTN: 15, scoreHocBa: 18, scoreDGNLHCM: 520, scoreDGNLHN: 70 },
    { stt: 32, majorName: 'Khoa học y sinh', code: '7420204', scoreThiTN: 15, scoreHocBa: 18, scoreDGNLHCM: 520, scoreDGNLHN: 70 },
    { stt: 33, majorName: 'Khoa học vật liệu', code: '7440122', scoreThiTN: 15, scoreHocBa: 18, scoreDGNLHCM: 520, scoreDGNLHN: 70 },
    { stt: 34, majorName: 'Khoa học dữ liệu', code: '7480108', scoreThiTN: 15, scoreHocBa: 18, scoreDGNLHCM: 520, scoreDGNLHN: 70 },
    { stt: 35, majorName: 'Mạng máy tính và truyền thông dữ liệu', code: '7480102', scoreThiTN: 15, scoreHocBa: 18, scoreDGNLHCM: 550, scoreDGNLHN: 70 },
    { stt: 36, majorName: 'Kỹ thuật phần mềm', code: '7480103', scoreThiTN: 15, scoreHocBa: 18, scoreDGNLHCM: 550, scoreDGNLHN: 70 },
    { stt: 37, majorName: 'Trí tuệ nhân tạo', code: '7480110', scoreThiTN: 15, scoreHocBa: 18, scoreDGNLHCM: 550, scoreDGNLHN: 70 },
    { stt: 38, majorName: 'Công nghệ thông tin', code: '7480201', scoreThiTN: 15, scoreHocBa: 18, scoreDGNLHCM: 550, scoreDGNLHN: 70 },
    { stt: 39, majorName: 'Công nghệ kỹ thuật cơ điện tử', code: '7510203', scoreThiTN: 15, scoreHocBa: 18, scoreDGNLHCM: 550, scoreDGNLHN: 70 },
    { stt: 40, majorName: 'Công nghệ kỹ thuật ô tô', code: '7510205', scoreThiTN: 15, scoreHocBa: 18, scoreDGNLHCM: 550, scoreDGNLHN: 70 },
    { stt: 41, majorName: 'Kỹ thuật điện, điện tử', code: '7510301', scoreThiTN: 15, scoreHocBa: 18, scoreDGNLHCM: 550, scoreDGNLHN: 70 }
  ];

  readonly heroStats = computed(() => {
    const methodsCount = this.admissionMethods().length;
    const timelineEvents = this.timeline().length;
    const programsTracked = this.scoreRows().length;
    const activeEvents = this.timeline().filter(event => event.status === 'active').length;

    return [
      {
        icon: 'rule',
        label: 'Phương thức xét tuyển',
        value: this.formatNumber(methodsCount)
      },
      {
        icon: 'event_available',
        label: 'Mốc thời gian',
        value: this.formatNumber(timelineEvents)
      },
      {
        icon: 'local_library',
        label: 'Ngành có điểm chuẩn',
        value: this.formatNumber(programsTracked)
      },
      {
        icon: 'schedule',
        label: 'Đang diễn ra',
        value: this.formatNumber(activeEvents)
      }
    ];
  });

  readonly nextEvent = computed(() => {
    const events = this.timeline();
    if (!events.length) {
      return null;
    }

    const activeEvent = events.find(event => event.status === 'active');
    if (activeEvent) {
      return activeEvent;
    }

    return events.find(event => event.status === 'upcoming') ?? null;
  });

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
        this.scoreRows.set(this.convertScores(data.scores));
        this.isLoading.set(false);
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
      return [];
    }

    return apiTimeline
      .sort((a, b) => new Date(a.start_date).getTime() - new Date(b.start_date).getTime())
      .map(event => {
        const month = this.getMonthDisplay(event.start_date);
        const status = this.getEventStatus(event.start_date, event.end_date);
        const displayDate = this.getDateRangeDisplay(event.start_date, event.end_date);
        
        return {
          month,
          displayDate,
          title: event.event_name,
          description: event.description || '',
          status,
          startDate: event.start_date,
          endDate: event.end_date
        };
      });
  }

  /**
   * Get month display from date string
   */
  private getMonthDisplay(dateString: string): string {
    if (!dateString) {
      return 'Đang cập nhật';
    }

    const date = new Date(dateString);
    if (!isNaN(date.getTime())) {
      const month = date.getMonth() + 1;
      return `Tháng ${month}`;
    }

    // Fallback: parse dd/mm (hoặc dd-mm) lấy phần tháng
    const match = dateString.match(/(\d{1,2})[\/-](\d{1,2})/);
    if (match && match[2]) {
      return `Tháng ${parseInt(match[2], 10)}`;
    }

    return 'Đang cập nhật';
  }

  /**
   * Format date range dd/MM (/yyyy if khác năm) cho timeline
   */
  private getDateRangeDisplay(startDate: string, endDate?: string): string {
    if (!startDate) return 'Đang cập nhật';
    const start = new Date(startDate);
    const end = endDate ? new Date(endDate) : start;

    const isValidStart = !isNaN(start.getTime());
    const isValidEnd = !isNaN(end.getTime());

    const fmt = (d: Date) => {
      const dd = d.getDate().toString().padStart(2, '0');
      const mm = (d.getMonth() + 1).toString().padStart(2, '0');
      return `${dd}/${mm}/${d.getFullYear()}`;
    };

    if (isValidStart && isValidEnd) {
      if (start.toDateString() === end.toDateString()) {
        return fmt(start);
      }
      return `${fmt(start)} - ${fmt(end)}`;
    }

    // Fallback simple text
    return endDate ? `${startDate} - ${endDate}` : startDate;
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
   * Convert API scores to table format
   */
  private convertScores(apiScores: AdmissionScore[]): ScoreRow[] {
    if (!apiScores || apiScores.length === 0) {
      this.scoreYears.set([]);
      return [];
    }

    const sortedYears = Array.from(new Set(apiScores.map(score => score.year)))
      .sort((a, b) => b - a)
      .slice(0, 3);
    this.scoreYears.set(sortedYears);

    const rows = new Map<string, ScoreRow>();

    apiScores.forEach(score => {
      const key = `${score.major_id}-${score.combination_code}`;
      if (!rows.has(key)) {
        rows.set(key, {
          key,
          majorName: score.major_name || `Ngành ${score.major_id}`,
          combinationCode: score.combination_code,
          combinationName: score.combination_name,
          scores: {}
        });
      }

      const entry = rows.get(key)!;
      entry.scores[score.year] = score.score;
    });

    return Array.from(rows.values()).sort((a, b) => a.majorName.localeCompare(b.majorName));
  }

  navigateToPrograms(): void {
    this.router.navigate(['/programs']);
  }

  registerNow(): void {
    this.router.navigate(['/contact'], {
      queryParams: { topic: 'admission' }
    });
  }

  openChatbot(): void {
    this.router.navigate(['/public-chatbot']);
  }

  downloadGuide(): void {
    this.router.navigate(['/resources'], {
      queryParams: { category: 'admission-guide' }
    });
  }

  private formatNumber(value: number): string {
    if (!value) {
      return '—';
    }
    return value >= 1000 ? value.toLocaleString('vi-VN') : value.toString();
  }
}
