/**
 * ========================================
 * EXAM CONFLICTS COMPONENT
 * Show exam scheduling conflicts
 * ========================================
 */

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatExpansionModule } from '@angular/material/expansion';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ExamService, ExamConflict } from '../../../core/services/exam.service';

@Component({
  selector: 'app-exam-conflicts',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatExpansionModule
  ],
  template: `
    <div class="conflicts-container">
      <mat-card class="header-card">
        <mat-card-header>
          <mat-card-title>
            <mat-icon>warning</mat-icon>
            Kiểm Tra Xung Đột Lịch Thi
          </mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <p class="description">
            Hệ thống tự động phát hiện các ngày có 2 hoặc nhiều kỳ thi để bạn có thể chuẩn bị tốt hơn.
          </p>
        </mat-card-content>
      </mat-card>

      <div *ngIf="loading" class="loading">
        <mat-spinner></mat-spinner>
        <p>Đang kiểm tra xung đột...</p>
      </div>

      <!-- No Conflicts -->
      <mat-card *ngIf="!loading && !hasConflicts" class="success-card">
        <mat-card-content>
          <mat-icon class="success-icon">check_circle</mat-icon>
          <h2>Không có xung đột!</h2>
          <p>Lịch thi của bạn không có ngày nào có 2 kỳ thi trở lên.</p>
          <p class="summary">Tổng số: {{ totalExamsChecked }} kỳ thi</p>
        </mat-card-content>
      </mat-card>

      <!-- Has Conflicts -->
      <div *ngIf="!loading && hasConflicts" class="conflicts-list">
        <mat-card class="warning-card">
          <mat-card-content>
            <div class="warning-header">
              <mat-icon>error_outline</mat-icon>
              <div>
                <h3>Phát hiện {{ conflictCount }} ngày có xung đột</h3>
                <p>Có {{ conflictCount }} ngày bạn phải thi 2 hoặc nhiều môn.</p>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-accordion class="conflicts-accordion">
          <mat-expansion-panel *ngFor="let conflict of conflicts; let i = index" 
                               [expanded]="i === 0">
            <mat-expansion-panel-header>
              <mat-panel-title>
                <mat-icon class="conflict-icon">event_busy</mat-icon>
                <span class="conflict-date">{{ formatDate(conflict.date) }}</span>
                <span class="exam-count-badge">{{ conflict.examCount }} kỳ thi</span>
              </mat-panel-title>
            </mat-expansion-panel-header>

            <div class="conflict-details">
              <p class="conflict-warning">
                <mat-icon>warning</mat-icon>
                Bạn có {{ conflict.examCount }} kỳ thi trong cùng một ngày:
              </p>

              <div class="exam-timeline">
                <div *ngFor="let exam of conflict.exams" class="exam-in-conflict">
                  <div class="timeline-marker"></div>
                  <div class="exam-card-small">
                    <div class="exam-time-slot">
                      <mat-icon>access_time</mat-icon>
                      <strong>{{ exam.startTime }}</strong>
                      <span class="duration">({{ exam.duration }} phút)</span>
                    </div>
                    <div class="exam-course">
                      <mat-icon>book</mat-icon>
                      <div>
                        <div class="course-code">{{ exam.courseCode }}</div>
                        <div class="course-name">{{ exam.courseName }}</div>
                      </div>
                    </div>
                    <div class="exam-room">
                      <mat-icon>room</mat-icon>
                      <span>{{ exam.room }}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div class="conflict-actions">
                <p class="suggestion">
                  <mat-icon>lightbulb</mat-icon>
                  <strong>Gợi ý:</strong> Chuẩn bị kỹ lưỡng cho cả {{ conflict.examCount }} môn. 
                  Nếu có thể, hãy liên hệ phòng đào tạo để xem xét sắp xếp lại lịch thi.
                </p>
              </div>
            </div>
          </mat-expansion-panel>
        </mat-accordion>

        <mat-card class="summary-card">
          <mat-card-content>
            <h4>Tổng kết</h4>
            <div class="summary-stats">
              <div class="stat-item">
                <mat-icon>event</mat-icon>
                <div>
                  <div class="stat-value">{{ totalExamsChecked }}</div>
                  <div class="stat-label">Tổng kỳ thi</div>
                </div>
              </div>
              <div class="stat-item">
                <mat-icon>warning</mat-icon>
                <div>
                  <div class="stat-value">{{ conflictCount }}</div>
                  <div class="stat-label">Ngày có xung đột</div>
                </div>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .conflicts-container {
      padding: 20px;
      max-width: 1000px;
      margin: 0 auto;
    }

    .header-card mat-card-title {
      display: flex;
      align-items: center;
      gap: 10px;
      color: #f57c00;
    }

    .description {
      margin-top: 10px;
      color: #666;
    }

    .loading {
      text-align: center;
      padding: 60px 20px;
    }

    .success-card {
      text-align: center;
      padding: 40px 20px;
      margin-top: 20px;
    }

    .success-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      color: #4caf50;
      margin-bottom: 16px;
    }

    .success-card h2 {
      color: #4caf50;
      margin: 10px 0;
    }

    .summary {
      margin-top: 20px;
      color: #666;
      font-style: italic;
    }

    .warning-card {
      margin: 20px 0;
      background: #fff3e0;
      border-left: 4px solid #ff9800;
    }

    .warning-header {
      display: flex;
      align-items: center;
      gap: 15px;
    }

    .warning-header mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: #f57c00;
    }

    .warning-header h3 {
      margin: 0 0 5px 0;
      color: #f57c00;
    }

    .warning-header p {
      margin: 0;
      color: #666;
    }

    .conflicts-accordion {
      margin-top: 20px;
    }

    .conflict-icon {
      color: #f44336;
      margin-right: 10px;
    }

    .conflict-date {
      font-weight: 500;
      flex: 1;
    }

    .exam-count-badge {
      background: #f44336;
      color: white;
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 13px;
      font-weight: 500;
    }

    .conflict-details {
      padding: 20px 0;
    }

    .conflict-warning {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px;
      background: #fff3f3;
      border-radius: 4px;
      color: #d32f2f;
      margin-bottom: 20px;
    }

    .exam-timeline {
      position: relative;
      padding-left: 20px;
    }

    .exam-in-conflict {
      position: relative;
      margin-bottom: 20px;
    }

    .timeline-marker {
      position: absolute;
      left: -20px;
      top: 20px;
      width: 12px;
      height: 12px;
      background: #f44336;
      border-radius: 50%;
      border: 3px solid white;
      box-shadow: 0 0 0 2px #f44336;
    }

    .exam-in-conflict:not(:last-child)::before {
      content: '';
      position: absolute;
      left: -15px;
      top: 32px;
      width: 2px;
      height: calc(100% - 12px);
      background: #ffcdd2;
    }

    .exam-card-small {
      background: white;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      padding: 16px;
    }

    .exam-time-slot {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 12px;
      font-size: 16px;
    }

    .duration {
      color: #666;
      font-size: 14px;
    }

    .exam-course {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      margin-bottom: 8px;
    }

    .course-code {
      font-weight: 500;
      color: #1976d2;
    }

    .course-name {
      color: #333;
      font-size: 14px;
    }

    .exam-room {
      display: flex;
      align-items: center;
      gap: 8px;
      color: #666;
      font-size: 14px;
    }

    .conflict-actions {
      margin-top: 20px;
      padding: 16px;
      background: #e3f2fd;
      border-radius: 8px;
    }

    .suggestion {
      display: flex;
      gap: 10px;
      margin: 0;
      line-height: 1.6;
    }

    .suggestion mat-icon {
      color: #1976d2;
    }

    .summary-card {
      margin-top: 20px;
    }

    .summary-stats {
      display: flex;
      gap: 30px;
      margin-top: 15px;
    }

    .stat-item {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .stat-item mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
      color: #757575;
    }

    .stat-value {
      font-size: 24px;
      font-weight: bold;
      color: #333;
    }

    .stat-label {
      font-size: 13px;
      color: #666;
    }
  `]
})
export class ExamConflictsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  loading = false;
  hasConflicts = false;
  conflictCount = 0;
  conflicts: ExamConflict[] = [];
  totalExamsChecked = 0;

  constructor(private examService: ExamService) {}

  ngOnInit(): void {
    this.checkConflicts();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  checkConflicts(): void {
    this.loading = true;

    this.examService.checkExamConflicts()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.hasConflicts = response.data.hasConflicts;
            this.conflictCount = response.data.conflictCount;
            this.conflicts = response.data.conflicts || [];
            this.totalExamsChecked = response.data.totalExamsChecked;
          }
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        }
      });
  }

  formatDate(dateStr: string): string {
    return this.examService.formatExamDate(dateStr);
  }
}
