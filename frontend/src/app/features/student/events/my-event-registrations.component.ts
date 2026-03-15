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

interface MyEventRegistration {
  id: number;
  status: 'registered' | 'attended' | 'absent' | 'cancelled';
  registration_date: string;
  event: {
    id: number;
    title: string;
    category: string;
    event_date: string;
    start_time: string;
    location?: string;
    status: string;
  };
}

@Component({
  selector: 'app-my-event-registrations',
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
        <h2>Đăng ký sự kiện của tôi</h2>
      </div>

      <div *ngIf="isLoading" class="loading">
        <mat-spinner diameter="32"></mat-spinner>
      </div>

      <div *ngIf="!isLoading && registrations.length === 0" class="empty">
        <mat-icon>event_busy</mat-icon>
        <p>Chưa có đăng ký sự kiện.</p>
      </div>

      <table mat-table [dataSource]="registrations" *ngIf="!isLoading && registrations.length">
        <ng-container matColumnDef="title">
          <th mat-header-cell *matHeaderCellDef>Sự kiện</th>
          <td mat-cell *matCellDef="let r">
            <div class="name">{{ r.event?.title }}</div>
            <div class="sub">{{ r.event?.event_date | date:'dd/MM/yyyy' }} · {{ r.event?.start_time }} <span *ngIf="r.event?.location">· {{ r.event?.location }}</span></div>
          </td>
        </ng-container>

        <ng-container matColumnDef="status">
          <th mat-header-cell *matHeaderCellDef>Trạng thái</th>
          <td mat-cell *matCellDef="let r">
            <mat-chip [ngClass]="chipClass(r.status)" selected>{{ statusLabel(r.status) }}</mat-chip>
          </td>
        </ng-container>

        <ng-container matColumnDef="date">
          <th mat-header-cell *matHeaderCellDef>Ngày đăng ký</th>
          <td mat-cell *matCellDef="let r">{{ r.registration_date | date:'dd/MM/yyyy' }}</td>
        </ng-container>

        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef>Thao tác</th>
          <td mat-cell *matCellDef="let r">
            <button
              mat-button
              color="warn"
              (click)="cancel(r)"
              [disabled]="r.status !== 'registered' || isCancelling(r)"
            >Hủy đăng ký</button>
            <mat-spinner *ngIf="isCancelling(r)" diameter="20"></mat-spinner>
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
      </table>
    </div>
  `,
  styles: [`
    .page { padding: 16px; }
    .header { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
    h2 { margin: 0; font-weight: 700; }
    .loading, .empty { display: flex; align-items: center; gap: 8px; color: #475569; }
    table { width: 100%; }
    th { font-weight: 700; }
    .name { font-weight: 600; }
    .sub { color: #475569; font-size: 12px; }
    .chip-registered { background: #e0f2fe; color: #0369a1; }
    .chip-attended { background: #ecfdf3; color: #15803d; }
    .chip-absent { background: #fef2f2; color: #b91c1c; }
    .chip-cancelled { background: #f8fafc; color: #475569; }
  `]
})
export class MyEventRegistrationsComponent implements OnInit, OnDestroy {
  registrations: MyEventRegistration[] = [];
  isLoading = false;
  cancellingId: number | null = null;
  displayedColumns = ['title', 'status', 'date', 'actions'];
  private destroy$ = new Subject<void>();
  private apiUrl = `${environment.apiUrl}/students/events/my-registrations`;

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
          const data = resp?.data?.registrations || resp?.data || [];
          this.registrations = data;
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Load my registrations failed:', err);
          this.snackBar.open('Không thể tải danh sách đăng ký', 'Đóng', { duration: 3000 });
          this.isLoading = false;
        }
      });
  }

  cancel(reg: MyEventRegistration): void {
    this.cancellingId = reg.id;
    this.http.delete<any>(`${environment.apiUrl}/students/events/registrations/${reg.id}`)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (resp) => {
          this.snackBar.open(resp?.message || 'Đã hủy đăng ký', 'Đóng', { duration: 2500 });
          this.fetch();
          this.cancellingId = null;
        },
        error: (err) => {
          console.error('Cancel registration failed:', err);
          const msg = err?.error?.error?.message || 'Hủy đăng ký thất bại';
          this.snackBar.open(msg, 'Đóng', { duration: 3000 });
          this.cancellingId = null;
        }
      });
  }

  isCancelling(r: MyEventRegistration): boolean {
    return this.cancellingId === r.id;
  }

  statusLabel(status: string): string {
    const map: any = {
      registered: 'Đã đăng ký',
      attended: 'Đã tham dự',
      absent: 'Vắng',
      cancelled: 'Đã hủy'
    };
    return map[status] || status || '';
  }

  chipClass(status: string): string {
    const map: Record<string, string> = {
      registered: 'chip-registered',
      attended: 'chip-attended',
      absent: 'chip-absent',
      cancelled: 'chip-cancelled'
    };
    return map[status] || 'chip-registered';
  }

  goBack(): void {
    window.history.back();
  }
}

