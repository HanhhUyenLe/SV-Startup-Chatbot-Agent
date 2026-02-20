import { Component, OnInit, OnDestroy, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpParams } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { Subject, takeUntil } from 'rxjs';
import { environment } from '../../../../environments/environment';

interface AdminRegistration {
  id: number;
  status: string;
  registration_date: string;
  notes?: string;
  check_in_time?: string;
  event?: {
    id: number;
    title: string;
    category: string;
    event_date: string;
    start_time: string;
    status: string;
  };
  student?: {
    student_code: string;
    user?: {
      full_name: string;
      email: string;
    };
  };
}

@Component({
  selector: 'app-admin-event-registrations',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatButtonModule,
    MatChipsModule,
    MatIconModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatDialogModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule
  ],
  template: `
    <div class="page">
      <h2>Đăng ký sự kiện</h2>
      <div class="filters">
        <mat-form-field appearance="outline">
          <mat-select [(ngModel)]="status" (selectionChange)="fetch()">
            <mat-option value="">Tất cả trạng thái</mat-option>
            <mat-option value="registered">Đã đăng ký</mat-option>
            <mat-option value="attended">Đã tham dự</mat-option>
            <mat-option value="absent">Vắng</mat-option>
            <mat-option value="cancelled">Đã hủy</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <input matInput placeholder="Tìm MSSV/Email/Tên" [(ngModel)]="search" (keyup.enter)="fetch()" />
        </mat-form-field>
        <button mat-raised-button color="primary" (click)="fetch()">Lọc</button>
      </div>

      <div *ngIf="isLoading" class="loading">
        <mat-spinner diameter="32"></mat-spinner>
      </div>

      <table mat-table [dataSource]="registrations" *ngIf="!isLoading && registrations.length">
        <ng-container matColumnDef="student">
          <th mat-header-cell *matHeaderCellDef>Sinh viên</th>
          <td mat-cell *matCellDef="let reg">
            <div class="student">
              <div class="name">{{ reg.student?.user?.full_name }}</div>
              <div class="sub">{{ reg.student?.student_code }} · {{ reg.student?.user?.email }}</div>
            </div>
          </td>
        </ng-container>

        <ng-container matColumnDef="event">
          <th mat-header-cell *matHeaderCellDef>Sự kiện</th>
          <td mat-cell *matCellDef="let reg">
            <div class="name">{{ reg.event?.title }}</div>
            <div class="sub">{{ reg.event?.event_date | date:'dd/MM/yyyy' }} · {{ reg.event?.start_time }}</div>
          </td>
        </ng-container>

        <ng-container matColumnDef="status">
          <th mat-header-cell *matHeaderCellDef>Trạng thái</th>
          <td mat-cell *matCellDef="let reg">
            <mat-chip [ngClass]="chipClass(reg.status)" selected>{{ statusLabel(reg.status) }}</mat-chip>
          </td>
        </ng-container>

        <ng-container matColumnDef="date">
          <th mat-header-cell *matHeaderCellDef>Ngày đăng ký</th>
          <td mat-cell *matCellDef="let reg">{{ reg.registration_date | date:'dd/MM/yyyy' }}</td>
        </ng-container>

        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef>Thao tác</th>
          <td mat-cell *matCellDef="let reg">
            <button mat-button (click)="view(reg)">Xem</button>
            <button
              mat-button
              color="primary"
              (click)="update(reg, 'attended')"
              [disabled]="!canUpdate(reg.status) || isUpdating(reg)"
            >Đánh dấu tham dự</button>
            <button
              mat-button
              color="warn"
              (click)="update(reg, 'absent')"
              [disabled]="!canUpdate(reg.status) || isUpdating(reg)"
            >Đánh dấu vắng</button>
            <button
              mat-stroked-button
              color="accent"
              (click)="update(reg, 'cancelled')"
              [disabled]="!canUpdate(reg.status) || isUpdating(reg)"
            >Hủy</button>
            <mat-spinner *ngIf="isUpdating(reg)" diameter="20"></mat-spinner>
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
      </table>

      <div *ngIf="!isLoading && !registrations.length" class="empty">
        <mat-icon>assignment</mat-icon>
        <p>Chưa có đăng ký sự kiện.</p>
      </div>
    </div>
  `,
  styles: [`
    .page { padding: 16px; }
    h2 { margin: 0 0 12px; font-weight: 700; }
    .filters { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; margin-bottom: 12px; }
    .loading, .empty { display: flex; align-items: center; gap: 8px; color: #475569; }
    table { width: 100%; }
    th { font-weight: 700; }
    .student .name { font-weight: 600; }
    .student .sub { color: #475569; font-size: 12px; }
    .chip-registered { background: #e0f2fe; color: #0369a1; }
    .chip-attended { background: #ecfdf3; color: #15803d; }
    .chip-absent { background: #fef2f2; color: #b91c1c; }
    .chip-cancelled { background: #f8fafc; color: #475569; }
  `]
})
export class AdminEventRegistrationsComponent implements OnInit, OnDestroy {
  registrations: AdminRegistration[] = [];
  isLoading = false;
  status = '';
  search = '';
  updatingId: number | null = null;
  displayedColumns = ['student', 'event', 'status', 'date', 'actions'];
  private destroy$ = new Subject<void>();
  private apiUrl = `${environment.apiUrl}/admin/events/registrations`;

  constructor(private http: HttpClient, private snackBar: MatSnackBar, private dialog: MatDialog) {}

  ngOnInit(): void {
    this.fetch();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  fetch(): void {
    this.isLoading = true;
    let params = new HttpParams();
    if (this.status) params = params.set('status', this.status);
    if (this.search) params = params.set('search', this.search);

    this.http.get<any>(this.apiUrl, { params })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (resp) => {
          const data = resp?.data || [];
          this.registrations = data.map((item: any) => ({
            ...item,
            status: item.status
          }));
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Load event registrations failed:', err);
          this.snackBar.open('Không thể tải danh sách đăng ký', 'Đóng', { duration: 3000 });
          this.isLoading = false;
        }
      });
  }

  update(reg: AdminRegistration, status: string): void {
    this.updatingId = reg.id;
    this.http.patch<any>(`${this.apiUrl}/${reg.id}`, { status })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.snackBar.open('Cập nhật thành công', 'Đóng', { duration: 2000 });
          this.fetch();
          this.updatingId = null;
        },
        error: (err) => {
          console.error('Update registration failed:', err);
          this.snackBar.open('Cập nhật thất bại', 'Đóng', { duration: 3000 });
          this.updatingId = null;
        }
      });
  }

  isUpdating(reg: AdminRegistration): boolean {
    return this.updatingId === reg.id;
  }

  canUpdate(status: string): boolean {
    // Chỉ cho update khi còn trạng thái registered
    return status === 'registered';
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

  view(reg: AdminRegistration): void {
    this.dialog.open(EventRegistrationDetailDialog, {
      width: '720px',
      data: reg
    });
  }
}

@Component({
  selector: 'app-event-registration-detail',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatChipsModule, MatIconModule, MatDialogModule],
  template: `
    <div class="dialog">
      <h2>Chi tiết đăng ký sự kiện</h2>
      <div class="grid">
        <div class="section">
          <h3>Sinh viên</h3>
          <p class="strong">{{ data.student?.user?.full_name || '—' }}</p>
          <p>{{ data.student?.student_code || '—' }} <span *ngIf="data.student?.user?.email">· {{ data.student?.user?.email }}</span></p>
        </div>
        <div class="section">
          <h3>Sự kiện</h3>
          <p class="strong">{{ data.event?.title || '—' }}</p>
          <p>{{ data.event?.event_date | date:'dd/MM/yyyy' }} <span *ngIf="data.event?.start_time">· {{ data.event?.start_time }}</span></p>
        </div>
        <div class="section">
          <h3>Trạng thái</h3>
          <mat-chip [ngClass]="chipClass(data.status)" selected>{{ statusLabel(data.status) }}</mat-chip>
          <p>Ngày đăng ký: {{ data.registration_date | date:'dd/MM/yyyy' }}</p>
          <p *ngIf="data.notes">Ghi chú: {{ data.notes }}</p>
        </div>
      </div>
      <div class="actions">
        <button mat-button mat-dialog-close>Đóng</button>
      </div>
    </div>
  `,
  styles: [`
    .dialog { padding: 16px; }
    h2 { margin: 0 0 12px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; }
    .section { margin-bottom: 12px; }
    .strong { font-weight: 700; }
    .actions { text-align: right; margin-top: 12px; }
  `]
})
export class EventRegistrationDetailDialog {
  constructor(@Inject(MAT_DIALOG_DATA) public data: AdminRegistration) {}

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
}

