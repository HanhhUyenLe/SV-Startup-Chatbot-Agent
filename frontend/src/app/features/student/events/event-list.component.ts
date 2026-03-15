/**
 * ========================================
 * EVENT LIST COMPONENT
 * Display upcoming events with registration
 * ========================================
 */

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Subject, takeUntil } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatBadgeModule } from '@angular/material/badge';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../../environments/environment';

interface Event {
  id: number;
  title: string;
  description: string;
  category: string;
  organizer: string;
  speaker: string | null;
  location: string;
  event_date: string;
  start_time: string;
  end_time: string | null;
  max_participants: number | null;
  current_participants: number;
  registration_deadline: string | null;
  status: string;
  is_registration_required: boolean;
  benefits: string;
  requirements: string | null;
  contact_email: string | null;
  // Calculated fields
  days_until?: number;
  is_today?: boolean;
  is_urgent?: boolean;
  is_full?: boolean;
}

@Component({
  selector: 'app-event-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatChipsModule,
    MatIconModule,
    MatButtonModule,
    MatSelectModule,
    MatFormFieldModule,
    MatProgressSpinnerModule,
    MatBadgeModule,
    MatSnackBarModule
  ],
  templateUrl: './event-list.component.html',
  styleUrls: ['./event-list.component.scss']
})
export class EventListComponent implements OnInit, OnDestroy {
  events: Event[] = [];
  isLoading = false;
  errorMessage = '';

  selectedCategory = 'all';
  
  categories = [
    { value: 'all', label: 'Tất cả loại' },
    { value: 'workshop', label: 'Workshop' },
    { value: 'seminar', label: 'Hội thảo' },
    { value: 'competition', label: 'Cuộc thi' },
    { value: 'career_fair', label: 'Ngày hội việc làm' },
    { value: 'cultural', label: 'Văn hóa' },
    { value: 'sports', label: 'Thể thao' },
    { value: 'volunteer', label: 'Tình nguyện' },
    { value: 'orientation', label: 'Định hướng' }
  ];

  private destroy$ = new Subject<void>();
  private apiUrl = `${environment.apiUrl}/students/events`;

  constructor(
    private http: HttpClient,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadEvents();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadEvents(): void {
    this.isLoading = true;
    this.errorMessage = '';

    let params = new HttpParams();
    if (this.selectedCategory !== 'all') {
      params = params.set('category', this.selectedCategory);
    }

    this.http.get<any>(this.apiUrl, { params })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.events = response.data.events || [];
          }
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Failed to load events:', error);
          this.errorMessage = 'Không thể tải danh sách sự kiện. Vui lòng thử lại sau.';
          this.isLoading = false;
        }
      });
  }

  getCategoryLabel(category: string): string {
    const found = this.categories.find(c => c.value === category);
    return found ? found.label : category;
  }

  getCategoryIcon(category: string): string {
    const icons: { [key: string]: string } = {
      workshop: 'construction',
      seminar: 'groups',
      competition: 'emoji_events',
      career_fair: 'work',
      cultural: 'theater_comedy',
      sports: 'sports_soccer',
      volunteer: 'volunteer_activism',
      orientation: 'explore'
    };
    return icons[category] || 'event';
  }

  getStatusColor(event: Event): string {
    if (event.is_full) return 'warn';
    if (event.is_urgent) return 'warn';
    if (event.is_today) return 'accent';
    return 'primary';
  }

  getDaysText(event: Event): string {
    if (!event.days_until) return '';
    const days = event.days_until;
    if (days < 0) return 'Đã qua';
    if (days === 0) return 'Hôm nay';
    if (days === 1) return 'Ngày mai';
    return `Còn ${days} ngày`;
  }

  parseBenefits(benefits: string): string[] {
    try {
      return JSON.parse(benefits);
    } catch {
      return [];
    }
  }

  registerForEvent(event: Event, clickEvent: MouseEvent): void {
    clickEvent.stopPropagation();
    
    if (!event.is_registration_required) {
      this.snackBar.open('Sự kiện này không yêu cầu đăng ký', 'Đóng', { duration: 3000 });
      return;
    }

    if (event.is_full) {
      this.snackBar.open('Sự kiện đã đầy', 'Đóng', { duration: 3000 });
      return;
    }

    // Call API to register
    this.http.post<any>(`${this.apiUrl}/${event.id}/register`, {})
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.snackBar.open('Đăng ký thành công!', 'Đóng', { duration: 3000 });
            this.loadEvents(); // Reload to update participant count
          }
        },
        error: (error) => {
          const errObj = error.error?.error || {};
          const code = errObj.code;
          const codeMessages: Record<string, string> = {
            ALREADY_REGISTERED: 'Bạn đã đăng ký sự kiện này.',
            EVENT_FULL: 'Sự kiện đã đủ người.',
            DEADLINE_PASSED: 'Đã hết hạn đăng ký.',
            EVENT_NOT_AVAILABLE: 'Sự kiện không mở đăng ký.',
            NO_REGISTRATION_NEEDED: 'Sự kiện không cần đăng ký.'
          };
          const message = code && codeMessages[code]
            ? codeMessages[code]
            : errObj.message || 'Đăng ký thất bại. Vui lòng thử lại.';
          this.snackBar.open(message, 'Đóng', { duration: 5000 });
        }
      });
  }

  viewDetails(eventId: number): void {
    // Navigate to event detail page (can implement later)
    console.log('View event:', eventId);
  }

  goMyRegistrations(): void {
    this.router.navigate(['/student/events/registrations']);
  }
}
