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
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { environment } from '../../../../environments/environment';

interface AdminEvent {
  id: number;
  title: string;
  category: string;
  location: string;
  event_date: string;
  start_time: string;
  end_time?: string | null;
  status: string;
  is_registration_required: boolean;
  max_participants?: number | null;
  current_participants?: number | null;
  registration_deadline?: string | null;
}

@Component({
  selector: 'app-admin-event-management',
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
    MatSlideToggleModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h2>Quản lý sự kiện</h2>
          <p class="sub">Tạo, chỉnh sửa, xóa sự kiện và theo dõi đăng ký</p>
        </div>
        <div class="actions">
          <button mat-raised-button color="primary" (click)="startCreate()">
            <mat-icon>add</mat-icon>
            Tạo sự kiện
          </button>
          <button mat-button color="accent" (click)="loadEvents()">
            <mat-icon>refresh</mat-icon>
            Làm mới
          </button>
        </div>
      </div>

      <mat-card class="filters">
        <mat-form-field appearance="outline">
          <mat-label>Trạng thái</mat-label>
          <mat-select [(ngModel)]="filterStatus" (selectionChange)="loadEvents()">
            <mat-option value="">Tất cả</mat-option>
            <mat-option *ngFor="let s of statusOptions" [value]="s.value">{{ s.label }}</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Loại</mat-label>
          <mat-select [(ngModel)]="filterCategory" (selectionChange)="loadEvents()">
            <mat-option value="">Tất cả</mat-option>
            <mat-option *ngFor="let c of categories" [value]="c.value">{{ c.label }}</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline" class="search">
          <mat-label>Tìm kiếm (tiêu đề/đơn vị/địa điểm)</mat-label>
          <input matInput [(ngModel)]="search" (keyup.enter)="loadEvents()" />
        </mat-form-field>

        <button mat-stroked-button color="primary" (click)="loadEvents()">
          <mat-icon>search</mat-icon>
          Lọc
        </button>
      </mat-card>

      <mat-card class="form-card" *ngIf="editingFormVisible">
        <div class="form-header">
          <h3>{{ editingId ? 'Chỉnh sửa sự kiện' : 'Tạo sự kiện mới' }}</h3>
          <button mat-icon-button (click)="cancelEdit()">
            <mat-icon>close</mat-icon>
          </button>
        </div>

        <div class="form-grid">
          <mat-form-field appearance="outline">
            <mat-label>Tiêu đề</mat-label>
            <input matInput [(ngModel)]="form.title" required />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Loại</mat-label>
            <mat-select [(ngModel)]="form.category" required>
              <mat-option *ngFor="let c of categories" [value]="c.value">{{ c.label }}</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Trạng thái</mat-label>
            <mat-select [(ngModel)]="form.status">
              <mat-option *ngFor="let s of statusOptions" [value]="s.value">{{ s.label }}</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Ngày</mat-label>
            <input matInput type="date" [(ngModel)]="form.event_date" required />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Giờ bắt đầu</mat-label>
            <input matInput type="time" [(ngModel)]="form.start_time" required />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Giờ kết thúc</mat-label>
            <input matInput type="time" [(ngModel)]="form.end_time" />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Địa điểm</mat-label>
            <input matInput [(ngModel)]="form.location" required />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Đơn vị tổ chức</mat-label>
            <input matInput [(ngModel)]="form.organizer" />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Diễn giả</mat-label>
            <input matInput [(ngModel)]="form.speaker" />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Số lượng tối đa</mat-label>
            <input matInput type="number" [(ngModel)]="form.max_participants" />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Hạn đăng ký</mat-label>
            <input matInput type="datetime-local" [(ngModel)]="form.registration_deadline" />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Ảnh poster (URL)</mat-label>
            <input matInput [(ngModel)]="form.image_url" />
          </mat-form-field>
        </div>

        <mat-form-field appearance="outline" class="full">
          <mat-label>Mô tả</mat-label>
          <textarea matInput rows="3" [(ngModel)]="form.description"></textarea>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full">
          <mat-label>Lợi ích (JSON array hoặc text)</mat-label>
          <textarea matInput rows="2" [(ngModel)]="form.benefits"></textarea>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full">
          <mat-label>Yêu cầu</mat-label>
          <textarea matInput rows="2" [(ngModel)]="form.requirements"></textarea>
        </mat-form-field>

        <div class="toggles">
          <mat-slide-toggle [(ngModel)]="form.is_registration_required">Yêu cầu đăng ký</mat-slide-toggle>
        </div>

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
        <table mat-table [dataSource]="events" class="mat-elevation-z1" *ngIf="events.length">
          <ng-container matColumnDef="title">
            <th mat-header-cell *matHeaderCellDef>Tiêu đề</th>
            <td mat-cell *matCellDef="let e">
              <div class="title">{{ e.title }}</div>
              <div class="sub">{{ e.category }} · {{ e.location }}</div>
            </td>
          </ng-container>

          <ng-container matColumnDef="date">
            <th mat-header-cell *matHeaderCellDef>Thời gian</th>
            <td mat-cell *matCellDef="let e">
              {{ e.event_date | date:'dd/MM/yyyy' }} · {{ e.start_time }}
            </td>
          </ng-container>

          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef>Trạng thái</th>
            <td mat-cell *matCellDef="let e">{{ getStatusLabel(e.status) }}</td>
          </ng-container>

          <ng-container matColumnDef="slots">
            <th mat-header-cell *matHeaderCellDef>Chỗ</th>
            <td mat-cell *matCellDef="let e">
              <ng-container *ngIf="e.max_participants; else unlimited">
                {{ e.current_participants || 0 }} / {{ e.max_participants }}
              </ng-container>
              <ng-template #unlimited>Không giới hạn</ng-template>
            </td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Thao tác</th>
            <td mat-cell *matCellDef="let e">
              <button mat-icon-button color="primary" (click)="startEdit(e)">
                <mat-icon>edit</mat-icon>
              </button>
              <button mat-icon-button color="warn" (click)="deleteEvent(e)">
                <mat-icon>delete</mat-icon>
              </button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
        </table>

        <div *ngIf="!events.length" class="empty">
          <mat-icon>event_busy</mat-icon>
          <p>Chưa có sự kiện.</p>
        </div>
      </mat-card>
    </div>
  `,
  styles: [`
    .page { padding: 16px; display: flex; flex-direction: column; gap: 16px; }
    .page-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    .sub { color: #475569; margin: 4px 0 0; }
    .actions { display: flex; gap: 8px; }
    .filters { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; align-items: center; }
    .filters .search { grid-column: span 2; min-width: 240px; }
    .form-card { padding: 12px; display: flex; flex-direction: column; gap: 12px; }
    .form-header { display: flex; align-items: center; justify-content: space-between; }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; }
    .full { width: 100%; }
    .toggles { display: flex; gap: 16px; }
    .form-actions { display: flex; justify-content: flex-end; gap: 8px; }
    table { width: 100%; }
    .title { font-weight: 600; }
    .sub { color: #475569; font-size: 12px; }
    .empty, .loading { display: flex; align-items: center; gap: 8px; color: #475569; padding: 12px; }
  `]
})
export class AdminEventManagementComponent implements OnInit {
  events: AdminEvent[] = [];
  displayedColumns = ['title', 'date', 'status', 'slots', 'actions'];
  isLoading = false;
  isSaving = false;
  editingId: number | null = null;
  editingFormVisible = false;

  filterStatus = '';
  filterCategory = '';
  search = '';

  form: any = this.blankForm();

  statusOptions = [
    { value: 'upcoming', label: 'Sắp diễn ra' },
    { value: 'ongoing', label: 'Đang diễn ra' },
    { value: 'completed', label: 'Đã kết thúc' },
    { value: 'cancelled', label: 'Đã hủy' }
  ];

  categories = [
    { value: 'workshop', label: 'Workshop' },
    { value: 'seminar', label: 'Hội thảo' },
    { value: 'competition', label: 'Cuộc thi' },
    { value: 'career_fair', label: 'Ngày hội việc làm' },
    { value: 'cultural', label: 'Văn hóa' },
    { value: 'sports', label: 'Thể thao' },
    { value: 'volunteer', label: 'Tình nguyện' },
    { value: 'orientation', label: 'Định hướng' }
  ];

  private apiUrl = `${environment.apiUrl}/admin/events`;

  constructor(private http: HttpClient, private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.loadEvents();
  }

  blankForm() {
    return {
      title: '',
      category: 'seminar',
      status: 'upcoming',
      location: '',
      event_date: '',
      start_time: '',
      end_time: '',
      organizer: '',
      speaker: '',
      max_participants: null,
      registration_deadline: '',
      is_registration_required: true,
      image_url: '',
      description: '',
      benefits: '',
      requirements: ''
    };
  }

  loadEvents(): void {
    this.isLoading = true;
    let params = new HttpParams();
    if (this.filterStatus) params = params.set('status', this.filterStatus);
    if (this.filterCategory) params = params.set('category', this.filterCategory);
    if (this.search) params = params.set('search', this.search);

    const token = localStorage.getItem(environment.jwtTokenKey);
    const headers: any = token ? { Authorization: `Bearer ${token}` } : {};

    this.http.get<any>(this.apiUrl, { params, headers }).subscribe({
      next: (resp) => {
        if (resp?.success) {
          this.events = resp.data || [];
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Load events failed:', err);
        this.snackBar.open('Không thể tải danh sách sự kiện', 'Đóng', { duration: 3000 });
        this.isLoading = false;
      }
    });
  }

  startCreate(): void {
    this.editingId = null;
    this.form = this.blankForm();
    this.editingFormVisible = true;
  }

  startEdit(event: AdminEvent): void {
    this.editingId = event.id;
    this.form = {
      ...event,
      end_time: event.end_time || '',
      registration_deadline: event.registration_deadline || '',
      max_participants: event.max_participants ?? null
    };
    this.editingFormVisible = true;
  }

  cancelEdit(): void {
    this.editingFormVisible = false;
    this.editingId = null;
    this.form = this.blankForm();
  }

  save(): void {
    if (!this.form.title || !this.form.category || !this.form.location || !this.form.event_date || !this.form.start_time) {
      this.snackBar.open('Vui lòng nhập đủ tiêu đề, loại, địa điểm, ngày và giờ bắt đầu', 'Đóng', { duration: 3000 });
      return;
    }

    this.isSaving = true;
    const token = localStorage.getItem(environment.jwtTokenKey);
    const headers: any = token ? { Authorization: `Bearer ${token}` } : {};

    const payload = {
      ...this.form,
      max_participants: this.form.max_participants ? Number(this.form.max_participants) : null,
      registration_deadline: this.form.registration_deadline || null,
      end_time: this.form.end_time || null,
      benefits: this.form.benefits || null,
      requirements: this.form.requirements || null
    };

    const request$ = this.editingId
      ? this.http.put<any>(`${this.apiUrl}/${this.editingId}`, payload, { headers })
      : this.http.post<any>(this.apiUrl, payload, { headers });

    request$.subscribe({
      next: (resp) => {
        if (resp?.success) {
          this.snackBar.open(this.editingId ? 'Đã cập nhật sự kiện' : 'Đã tạo sự kiện', 'Đóng', { duration: 2500 });
          this.loadEvents();
          this.cancelEdit();
        }
        this.isSaving = false;
      },
      error: (err) => {
        console.error('Save event failed:', err);
        this.snackBar.open(err.error?.message || 'Lưu sự kiện thất bại', 'Đóng', { duration: 4000 });
        this.isSaving = false;
      }
    });
  }

  deleteEvent(event: AdminEvent): void {
    const confirmed = confirm(`Xóa sự kiện "${event.title}"?`);
    if (!confirmed) return;

    const token = localStorage.getItem(environment.jwtTokenKey);
    const headers: any = token ? { Authorization: `Bearer ${token}` } : {};

    this.http.delete<any>(`${this.apiUrl}/${event.id}`, { headers }).subscribe({
      next: (resp) => {
        if (resp?.success) {
          this.snackBar.open('Đã xóa sự kiện', 'Đóng', { duration: 2500 });
          this.loadEvents();
        }
      },
      error: (err) => {
        const msg = err.error?.error?.message || 'Xóa sự kiện thất bại';
        this.snackBar.open(msg, 'Đóng', { duration: 4000 });
      }
    });
  }

  getStatusLabel(status: string): string {
    const found = this.statusOptions.find(s => s.value === status);
    return found ? found.label : status;
  }
}

