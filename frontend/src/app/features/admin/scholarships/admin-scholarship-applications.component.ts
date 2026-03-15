import { Component, OnInit, OnDestroy, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpParams } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Subject, takeUntil } from 'rxjs';

interface AdminApplication {
  id: number;
  status: string;
  application_date: string;
  motivation_letter?: string;
  documents?: any;
  review_notes?: string;
  awarded_amount?: number;
  scholarship?: {
    name: string;
    amount: number;
    type: string;
    status: string;
  };
  student?: {
    student_code: string;
    major_id: number;
    user?: {
      full_name: string;
      email: string;
    };
  };
}

@Component({
  selector: 'app-admin-scholarship-applications',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatSelectModule,
    MatButtonModule,
    MatChipsModule,
    MatIconModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatDialogModule
  ],
  template: `
    <div class="page">
      <h2>Quản lý đơn học bổng</h2>
      <div class="filters">
        <mat-form-field appearance="outline">
          <mat-select [(ngModel)]="status" (selectionChange)="fetch()">
            <mat-option value="">Tất cả trạng thái</mat-option>
            <mat-option value="pending">Chờ duyệt</mat-option>
            <mat-option value="reviewing">Đang xét</mat-option>
            <mat-option value="approved">Đã duyệt</mat-option>
            <mat-option value="rejected">Từ chối</mat-option>
            <mat-option value="withdrawn">Đã rút</mat-option>
            <mat-option value="needs_more_info">Yêu cầu bổ sung</mat-option>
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

      <table mat-table [dataSource]="applications" *ngIf="!isLoading && applications.length">
        <ng-container matColumnDef="student">
          <th mat-header-cell *matHeaderCellDef>Sinh viên</th>
          <td mat-cell *matCellDef="let app">
            <div class="student">
              <div class="name">{{ app.student?.user?.full_name }}</div>
              <div class="sub">{{ app.student?.student_code }} · {{ app.student?.user?.email }}</div>
            </div>
          </td>
        </ng-container>

        <ng-container matColumnDef="scholarship">
          <th mat-header-cell *matHeaderCellDef>Học bổng</th>
          <td mat-cell *matCellDef="let app">
            <div class="name">{{ app.scholarship?.name }}</div>
            <div class="sub">{{ formatCurrency(app.scholarship?.amount) }} · {{ app.scholarship?.type }}</div>
          </td>
        </ng-container>

        <ng-container matColumnDef="status">
          <th mat-header-cell *matHeaderCellDef>Trạng thái</th>
          <td mat-cell *matCellDef="let app">
            <mat-chip [ngClass]="chipClass(app.status)" selected>
              {{ getStatusLabel(app.status) }}
            </mat-chip>
          </td>
        </ng-container>

        <ng-container matColumnDef="date">
          <th mat-header-cell *matHeaderCellDef>Ngày nộp</th>
          <td mat-cell *matCellDef="let app">{{ app.application_date | date:'dd/MM/yyyy' }}</td>
        </ng-container>

        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef>Thao tác</th>
          <td mat-cell *matCellDef="let app">
            <button mat-button (click)="view(app)">Xem đơn</button>
            <button
              mat-button
              color="primary"
              (click)="update(app, 'approved')"
              [disabled]="isUpdating(app) || !canUpdate(app.status)"
            >Duyệt</button>
            <button
              mat-button
              color="warn"
              (click)="update(app, 'rejected')"
              [disabled]="isUpdating(app) || !canUpdate(app.status)"
            >Từ chối</button>
            <button
              mat-stroked-button
              color="accent"
              (click)="update(app, 'needs_more_info')"
              [disabled]="isUpdating(app) || !canUpdate(app.status)"
            >Yêu cầu bổ sung</button>
            <mat-spinner *ngIf="isUpdating(app)" diameter="20"></mat-spinner>
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
      </table>

      <div *ngIf="!isLoading && !applications.length" class="empty">
        <mat-icon>assignment</mat-icon>
        <p>Chưa có đơn học bổng.</p>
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
    .chip-pending { background: #eef2ff; color: #4338ca; }
    .chip-reviewing { background: #e0f2fe; color: #0369a1; }
    .chip-approved { background: #ecfdf3; color: #15803d; }
    .chip-rejected { background: #fef2f2; color: #b91c1c; }
    .chip-withdrawn { background: #f8fafc; color: #475569; }
    .chip-need-more { background: #fff7ed; color: #c2410c; }
  `]
})
export class AdminScholarshipApplicationsComponent implements OnInit, OnDestroy {
  applications: AdminApplication[] = [];
  isLoading = false;
  status = '';
  search = '';
  updatingId: number | null = null;
  displayedColumns = ['student', 'scholarship', 'status', 'date', 'actions'];
  private destroy$ = new Subject<void>();
  private apiUrl = 'http://localhost:3000/api/admin/scholarships/applications';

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
          this.applications = data.map((item: AdminApplication) => ({
            ...item,
            status: item.status,
            motivation_letter: (item as any).motivation_letter,
            documents: (item as any).documents
          }));
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Load admin scholarship applications failed:', err);
          this.snackBar.open('Không thể tải danh sách đơn', 'Đóng', { duration: 3000 });
          this.isLoading = false;
        }
      });
  }

  update(app: AdminApplication, status: string): void {
    this.updatingId = app.id;
    this.http.patch<any>(`${this.apiUrl}/${app.id}`, { status })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.snackBar.open('Cập nhật thành công', 'Đóng', { duration: 2000 });
          this.fetch();
          this.updatingId = null;
        },
        error: (err) => {
          console.error('Update application failed:', err);
          this.snackBar.open('Cập nhật thất bại', 'Đóng', { duration: 3000 });
          this.updatingId = null;
        }
      });
  }

  getStatusColor(status: string): 'primary' | 'accent' | 'warn' | '' {
    if (status === 'approved') return 'primary';
    if (status === 'reviewing' || status === 'pending') return 'accent';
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
    return map[status] || status || '';
  }

  chipClass(status: string): string {
    const map: Record<string, string> = {
      pending: 'chip-pending',
      reviewing: 'chip-reviewing',
      approved: 'chip-approved',
      rejected: 'chip-rejected',
      withdrawn: 'chip-withdrawn',
      needs_more_info: 'chip-need-more'
    };
    return map[status] || 'chip-pending';
  }

  formatCurrency(amount?: number): string {
    if (!amount) return '-';
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  }

  isUpdating(app: AdminApplication): boolean {
    return this.updatingId === app.id;
  }

  canUpdate(status: string): boolean {
    // Chỉ cho update khi còn ở trạng thái đang xét / chờ duyệt.
    // Nếu đã yêu cầu bổ sung, chờ sinh viên gửi lại (status sẽ quay về pending).
    return status === 'pending' || status === 'reviewing';
  }

  view(app: AdminApplication): void {
    this.dialog.open(ApplicationDetailDialogComponent, {
      width: '720px',
      data: app
    });
  }
}

@Component({
  selector: 'app-application-detail-dialog',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatChipsModule, MatIconModule, MatDialogModule],
  template: `
    <div class="dialog">
      <h2>Chi tiết đơn học bổng</h2>

      <div class="grid">
        <div class="section">
          <h3>Sinh viên</h3>
          <p class="strong">{{ data.student?.user?.full_name || '—' }}</p>
          <p>{{ data.student?.student_code || '—' }} <span *ngIf="data.student?.user?.email">· {{ data.student?.user?.email }}</span></p>
        </div>

        <div class="section">
          <h3>Học bổng</h3>
          <p class="strong">{{ data.scholarship?.name || '—' }}</p>
          <p>{{ formatCurrency(data.scholarship?.amount) }} <span *ngIf="data.scholarship?.type">· {{ data.scholarship?.type }}</span></p>
        </div>

        <div class="section">
          <h3>Trạng thái</h3>
          <mat-chip [ngClass]="chipClass(data.status)" selected>{{ statusLabel(data.status) }}</mat-chip>
          <p>Ngày nộp: {{ data.application_date | date:'dd/MM/yyyy' }}</p>
          <p *ngIf="data.review_notes">Ghi chú: {{ data.review_notes }}</p>
        </div>
      </div>

      <div class="section">
        <h3>Thư động lực</h3>
        <pre class="motivation">{{ data.motivation_letter || '—' }}</pre>
      </div>

      <div class="section">
        <h3>Hồ sơ đính kèm</h3>
        <div *ngIf="documents().length; else noDocs" class="docs">
          <div class="doc-item" *ngFor="let doc of documents()">
            <mat-icon>attach_file</mat-icon>
            <span>{{ doc.name }}</span>
            <a *ngIf="doc.dataUrl" [href]="doc.dataUrl" [download]="doc.name">Tải</a>
          </div>
        </div>
        <ng-template #noDocs><p>Không có hồ sơ đính kèm</p></ng-template>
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
    .motivation { background: #f7f7f7; padding: 12px; border-radius: 8px; white-space: pre-wrap; margin: 0; }
    .docs { display: flex; flex-direction: column; gap: 8px; }
    .doc-item { display: flex; align-items: center; gap: 8px; }
    .doc-item mat-icon { color: var(--primary-color); }
    .doc-item a { font-weight: 600; }
    .actions { text-align: right; margin-top: 12px; }
  `]
})
export class ApplicationDetailDialogComponent {
  constructor(@Inject(MAT_DIALOG_DATA) public data: any) {}

  documents(): { name: string; dataUrl?: string }[] {
    const raw = this.data?.documents;
    if (!raw) return [];
    try {
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (Array.isArray(parsed)) {
        return parsed.map((d: any) => {
          const name = d?.name || d?.label || 'file';
          const content = d?.content;
          const type = d?.type || 'application/octet-stream';
          const dataUrl = content ? `data:${type};base64,${content}` : undefined;
          return { name, dataUrl };
        });
      }
      return [];
    } catch {
      return [];
    }
  }

  statusLabel(status: string): string {
    const map: any = {
      pending: 'Chờ duyệt',
      reviewing: 'Đang xét',
      approved: 'Đã duyệt',
      rejected: 'Từ chối',
      withdrawn: 'Đã rút',
      needs_more_info: 'Yêu cầu bổ sung'
    };
    return map[status] || status;
  }

  statusColor(status: string): 'primary' | 'accent' | 'warn' | '' {
    if (status === 'approved') return 'primary';
    if (status === 'reviewing' || status === 'pending') return 'accent';
    if (['rejected', 'withdrawn', 'needs_more_info'].includes(status)) return 'warn';
    return '';
  }


  chipClass(status: string): string {
    const map: Record<string, string> = {
      pending: 'chip-pending',
      reviewing: 'chip-reviewing',
      approved: 'chip-approved',
      rejected: 'chip-rejected',
      withdrawn: 'chip-withdrawn',
      needs_more_info: 'chip-need-more'
    };
    return map[status] || 'chip-pending';
  }

  formatCurrency(amount?: number): string {
    if (!amount) return '-';
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  }
}












