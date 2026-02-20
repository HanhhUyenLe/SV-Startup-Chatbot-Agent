import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpParams } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RouterModule } from '@angular/router';
import { environment } from '../../../../environments/environment';

interface AdminScholarship {
  id: number;
  name: string;
  type: string;
  amount: number;
  provider?: string;
  status: string;
  academic_year: number;
  semester?: string | null;
  end_date: string;
  max_recipients?: number | null;
  current_recipients?: number | null;
}

@Component({
  selector: 'app-admin-scholarship-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    RouterModule
  ],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h2>Quản lý học bổng</h2>
          <p class="sub">Tạo, chỉnh sửa, xóa học bổng. Xem đơn: <a routerLink="/admin/scholarships/applications">/scholarships/applications</a></p>
        </div>
        <div class="actions">
          <button mat-raised-button color="primary" (click)="startCreate()">
            <mat-icon>add</mat-icon>
            Tạo học bổng
          </button>
          <button mat-button color="accent" (click)="loadScholarships()">
            <mat-icon>refresh</mat-icon>
            Làm mới
          </button>
        </div>
      </div>

      <mat-card class="filters">
        <mat-form-field appearance="outline">
          <mat-label>Trạng thái</mat-label>
          <mat-select [(ngModel)]="filterStatus" (selectionChange)="loadScholarships()">
            <mat-option value="">Tất cả</mat-option>
            <mat-option *ngFor="let s of statusOptions" [value]="s.value">{{ s.label }}</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Loại</mat-label>
          <mat-select [(ngModel)]="filterType" (selectionChange)="loadScholarships()">
            <mat-option value="">Tất cả</mat-option>
            <mat-option *ngFor="let t of types" [value]="t.value">{{ t.label }}</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Năm học</mat-label>
          <input matInput type="number" [(ngModel)]="filterYear" (keyup.enter)="loadScholarships()" />
        </mat-form-field>

        <mat-form-field appearance="outline" class="search">
          <mat-label>Tìm kiếm (tên/Nhà tài trợ)</mat-label>
          <input matInput [(ngModel)]="search" (keyup.enter)="loadScholarships()" />
        </mat-form-field>

        <button mat-stroked-button color="primary" (click)="loadScholarships()">
          <mat-icon>search</mat-icon>
          Lọc
        </button>
      </mat-card>

      <mat-card class="form-card" *ngIf="editingFormVisible">
        <div class="form-header">
          <h3>{{ editingId ? 'Chỉnh sửa học bổng' : 'Tạo học bổng mới' }}</h3>
          <button mat-icon-button (click)="cancelEdit()">
            <mat-icon>close</mat-icon>
          </button>
        </div>

        <div class="form-grid">
          <mat-form-field appearance="outline">
            <mat-label>Tên học bổng</mat-label>
            <input matInput [(ngModel)]="form.name" required />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Loại</mat-label>
            <mat-select [(ngModel)]="form.type" required>
              <mat-option *ngFor="let t of types" [value]="t.value">{{ t.label }}</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Trạng thái</mat-label>
            <mat-select [(ngModel)]="form.status">
              <mat-option *ngFor="let s of statusOptions" [value]="s.value">{{ s.label }}</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Giá trị (VND)</mat-label>
            <input matInput type="number" [(ngModel)]="form.amount" required />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Nhà tài trợ</mat-label>
            <input matInput [(ngModel)]="form.provider" />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Năm học</mat-label>
            <input matInput type="number" [(ngModel)]="form.academic_year" required />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Học kỳ</mat-label>
            <input matInput [(ngModel)]="form.semester" />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Số lượng tối đa</mat-label>
            <input matInput type="number" [(ngModel)]="form.max_recipients" />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Deadline</mat-label>
            <input matInput type="datetime-local" [(ngModel)]="form.end_date" required />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Ngày mở</mat-label>
            <input matInput type="datetime-local" [(ngModel)]="form.start_date" required />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Ngày công bố</mat-label>
            <input matInput type="datetime-local" [(ngModel)]="form.announcement_date" />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Yêu cầu GPA tối thiểu</mat-label>
            <input matInput type="number" step="0.01" [(ngModel)]="form.min_gpa" />
          </mat-form-field>
        </div>

        <mat-form-field appearance="outline" class="full">
          <mat-label>Mô tả</mat-label>
          <textarea matInput rows="3" [(ngModel)]="form.description"></textarea>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full">
          <mat-label>Điều kiện</mat-label>
          <textarea matInput rows="2" [(ngModel)]="form.eligibility"></textarea>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full">
          <mat-label>Hồ sơ yêu cầu (JSON array hoặc text)</mat-label>
          <textarea matInput rows="2" [(ngModel)]="form.required_documents"></textarea>
        </mat-form-field>

        <div class="form-actions">
          <button mat-stroked-button (click)="cancelEdit()">Hủy</button>
          <button mat-raised-button color="primary" (click)="save()" [disabled]="isSaving">
            <mat-icon>save</mat-icon>
            {{ isSaving ? 'Đang lưu...' : (editingId ? 'Cập nhật' : 'Tạo mới') }}
          </button>
        </div>
      </mat-card>

      <div *ngIf="isLoading" class="loading">
        <mat-spinner diameter="36"></mat-spinner>
      </div>

      <mat-card *ngIf="!isLoading">
        <table mat-table [dataSource]="scholarships" class="mat-elevation-z1" *ngIf="scholarships.length">
          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef>Học bổng</th>
            <td mat-cell *matCellDef="let s">
              <div class="title">{{ s.name }}</div>
              <div class="sub">{{ s.provider || '—' }}</div>
            </td>
          </ng-container>

          <ng-container matColumnDef="amount">
            <th mat-header-cell *matHeaderCellDef>Giá trị</th>
            <td mat-cell *matCellDef="let s">{{ formatCurrency(s.amount) }}</td>
          </ng-container>

          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef>Trạng thái</th>
            <td mat-cell *matCellDef="let s">{{ getStatusLabel(s.status) }}</td>
          </ng-container>

          <ng-container matColumnDef="slots">
            <th mat-header-cell *matHeaderCellDef>Suất</th>
            <td mat-cell *matCellDef="let s">
              <ng-container *ngIf="s.max_recipients; else unlimited">
                {{ s.current_recipients || 0 }} / {{ s.max_recipients }}
              </ng-container>
              <ng-template #unlimited>Không giới hạn</ng-template>
            </td>
          </ng-container>

          <ng-container matColumnDef="deadline">
            <th mat-header-cell *matHeaderCellDef>Deadline</th>
            <td mat-cell *matCellDef="let s">{{ s.end_date | date:'dd/MM/yyyy HH:mm' }}</td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Thao tác</th>
            <td mat-cell *matCellDef="let s">
              <button mat-icon-button color="primary" (click)="startEdit(s)">
                <mat-icon>edit</mat-icon>
              </button>
              <button mat-icon-button color="warn" (click)="deleteScholarship(s)">
                <mat-icon>delete</mat-icon>
              </button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
        </table>

        <div *ngIf="!scholarships.length" class="empty">
          <mat-icon>school</mat-icon>
          <p>Chưa có học bổng.</p>
        </div>
      </mat-card>
    </div>
  `,
  styles: [`
    .page { padding: 16px; display: flex; flex-direction: column; gap: 16px; }
    .page-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    .actions { display: flex; gap: 8px; }
    .sub { color: #475569; margin: 4px 0 0; }
    .filters { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; align-items: center; }
    .filters .search { grid-column: span 2; min-width: 240px; }
    .form-card { padding: 12px; display: flex; flex-direction: column; gap: 12px; }
    .form-header { display: flex; align-items: center; justify-content: space-between; }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; }
    .full { width: 100%; }
    .form-actions { display: flex; justify-content: flex-end; gap: 8px; }
    table { width: 100%; }
    .title { font-weight: 600; }
    .sub { color: #475569; font-size: 12px; }
    .empty, .loading { display: flex; align-items: center; gap: 8px; color: #475569; padding: 12px; }
  `]
})
export class AdminScholarshipManagementComponent implements OnInit {
  scholarships: AdminScholarship[] = [];
  displayedColumns = ['name', 'amount', 'status', 'slots', 'deadline', 'actions'];
  isLoading = false;
  isSaving = false;
  editingId: number | null = null;
  editingFormVisible = false;

  filterStatus = '';
  filterType = '';
  filterYear: number | null = null;
  search = '';

  form: any = this.blankForm();

  statusOptions = [
    { value: 'upcoming', label: 'Sắp mở' },
    { value: 'open', label: 'Đang mở' },
    { value: 'closed', label: 'Đã đóng' },
    { value: 'announced', label: 'Đã công bố' }
  ];

  types = [
    { value: 'merit', label: 'Khuyến khích học tập' },
    { value: 'need_based', label: 'Chính sách/Hoàn cảnh' },
    { value: 'full', label: 'Toàn phần' },
    { value: 'partial', label: 'Một phần' },
    { value: 'research', label: 'Nghiên cứu' },
    { value: 'sports', label: 'Thể thao' },
    { value: 'talent', label: 'Tài năng' }
  ];

  private apiUrl = `${environment.apiUrl}/admin/scholarships`;

  constructor(private http: HttpClient, private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.loadScholarships();
  }

  blankForm() {
    return {
      name: '',
      type: 'merit',
      amount: 0,
      provider: '',
      status: 'upcoming',
      academic_year: new Date().getFullYear(),
      semester: '',
      end_date: '',
      start_date: '',
      announcement_date: '',
      max_recipients: null,
      min_gpa: null,
      description: '',
      eligibility: '',
      required_documents: ''
    };
  }

  loadScholarships(): void {
    this.isLoading = true;
    let params = new HttpParams();
    if (this.filterStatus) params = params.set('status', this.filterStatus);
    if (this.filterType) params = params.set('type', this.filterType);
    if (this.filterYear) params = params.set('year', this.filterYear);
    if (this.search) params = params.set('search', this.search);

    const token = localStorage.getItem(environment.jwtTokenKey);
    const headers: any = token ? { Authorization: `Bearer ${token}` } : {};

    this.http.get<any>(this.apiUrl, { params, headers }).subscribe({
      next: (resp) => {
        if (resp?.success) {
          this.scholarships = resp.data || [];
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Load scholarships failed:', err);
        this.snackBar.open('Không thể tải danh sách học bổng', 'Đóng', { duration: 3000 });
        this.isLoading = false;
      }
    });
  }

  startCreate(): void {
    this.editingId = null;
    this.form = this.blankForm();
    this.editingFormVisible = true;
  }

  startEdit(s: AdminScholarship): void {
    this.editingId = s.id;
    this.form = {
      ...s,
      end_date: s.end_date,
      start_date: (s as any).start_date || '',
      announcement_date: (s as any).announcement_date || '',
      max_recipients: s.max_recipients ?? null
    };
    this.editingFormVisible = true;
  }

  cancelEdit(): void {
    this.editingFormVisible = false;
    this.editingId = null;
    this.form = this.blankForm();
  }

  save(): void {
    if (!this.form.name || !this.form.type || !this.form.amount || !this.form.academic_year || !this.form.start_date || !this.form.end_date) {
      this.snackBar.open('Vui lòng nhập đủ tên, loại, giá trị, năm học, ngày mở và deadline', 'Đóng', { duration: 3000 });
      return;
    }

    this.isSaving = true;
    const token = localStorage.getItem(environment.jwtTokenKey);
    const headers: any = token ? { Authorization: `Bearer ${token}` } : {};

    const payload = {
      ...this.form,
      amount: Number(this.form.amount),
      academic_year: Number(this.form.academic_year),
      max_recipients: this.form.max_recipients ? Number(this.form.max_recipients) : null,
      min_gpa: this.form.min_gpa ? Number(this.form.min_gpa) : null,
      announcement_date: this.form.announcement_date || null,
      semester: this.form.semester || null,
      provider: this.form.provider || null,
      description: this.form.description || null,
      eligibility: this.form.eligibility || null,
      required_documents: this.form.required_documents || null
    };

    const request$ = this.editingId
      ? this.http.put<any>(`${this.apiUrl}/${this.editingId}`, payload, { headers })
      : this.http.post<any>(this.apiUrl, payload, { headers });

    request$.subscribe({
      next: (resp) => {
        if (resp?.success) {
          this.snackBar.open(this.editingId ? 'Đã cập nhật học bổng' : 'Đã tạo học bổng', 'Đóng', { duration: 2500 });
          this.loadScholarships();
          this.cancelEdit();
        }
        this.isSaving = false;
      },
      error: (err) => {
        console.error('Save scholarship failed:', err);
        this.snackBar.open(err.error?.message || 'Lưu học bổng thất bại', 'Đóng', { duration: 4000 });
        this.isSaving = false;
      }
    });
  }

  deleteScholarship(s: AdminScholarship): void {
    const confirmed = confirm(`Xóa học bổng "${s.name}"?`);
    if (!confirmed) return;

    const token = localStorage.getItem(environment.jwtTokenKey);
    const headers: any = token ? { Authorization: `Bearer ${token}` } : {};

    this.http.delete<any>(`${this.apiUrl}/${s.id}`, { headers }).subscribe({
      next: (resp) => {
        if (resp?.success) {
          this.snackBar.open('Đã xóa học bổng', 'Đóng', { duration: 2500 });
          this.loadScholarships();
        }
      },
      error: (err) => {
        const msg = err.error?.error?.message || 'Xóa học bổng thất bại';
        this.snackBar.open(msg, 'Đóng', { duration: 4000 });
      }
    });
  }

  formatCurrency(amount: number): string {
    if (!amount && amount !== 0) return '-';
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  }

  getStatusLabel(status: string): string {
    const found = this.statusOptions.find(s => s.value === status);
    return found ? found.label : status;
  }
}

