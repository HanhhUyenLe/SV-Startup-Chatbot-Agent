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
        
        return {
          month,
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
