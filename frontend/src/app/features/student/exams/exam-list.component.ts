/**
 * ========================================
 * EXAM LIST COMPONENT
 * Display all student exams in table format
 * ========================================
 */

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ExamService, Exam, AllExamsResponse } from '../../../core/services/exam.service';

@Component({
  selector: 'app-exam-list',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatCardModule,
    MatChipsModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatSelectModule,
    MatFormFieldModule,
    FormsModule
  ],
  template: `
    <div class="exam-list-container">
      <!-- Header -->
      <mat-card class="header-card">
        <mat-card-header>
          <mat-card-title style="color: #0f172a;">
          
            Lịch Thi Của Tôi
          </mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <!-- Filters -->
        <div class="filters filters-card">
            <mat-form-field appearance="outline">
              <mat-label style="color: #0f172a;">Lọc theo</mat-label>
              <mat-select [(ngModel)]="selectedView" (selectionChange)="onViewChange()">
                <mat-option value="all">Tất cả</mat-option>
                <mat-option value="today">Hôm nay</mat-option>
                <mat-option value="upcoming">Sắp tới</mat-option>
                <mat-option value="past">Đã thi</mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline" class="semester-filter">
              <mat-label style="color: #0f172a;">Học kỳ</mat-label>
              <mat-select [(ngModel)]="selectedSemester" (selectionChange)="onFilterChange()">
                <mat-option value="">Tất cả</mat-option>
                <mat-option value="HK1">Học kỳ 1</mat-option>
                <mat-option value="HK2">Học kỳ 2</mat-option>
                <mat-option value="HK3">Học kỳ 3</mat-option>
              </mat-select>
            </mat-form-field>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Loading State -->
      <div *ngIf="loading" class="loading-container">
        <mat-spinner></mat-spinner>
        <p>Đang tải lịch thi...</p>
      </div>

      <!-- Error State -->
      <mat-card *ngIf="error && !loading" class="error-card">
        <mat-card-content>
          <mat-icon color="warn">error_outline</mat-icon>
          <p>{{ error }}</p>
          <button mat-raised-button color="primary" (click)="loadExams()">
            <mat-icon>refresh</mat-icon>
            Thử lại
          </button>
        </mat-card-content>
      </mat-card>

      <!-- Exam Sections -->
      <ng-container *ngIf="!loading && !error">
        <!-- Today's Exams -->
        <mat-card *ngIf="shouldShowSection('today') && todayExams.length > 0" class="exam-section today-section">
          <mat-card-header>
            <mat-card-title>
              <mat-icon class="section-icon">today</mat-icon>
              Hôm nay ({{ todayExams.length }})
            </mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="exam-grid">
              <div *ngFor="let exam of todayExams" class="exam-card urgent">
                <div class="exam-header">
                  <h3>{{ exam.course?.name || 'N/A' }}</h3>
                  <mat-chip class="type-chip today-chip">{{ getExamTypeName(exam.exam_type) }}</mat-chip>
                </div>
                <div class="exam-details">
                  <div class="detail-row">
                    <mat-icon>access_time</mat-icon>
                    <span>{{ exam.exam_time }} ({{ exam.duration }} phút)</span>
                  </div>
                  <div class="detail-row">
                    <mat-icon>room</mat-icon>
                    <span>{{ exam.room }}{{ exam.building ? ' - ' + exam.building : '' }}</span>
                  </div>
                  <div class="detail-row">
                    <mat-icon>school</mat-icon>
                    <span>{{ exam.course?.code || 'N/A' }} ({{ exam.course?.credits || 0 }} tín chỉ)</span>
                  </div>
                </div>
                <div class="exam-footer">
                  <mat-chip class="urgent-chip">
                    <mat-icon>warning</mat-icon>
                    THI HÔM NAY
                  </mat-chip>
                </div>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Upcoming Exams -->
        <mat-card *ngIf="shouldShowSection('upcoming') && upcomingExams.length > 0" class="exam-section upcoming-section">
          <mat-card-header>
            <mat-card-title>
              <mat-icon class="section-icon">schedule</mat-icon>
              Sắp tới ({{ upcomingExams.length }})
            </mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="exam-grid">
              <div *ngFor="let exam of upcomingExams" 
                   class="exam-card" 
                   [class.urgent]="isUrgentExam(exam)">
                <div class="exam-header">
                  <h3 style="color: #0f172a;">{{ exam.course?.name || 'N/A' }}</h3>
                  <mat-chip class="type-chip">{{ getExamTypeName(exam.exam_type) }}</mat-chip>
                </div>
                <div class="exam-details">
                  <div class="detail-row">
                    <mat-icon>event</mat-icon>
                    <span>{{ formatDate(exam.exam_date) }}</span>
                  </div>
                  <div class="detail-row">
                    <mat-icon>access_time</mat-icon>
                    <span>{{ exam.exam_time }} ({{ exam.duration }} phút)</span>
                  </div>
                  <div class="detail-row">
                    <mat-icon>room</mat-icon>
                    <span>{{ exam.room }}{{ exam.building ? ' - ' + exam.building : '' }}</span>
                  </div>
                </div>
                <div class="exam-footer">
                  <mat-chip 
                    [class]="isUrgentExam(exam) ? 'urgent-chip' : 'upcoming-chip'">
                    <mat-icon>{{ isUrgentExam(exam) ? 'warning' : 'schedule' }}</mat-icon>
                    {{ getDaysUntilText(exam.exam_date) }}
                  </mat-chip>
                </div>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Past Exams -->
        <mat-card *ngIf="shouldShowSection('past') && pastExams.length > 0" class="exam-section past-section">
          <mat-card-header>
            <mat-card-title>
              <mat-icon class="section-icon">history</mat-icon>
              Đã thi ({{ pastExams.length }})
            </mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="exam-grid">
              <div *ngFor="let exam of pastExams" class="exam-card past">
                <div class="exam-header">
                  <h3 style="color: #0f172a;">{{ exam.course?.name || 'N/A' }}</h3>
                  <mat-chip class="type-chip past-chip">{{ getExamTypeName(exam.exam_type) }}</mat-chip>
                </div>
                <div class="exam-details">
                  <div class="detail-row">
                    <mat-icon>event</mat-icon>
                    <span>{{ formatDate(exam.exam_date) }}</span>
                  </div>
                  <div class="detail-row">
                    <mat-icon>access_time</mat-icon>
                    <span>{{ exam.exam_time }}</span>
                  </div>
                  <div class="detail-row">
                    <mat-icon>check_circle</mat-icon>
                    <span>{{ getStatusText(exam.status) }}</span>
                  </div>
                </div>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Empty State -->
        <mat-card *ngIf="getTotalExams() === 0" class="empty-state">
          <mat-card-content>
            <mat-icon>event_busy</mat-icon>
            <h2>Không có lịch thi</h2>
            <p>{{ getEmptyStateMessage() }}</p>
          </mat-card-content>
        </mat-card>
      </ng-container>
    </div>
  `,
  styles: [`
    .exam-list-container {
      padding: 20px;
      max-width: 1400px;
      margin: 0 auto;
    }

    .header-card {
      margin-bottom: 20px;
    }

    .header-card mat-card-title {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 24px;
    }

    .filters {
      display: flex;
      gap: 15px;
      margin-top: 15px;
      flex-wrap: wrap;
    }

    .filters mat-form-field {
      flex: 1;
      min-width: 200px;
    }

    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px 20px;
      text-align: center;
    }

    .error-card {
      text-align: center;
      padding: 40px 20px;
    }

    .error-card mat-icon {
      font-size: 48px;
      height: 48px;
      width: 48px;
      margin-bottom: 10px;
    }

    .exam-section {
      margin-bottom: 20px;
    }

    .section-icon {
      margin-right: 10px;
    }

    .exam-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 20px;
      margin-top: 15px;
    }

    .exam-card {
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      padding: 16px;
      background: white;
      transition: all 0.3s ease;
    }

    .exam-card:hover {
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
      transform: translateY(-2px);
    }

    .exam-card.urgent {
      border-left: 4px solid #f44336;
      background: #fff3f3;
    }

    .exam-card.past {
      opacity: 0.7;
      background: #f5f5f5;
    }

    .exam-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 12px;
    }

    .exam-header h3 {
      margin: 0;
      font-size: 16px;
      font-weight: 500;
      flex: 1;
    }

    .type-chip {
      font-size: 11px;
      min-height: 24px;
      padding: 4px 8px;
    }

    .today-chip {
      background: #4caf50 !important;
      color: white !important;
    }

    .past-chip {
      background: #9e9e9e !important;
      color: white !important;
    }

    .exam-details {
      margin: 12px 0;
    }

    .detail-row {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 8px;
      font-size: 14px;
      color: #666;
    }

    .detail-row mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
      color: #757575;
    }

    .exam-footer {
      margin-top: 12px;
      display: flex;
      justify-content: flex-end;
    }

    .urgent-chip {
      background: #f44336 !important;
      color: white !important;
      font-weight: 500;
    }

    .upcoming-chip {
      background: #ff9800 !important;
      color: white !important;
    }

    .empty-state {
      text-align: center;
      padding: 60px 20px;
    }

    .empty-state mat-icon {
      font-size: 64px;
      height: 64px;
      width: 64px;
      color: #bdbdbd;
      margin-bottom: 16px;
    }

    .empty-state h2 {
      color: #757575;
      margin: 10px 0;
    }

    .empty-state p {
      color: #9e9e9e;
    }

    .today-section mat-card-title {
      color: #4caf50;
    }

    .upcoming-section mat-card-title {
      color: #ff9800;
    }

    .past-section mat-card-title {
      color: #757575;
    }
  `]
})
export class ExamListComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  loading = false;
  error = '';
  
  todayExams: Exam[] = [];
  upcomingExams: Exam[] = [];
  pastExams: Exam[] = [];
  
  selectedView: 'all' | 'today' | 'upcoming' | 'past' = 'all';
  selectedSemester = '';

  constructor(private examService: ExamService) {}

  ngOnInit(): void {
    this.loadExams();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadExams(): void {
    this.loading = true;
    this.error = '';

    const filters: any = {};
    if (this.selectedSemester) {
      filters.semester = this.selectedSemester;
    }

    this.examService.getMyExams(filters)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.todayExams = response.data.today || [];
            this.upcomingExams = response.data.upcoming || [];
            this.pastExams = response.data.past || [];
          }
          this.loading = false;
        },
        error: (err) => {
          this.error = err.message || 'Không thể tải lịch thi';
          this.loading = false;
        }
      });
  }

  onViewChange(): void {
    // View filter is handled in template
  }

  onFilterChange(): void {
    this.loadExams();
  }

  shouldShowSection(section: 'today' | 'upcoming' | 'past'): boolean {
    return this.selectedView === 'all' || this.selectedView === section;
  }

  getTotalExams(): number {
    let total = 0;
    if (this.shouldShowSection('today')) total += this.todayExams.length;
    if (this.shouldShowSection('upcoming')) total += this.upcomingExams.length;
    if (this.shouldShowSection('past')) total += this.pastExams.length;
    return total;
  }

  getEmptyStateMessage(): string {
    if (this.selectedView === 'today') {
      return 'Hôm nay không có lịch thi';
    } else if (this.selectedView === 'upcoming') {
      return 'Không có kỳ thi nào sắp tới';
    } else if (this.selectedView === 'past') {
      return 'Chưa có kỳ thi nào đã hoàn thành';
    }
    return 'Bạn chưa có lịch thi nào';
  }

  isUrgentExam(exam: Exam): boolean {
    return this.examService.isExamUrgent(exam.exam_date);
  }

  getDaysUntilText(examDate: string | Date): string {
    const dateStr = typeof examDate === 'string' ? examDate : examDate.toISOString().split('T')[0];
    const days = this.examService.calculateDaysUntil(dateStr);
    if (days === 0) return 'Hôm nay';
    if (days === 1) return 'Ngày mai';
    if (days <= 7) return `Còn ${days} ngày`;
    return `${days} ngày nữa`;
  }

  formatDate(date: string | Date): string {
    const dateStr = typeof date === 'string' ? date : date.toISOString().split('T')[0];
    return this.examService.formatExamDate(dateStr);
  }

  getExamTypeName(type: string): string {
    return this.examService.getExamTypeDisplayName(type as Exam['exam_type']);
  }

  getStatusText(status: string): string {
    const statusMap: Record<string, string> = {
      'scheduled': 'Đã lên lịch',
      'completed': 'Đã hoàn thành',
      'cancelled': 'Đã hủy',
      'postponed': 'Hoãn lại'
    };
    return statusMap[status] || status;
  }
}
