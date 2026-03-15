import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatButtonModule } from '@angular/material/button';
import { Subject, takeUntil } from 'rxjs';
import { environment } from '../../../../environments/environment';

interface MyApplication {
  id: number;
  scholarship: {
    name: string;
    amount: number;
    type: string;
  };
  status: string;
  application_date: string;
  review_notes?: string;
}

@Component({
  selector: 'app-my-scholarship-applications',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatChipsModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatButtonModule
  ],
  template: `
    <div class="page">
      <div class="header">
        <button mat-button (click)="goBack()">
          <mat-icon>arrow_back</mat-icon>
          Quay lại
        </button>
        <h2>Đơn học bổng đã nộp</h2>
      </div>

      <div *ngIf="isLoading" class="loading">
        <mat-spinner diameter="32"></mat-spinner>
      </div>

      <div *ngIf="!isLoading && applications.length === 0" class="empty">
        <mat-icon>assignment</mat-icon>
        <p>Chưa có đơn học bổng nào.</p>
      </div>

      <table mat-table [dataSource]="applications" *ngIf="!isLoading && applications.length">
        <ng-container matColumnDef="name">
          <th mat-header-cell *matHeaderCellDef>Học bổng</th>
          <td mat-cell *matCellDef="let app">{{ app.scholarship?.name }}</td>
        </ng-container>

        <ng-container matColumnDef="amount">
          <th mat-header-cell *matHeaderCellDef>Giá trị</th>
          <td mat-cell *matCellDef="let app">{{ formatCurrency(app.scholarship?.amount) }}</td>
        </ng-container>

        <ng-container matColumnDef="type">
          <th mat-header-cell *matHeaderCellDef>Loại</th>
          <td mat-cell *matCellDef="let app">{{ app.scholarship?.type }}</td>
        </ng-container>

        <ng-container matColumnDef="status">
          <th mat-header-cell *matHeaderCellDef>Trạng thái</th>
          <td mat-cell *matCellDef="let app">
            <mat-chip [ngClass]="chipClass(app.status)" selected>{{ getStatusLabel(app.status) }}</mat-chip>
          </td>
        </ng-container>

        <ng-container matColumnDef="date">
          <th mat-header-cell *matHeaderCellDef>Ngày nộp</th>
          <td mat-cell *matCellDef="let app">{{ app.application_date | date:'dd/MM/yyyy' }}</td>
        </ng-container>

        <ng-container matColumnDef="notes">
          <th mat-header-cell *matHeaderCellDef>Ghi chú</th>
          <td mat-cell *matCellDef="let app">{{ app.review_notes || '-' }}</td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
      </table>
    </div>
  `,
  styles: [`
    .page { padding: 16px; }
    h2 { margin: 0 0 12px; font-weight: 700; }
    .loading, .empty { display: flex; align-items: center; gap: 8px; color: #475569; }
    table { width: 100%; }
    th { font-weight: 700; }
    .chip-pending { background: #eef2ff; color: #4338ca; }
    .chip-reviewing { background: #e0f2fe; color: #0369a1; }
    .chip-approved { background: #ecfdf3; color: #15803d; }
    .chip-rejected { background: #fef2f2; color: #b91c1c; }
    .chip-withdrawn { background: #f8fafc; color: #475569; }
    .chip-need-more { background: #fff7ed; color: #c2410c; }
  `]
})
export class MyScholarshipApplicationsComponent implements OnInit, OnDestroy {
  applications: MyApplication[] = [];
  isLoading = false;
  displayedColumns = ['name', 'amount', 'type', 'status', 'date', 'notes'];
  private destroy$ = new Subject<void>();
  private apiUrl = `${environment.apiUrl}/students/scholarships/my-applications`;

  constructor(private http: HttpClient, private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.fetch();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  fetch(): void {
    this.isLoading = true;
    this.http.get<any>(this.apiUrl)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (resp) => {
          this.applications = resp?.data?.applications || resp?.data || [];
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Load my applications failed:', err);
          this.snackBar.open('Không thể tải danh sách đơn', 'Đóng', { duration: 3000 });
          this.isLoading = false;
        }
      });
  }

  getStatusColor(status: string): 'primary' | 'accent' | 'warn' | '' {
    if (status === 'approved') return 'primary';
    if (status === 'reviewing') return 'accent';
    if (status === 'rejected' || status === 'withdrawn' || status === 'needs_more_info') return 'warn';
    return '';
  }

  getStatusLabel(status: string): string {
    const map: any = {
      pending: 'Chờ duyệt',
      reviewing: 'Đang xét',
      approved: 'Đã duyệt',
      rejected: 'Từ chối',
      withdrawn: 'Đã rút',
      needs_more_info: 'Yêu cầu bổ sung'
    };
    return map[status] || 'Chờ duyệt';
  }

  chipClass(status: string): string {
    const map: any = {
      pending: 'chip-pending',
      reviewing: 'chip-reviewing',
      approved: 'chip-approved',
      rejected: 'chip-rejected',
      withdrawn: 'chip-withdrawn',
      needs_more_info: 'chip-need-more'
    };
    return map[status] || 'chip-pending';
  }

  formatCurrency(amount: number): string {
    if (!amount) return '-';
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  }

  goBack(): void {
    window.history.back();
  }
}












