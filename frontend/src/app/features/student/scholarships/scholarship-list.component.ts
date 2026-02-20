/**
 * ========================================
 * SCHOLARSHIP LIST COMPONENT
 * Display available scholarships with filters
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
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../../environments/environment';

interface Scholarship {
  id: number;
  name: string;
  description: string;
  amount: number;
  type: string;
  provider: string;
  eligibility: string;
  min_gpa: number | null;
  max_recipients: number | null;
  current_recipients: number;
  semester: string;
  academic_year: string;
  start_date: string;
  end_date: string;
  announcement_date: string | null;
  status: 'upcoming' | 'open' | 'closed' | 'announced';
  required_documents: string;
  contact_email: string | null;
  contact_phone: string | null;
  // Calculated fields
  days_remaining?: number;
  is_urgent?: boolean;
  is_full?: boolean;
  can_apply: boolean;
}

@Component({
  selector: 'app-scholarship-list',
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
    MatTooltipModule,
    MatProgressBarModule
  ],
  templateUrl: './scholarship-list.component.html',
  styleUrls: ['./scholarship-list.component.scss']
})
export class ScholarshipListComponent implements OnInit, OnDestroy {
  scholarships: Scholarship[] = [];
  filteredScholarships: Scholarship[] = [];
  isLoading = false;
  errorMessage = '';

  // Filters
  selectedType = 'all';
  selectedStatus = 'all';
  minAmount = 0;
  maxAmount = 100000000;

  scholarshipTypes = [
    { value: 'all', label: 'Tất cả loại' },
    { value: 'merit', label: 'Học bổng khuyến khích học tập' },
    { value: 'need_based', label: 'Học bổng chính sách xã hội' },
    { value: 'full', label: 'Học bổng toàn phần' },
    { value: 'partial', label: 'Học bổng một phần' },
    { value: 'research', label: 'Học bổng nghiên cứu' },
    { value: 'sports', label: 'Học bổng thể thao' },
    { value: 'talent', label: 'Học bổng tài năng' }
  ];

  statusOptions = [
    { value: 'all', label: 'Tất cả trạng thái' },
    { value: 'upcoming', label: 'Sắp mở' },
    { value: 'open', label: 'Đang mở' },
    { value: 'closed', label: 'Đã đóng' },
    { value: 'announced', label: 'Đã công bố kết quả' }
  ];

  private destroy$ = new Subject<void>();
  private apiUrl = `${environment.apiUrl}/students/scholarships`;

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadScholarships();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadScholarships(): void {
    this.isLoading = true;
    this.errorMessage = '';

    let params = new HttpParams();
    if (this.selectedType !== 'all') {
      params = params.set('type', this.selectedType);
    }
    if (this.selectedStatus !== 'all') {
      params = params.set('status', this.selectedStatus);
    }
    if (this.minAmount > 0) {
      params = params.set('min_amount', this.minAmount.toString());
    }
    if (this.maxAmount < 100000000) {
      params = params.set('max_amount', this.maxAmount.toString());
    }

    this.http.get<any>(this.apiUrl, { params })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response.success) {
            const scholarships = response.data.scholarships || [];
            this.scholarships = scholarships.map((s: Scholarship) => {
              const canApply = this.computeCanApply(s);
              return { ...s, can_apply: canApply };
            });
            this.applyFilters();
          }
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Failed to load scholarships:', error);
          this.errorMessage = 'Không thể tải danh sách học bổng. Vui lòng thử lại sau.';
          this.isLoading = false;
        }
      });
  }

  private computeCanApply(s: Scholarship): boolean {
    if (s.status !== 'open') return false;
    if (s.is_full) return false;
    if (s.days_remaining !== undefined && s.days_remaining <= 0) return false;
    return true;
  }

  applyFilters(): void {
    this.filteredScholarships = this.scholarships;
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  }

  getTypeLabel(type: string): string {
    const found = this.scholarshipTypes.find(t => t.value === type);
    return found ? found.label : type;
  }

  getStatusColor(scholarship: Scholarship): string {
    if (scholarship.is_full) return 'warn';
    if (scholarship.is_urgent) return 'warn';
    if (scholarship.status === 'open') return 'primary';
    if (scholarship.status === 'upcoming') return 'accent';
    return 'basic';
  }

  getStatusLabel(scholarship: Scholarship): string {
    if (scholarship.is_full) return 'ĐÃ ĐỦ';
    if (scholarship.is_urgent) return 'GẤP';
    if (scholarship.status === 'open') return 'ĐANG MỞ';
    if (scholarship.status === 'upcoming') return 'SẮP MỞ';
    if (scholarship.status === 'closed') return 'ĐÃ ĐÓNG';
    return scholarship.status.toUpperCase();
  }

  getDaysText(scholarship: Scholarship): string {
    if (!scholarship.days_remaining) return '';
    const days = scholarship.days_remaining;
    if (days < 0) return 'Đã hết hạn';
    if (days === 0) return 'Hôm nay';
    if (days === 1) return 'Ngày mai';
    return `Còn ${days} ngày`;
  }

  viewDetails(scholarshipId: number): void {
    this.router.navigate(['/student/scholarships', scholarshipId]);
  }

  applyForScholarship(scholarship: Scholarship, event: Event): void {
    event.stopPropagation();
    if (!scholarship.can_apply) {
      return;
    }
    this.router.navigate(['/student/scholarships', scholarship.id, 'apply']);
  }

  viewMyApplications(): void {
    this.router.navigate(['/student/scholarships/my-applications']);
  }
}
