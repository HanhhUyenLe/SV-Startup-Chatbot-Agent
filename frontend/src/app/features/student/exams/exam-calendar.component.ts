/**
 * ========================================
 * EXAM CALENDAR COMPONENT
 * Monthly calendar view of exams
 * ========================================
 */

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatBadgeModule } from '@angular/material/badge';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ExamService, MonthCalendar } from '../../../core/services/exam.service';

@Component({
  selector: 'app-exam-calendar',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatBadgeModule,
    MatTooltipModule
  ],
  template: `
    <div class="calendar-container">
      <mat-card class="header-card">
        <mat-card-header>
          <mat-card-title>
            <mat-icon>calendar_month</mat-icon>
            Lịch Thi Theo Tháng
          </mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <div class="year-selector">
            <button mat-icon-button (click)="changeYear(-1)">
              <mat-icon>chevron_left</mat-icon>
            </button>
            <h2>Năm học {{ selectedYear }}</h2>
            <button mat-icon-button (click)="changeYear(1)">
              <mat-icon>chevron_right</mat-icon>
            </button>
          </div>
        </mat-card-content>
      </mat-card>

      <div *ngIf="loading" class="loading">
        <mat-spinner></mat-spinner>
        <p>Đang tải lịch...</p>
      </div>

      <div *ngIf="!loading && calendar.length === 0" class="empty-state">
        <mat-icon>event_busy</mat-icon>
        <h3>Không có lịch thi năm {{ selectedYear }}</h3>
      </div>

      <div *ngIf="!loading && calendar.length > 0" class="calendar-grid">
        <mat-card *ngFor="let month of calendar" class="month-card">
          <mat-card-header>
            <mat-card-title>
              {{ month.monthName }} {{ month.year }}
              <span class="exam-count" [matBadge]="month.exams.length" matBadgeColor="accent"></span>
            </mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="exam-list">
              <div *ngFor="let exam of month.exams" 
                   class="exam-item"
                   [class.urgent]="isUrgent(exam.exam_date)"
                   [matTooltip]="getExamTooltip(exam)">
                <div class="exam-date">
                  <div class="day">{{ getDay(exam.exam_date) }}</div>
                  <div class="month-abbr">Th{{ month.month }}</div>
                </div>
                <div class="exam-info">
                  <div class="course-name">{{ exam.course?.name }}</div>
                  <div class="exam-details-small">
                    <mat-icon>access_time</mat-icon>
                    {{ exam.exam_time }} - {{ exam.room }}
                  </div>
                </div>
                <mat-icon *ngIf="isUrgent(exam.exam_date)" class="urgent-icon">warning</mat-icon>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .calendar-container {
      padding: 20px;
      max-width: 1400px;
      margin: 0 auto;
    }

    .header-card mat-card-title {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .year-selector {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 20px;
      margin-top: 15px;
    }

    .year-selector h2 {
      margin: 0;
      min-width: 150px;
      text-align: center;
    }

    .loading, .empty-state {
      text-align: center;
      padding: 60px 20px;
    }

    .empty-state mat-icon {
      font-size: 64px;
      height: 64px;
      width: 64px;
      color: #bdbdbd;
    }

    .calendar-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
      gap: 20px;
      margin-top: 20px;
    }

    .month-card {
      min-height: 200px;
    }

    .exam-count {
      margin-left: 10px;
    }

    .exam-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-top: 10px;
    }

    .exam-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px;
      border-radius: 8px;
      background: #f5f5f5;
      transition: all 0.2s;
    }

    .exam-item:hover {
      background: #e0e0e0;
      transform: translateX(4px);
    }

    .exam-item.urgent {
      background: #fff3f3;
      border-left: 3px solid #f44336;
    }

    .exam-date {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-width: 50px;
      padding: 8px;
      background: white;
      border-radius: 6px;
    }

    .day {
      font-size: 24px;
      font-weight: bold;
      color: #1976d2;
    }

    .month-abbr {
      font-size: 12px;
      color: #757575;
    }

    .exam-info {
      flex: 1;
    }

    .course-name {
      font-weight: 500;
      margin-bottom: 4px;
    }

    .exam-details-small {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 13px;
      color: #666;
    }

    .exam-details-small mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
    }

    .urgent-icon {
      color: #f44336;
    }
  `]
})
export class ExamCalendarComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  loading = false;
  selectedYear = new Date().getFullYear();
  calendar: MonthCalendar[] = [];

  constructor(private examService: ExamService) {}

  ngOnInit(): void {
    this.loadCalendar();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadCalendar(): void {
    this.loading = true;
    
    this.examService.getExamCalendar(this.selectedYear)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.calendar = response.data.calendar || [];
          }
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        }
      });
  }

  changeYear(delta: number): void {
    this.selectedYear += delta;
    this.loadCalendar();
  }

  getDay(date: string | Date): string {
    const d = new Date(date);
    return d.getDate().toString();
  }

  isUrgent(date: string | Date): boolean {
    const dateStr = typeof date === 'string' ? date : date.toISOString().split('T')[0];
    return this.examService.isExamUrgent(dateStr);
  }

  getExamTooltip(exam: any): string {
    return `${exam.course?.code || 'N/A'} - ${this.examService.getExamTypeDisplayName(exam.exam_type)}
Thời gian: ${exam.exam_time} (${exam.duration} phút)
Phòng: ${exam.room}${exam.building ? ' - ' + exam.building : ''}`;
  }
}
