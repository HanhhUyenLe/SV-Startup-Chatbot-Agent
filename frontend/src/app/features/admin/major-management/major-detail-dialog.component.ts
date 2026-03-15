import { Component, Inject, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatListModule } from '@angular/material/list';
import { MatCardModule } from '@angular/material/card';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

interface Major {
  id: number;
  faculty_id?: number;
  major_name: string;
  code: string;
  description?: string;
  duration: number;
  degree_type: 'bachelor' | 'master' | 'doctor';
  status: 'active' | 'inactive';
  student_count?: number;
  created_at: Date;
  updated_at: Date;
}

interface Faculty {
  id: number;
  name: string;
  code: string;
}

interface Student {
  id: number;
  student_code: string;
  full_name: string;
  email: string;
  enrollment_year: number;
  status: string;
  gpa?: number;
}

interface Course {
  id: number;
  code: string;
  name: string;
  credits: number;
  is_required: boolean;
  semester: number;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

@Component({
  selector: 'app-major-detail-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
    MatChipsModule,
    MatDividerModule,
    MatProgressSpinnerModule,
    MatListModule,
    MatCardModule
  ],
  template: `
    <div class="major-detail-dialog">
      <div class="dialog-header">
        <div class="header-title">
          <mat-icon>school</mat-icon>
          <div>
            <h2>{{ major.major_name }}</h2>
            <p class="major-code">Mã ngành: {{ major.code }}</p>
          </div>
        </div>
        <button mat-icon-button (click)="close()">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <mat-dialog-content>
        <mat-tab-group>
          <!-- Tab 1: Thông tin cơ bản -->
          <mat-tab label="Thông tin cơ bản">
            <div class="tab-content">
              <div class="info-grid">
                <div class="info-item">
                  <mat-icon class="info-icon">fingerprint</mat-icon>
                  <div class="info-content">
                    <span class="label">Mã ngành</span>
                    <strong>{{ major.code }}</strong>
                  </div>
                </div>

                <div class="info-item">
                  <mat-icon class="info-icon">school</mat-icon>
                  <div class="info-content">
                    <span class="label">Tên ngành</span>
                    <strong>{{ major.major_name }}</strong>
                  </div>
                </div>

                <div class="info-item">
                  <mat-icon class="info-icon">workspace_premium</mat-icon>
                  <div class="info-content">
                    <span class="label">Loại bằng</span>
                    <mat-chip [class]="'degree-chip-' + major.degree_type">
                      {{ getDegreeTypeLabel(major.degree_type) }}
                    </mat-chip>
                  </div>
                </div>

                <div class="info-item">
                  <mat-icon class="info-icon">timer</mat-icon>
                  <div class="info-content">
                    <span class="label">Thời lượng đào tạo</span>
                    <strong>{{ major.duration }} năm</strong>
                  </div>
                </div>

                <div class="info-item">
                  <mat-icon class="info-icon">people</mat-icon>
                  <div class="info-content">
                    <span class="label">Số lượng sinh viên</span>
                    <strong>{{ major.student_count || 0 }} sinh viên</strong>
                  </div>
                </div>

                <div class="info-item">
                  <mat-icon class="info-icon">verified</mat-icon>
                  <div class="info-content">
                    <span class="label">Trạng thái</span>
                    <mat-chip [class]="major.status === 'active' ? 'status-active-chip' : 'status-inactive-chip'">
                      <mat-icon>{{ major.status === 'active' ? 'check_circle' : 'cancel' }}</mat-icon>
                      {{ major.status === 'active' ? 'Đang hoạt động' : 'Ngừng hoạt động' }}
                    </mat-chip>
                  </div>
                </div>

                <div class="info-item" *ngIf="faculty">
                  <mat-icon class="info-icon">apartment</mat-icon>
                  <div class="info-content">
                    <span class="label">Khoa</span>
                    <strong>{{ faculty.name }} ({{ faculty.code }})</strong>
                  </div>
                </div>

                <div class="info-item">
                  <mat-icon class="info-icon">calendar_today</mat-icon>
                  <div class="info-content">
                    <span class="label">Ngày tạo</span>
                    <strong>{{ major.created_at | date:'dd/MM/yyyy HH:mm' }}</strong>
                  </div>
                </div>

                <div class="info-item full-width" *ngIf="major.description">
                  <mat-icon class="info-icon">description</mat-icon>
                  <div class="info-content">
                    <span class="label">Mô tả</span>
                    <p class="description">{{ major.description }}</p>
                  </div>
                </div>
              </div>
            </div>
          </mat-tab>

          <!-- Tab 2: Danh sách sinh viên -->
          <mat-tab label="Sinh viên ({{ students.length }})">
            <div class="tab-content">
              <ng-container *ngIf="loadingStudents; else studentsList">
                <div class="loading-state">
                  <mat-spinner diameter="40"></mat-spinner>
                  <p>Đang tải danh sách sinh viên...</p>
                </div>
              </ng-container>

              <ng-template #studentsList>
                <div class="students-container" *ngIf="students.length > 0; else noStudents">
                  <mat-list>
                    <mat-list-item *ngFor="let student of students">
                      <mat-icon matListItemIcon>person</mat-icon>
                      <div matListItemTitle>{{ student.full_name }}</div>
                      <div matListItemLine>
                        <span class="student-code">{{ student.student_code }}</span>
                        <span class="separator">•</span>
                        <span class="email">{{ student.email }}</span>
                        <span class="separator" *ngIf="student.gpa">•</span>
                        <span class="gpa" *ngIf="student.gpa">GPA: {{ student.gpa | number:'1.2-2' }}</span>
                      </div>
                      <mat-chip matListItemMeta [class]="'status-' + student.status">
                        {{ getStudentStatusLabel(student.status) }}
                      </mat-chip>
                    </mat-list-item>
                  </mat-list>
                </div>

                <ng-template #noStudents>
                  <div class="empty-state">
                    <mat-icon>person_off</mat-icon>
                    <p>Chưa có sinh viên nào đăng ký ngành này</p>
                  </div>
                </ng-template>
              </ng-template>
            </div>
          </mat-tab>

          <!-- Tab 3: Chương trình đào tạo -->
          <mat-tab label="Chương trình đào tạo ({{ courses.length }})">
            <div class="tab-content">
              <ng-container *ngIf="loadingCourses; else coursesList">
                <div class="loading-state">
                  <mat-spinner diameter="40"></mat-spinner>
                  <p>Đang tải chương trình đào tạo...</p>
                </div>
              </ng-container>

              <ng-template #coursesList>
                <div class="courses-container" *ngIf="courses.length > 0; else noCourses">
                  <div class="courses-summary">
                    <div class="summary-item">
                      <mat-icon>menu_book</mat-icon>
                      <div>
                        <strong>{{ courses.length }}</strong>
                        <span>Môn học</span>
                      </div>
                    </div>
                    <div class="summary-item">
                      <mat-icon>stars</mat-icon>
                      <div>
                        <strong>{{ getTotalCredits() }}</strong>
                        <span>Tổng tín chỉ</span>
                      </div>
                    </div>
                    <div class="summary-item">
                      <mat-icon>check_circle</mat-icon>
                      <div>
                        <strong>{{ getRequiredCoursesCount() }}</strong>
                        <span>Môn bắt buộc</span>
                      </div>
                    </div>
                  </div>

                  <mat-divider></mat-divider>

                  <mat-list>
                    <mat-list-item *ngFor="let course of courses">
                      <mat-icon matListItemIcon [class.required]="course.is_required">
                        {{ course.is_required ? 'star' : 'star_border' }}
                      </mat-icon>
                      <div matListItemTitle>
                        {{ course.name }}
                        <mat-chip *ngIf="course.is_required" class="required-chip">Bắt buộc</mat-chip>
                      </div>
                      <div matListItemLine>
                        <span class="course-code">{{ course.code }}</span>
                        <span class="separator">•</span>
                        <span>Học kỳ {{ course.semester }}</span>
                      </div>
                      <mat-chip matListItemMeta class="credits-chip">
                        {{ course.credits }} tín chỉ
                      </mat-chip>
                    </mat-list-item>
                  </mat-list>
                </div>

                <ng-template #noCourses>
                  <div class="empty-state">
                    <mat-icon>library_books</mat-icon>
                    <p>Chưa có chương trình đào tạo</p>
                  </div>
                </ng-template>
              </ng-template>
            </div>
          </mat-tab>
        </mat-tab-group>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button (click)="close()">Đóng</button>
        <button mat-raised-button color="primary" (click)="editMajor()">
          <mat-icon>edit</mat-icon>
          Chỉnh sửa
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .major-detail-dialog {
      width: 100%;
      max-width: 900px;

      .dialog-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        padding: 24px 24px 16px;
        border-bottom: 1px solid rgba(0, 0, 0, 0.12);

        .header-title {
          display: flex;
          gap: 16px;
          align-items: flex-start;

          mat-icon {
            font-size: 32px;
            width: 32px;
            height: 32px;
            color: #1976d2;
          }

          h2 {
            margin: 0 0 4px;
            font-size: 24px;
            font-weight: 600;
            color: #212121;
          }

          .major-code {
            margin: 0;
            color: #757575;
            font-size: 14px;
          }
        }
      }
    }

    mat-dialog-content {
      padding: 0;
      margin: 0;
      max-height: 70vh;
      overflow: hidden;

      ::ng-deep .mat-mdc-tab-body-content {
        overflow-y: auto;
        max-height: calc(70vh - 48px);
      }
    }

    .tab-content {
      padding: 24px;
    }

    .info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 20px;

      .info-item {
        display: flex;
        gap: 12px;
        padding: 16px;
        background: #f5f5f5;
        border-radius: 8px;
        align-items: flex-start;

        &.full-width {
          grid-column: 1 / -1;
        }

        .info-icon {
          color: #1976d2;
          font-size: 24px;
          width: 24px;
          height: 24px;
          flex-shrink: 0;
        }

        .info-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 4px;

          .label {
            font-size: 12px;
            color: #757575;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }

          strong {
            font-size: 16px;
            color: #212121;
          }

          .description {
            margin: 8px 0 0;
            line-height: 1.6;
            color: #424242;
          }
        }
      }
    }

    .degree-chip-bachelor {
      background-color: #e3f2fd !important;
      color: #1976d2 !important;
    }

    .degree-chip-master {
      background-color: #f3e5f5 !important;
      color: #7b1fa2 !important;
    }

    .degree-chip-doctor {
      background-color: #fff3e0 !important;
      color: #f57c00 !important;
    }

    .status-active-chip {
      background-color: #e8f5e9 !important;
      color: #2e7d32 !important;

      mat-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
      }
    }

    .status-inactive-chip {
      background-color: #ffebee !important;
      color: #c62828 !important;

      mat-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
      }
    }

    .loading-state,
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px 20px;
      text-align: center;

      mat-icon {
        font-size: 64px;
        width: 64px;
        height: 64px;
        color: #bdbdbd;
        margin-bottom: 16px;
      }

      p {
        color: #757575;
        margin: 0;
      }
    }

    .students-container,
    .courses-container {
      mat-list {
        padding: 0;

        mat-list-item {
          border-bottom: 1px solid rgba(0, 0, 0, 0.06);

          &:last-child {
            border-bottom: none;
          }

          .student-code,
          .course-code {
            font-family: 'Courier New', monospace;
            font-weight: 600;
            color: #1976d2;
          }

          .separator {
            color: #bdbdbd;
            margin: 0 8px;
          }

          .email {
            color: #616161;
          }

          .gpa {
            color: #2e7d32;
            font-weight: 600;
          }

          mat-icon.required {
            color: #f57c00;
          }
        }
      }

      .status-active,
      .status-studying {
        background-color: #e8f5e9;
        color: #2e7d32;
      }

      .status-inactive,
      .status-suspended {
        background-color: #ffebee;
        color: #c62828;
      }

      .status-graduated {
        background-color: #e3f2fd;
        color: #1976d2;
      }
    }

    .courses-summary {
      display: flex;
      gap: 24px;
      margin-bottom: 24px;

      .summary-item {
        flex: 1;
        display: flex;
        gap: 12px;
        align-items: center;
        padding: 16px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border-radius: 12px;
        color: white;

        &:nth-child(2) {
          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
        }

        &:nth-child(3) {
          background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
        }

        mat-icon {
          font-size: 32px;
          width: 32px;
          height: 32px;
        }

        div {
          display: flex;
          flex-direction: column;

          strong {
            font-size: 24px;
            font-weight: 700;
          }

          span {
            font-size: 12px;
            opacity: 0.9;
          }
        }
      }
    }

    .required-chip {
      margin-left: 8px;
      background-color: #fff3e0 !important;
      color: #f57c00 !important;
      font-size: 11px;
      height: 20px;
      line-height: 20px;
    }

    .credits-chip {
      background-color: #e3f2fd !important;
      color: #1976d2 !important;
      font-weight: 600;
    }

    mat-dialog-actions {
      padding: 16px 24px;
      border-top: 1px solid rgba(0, 0, 0, 0.12);
    }
  `]
})
export class MajorDetailDialogComponent implements OnInit {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  major: Major;
  faculty: Faculty | null = null;
  students: Student[] = [];
  courses: Course[] = [];
  loadingStudents = false;
  loadingCourses = false;

  constructor(
    public dialogRef: MatDialogRef<MajorDetailDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { major: Major }
  ) {
    this.major = data.major;
  }

  ngOnInit(): void {
    this.loadFaculty();
    this.loadStudents();
    this.loadCourses();
  }

  private loadFaculty(): void {
    if (!this.major.faculty_id) return;

    const token = localStorage.getItem(environment.jwtTokenKey);
    const headers = { Authorization: `Bearer ${token}` };

    this.http.get<ApiResponse<Faculty>>(`${this.apiUrl}/faculties/${this.major.faculty_id}`, { headers })
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.faculty = response.data;
          }
        },
        error: (error) => {
          console.error('Load faculty error:', error);
        }
      });
  }

  private loadStudents(): void {
    this.loadingStudents = true;

    const token = localStorage.getItem(environment.jwtTokenKey);
    const headers = { Authorization: `Bearer ${token}` };
    const params = { major_id: this.major.id.toString(), limit: '100' };

    this.http.get<ApiResponse<Student[]>>(`${this.apiUrl}/students`, { params, headers })
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.students = response.data;
          }
          this.loadingStudents = false;
        },
        error: (error) => {
          console.error('Load students error:', error);
          this.loadingStudents = false;
        }
      });
  }

  private loadCourses(): void {
    this.loadingCourses = true;

    const token = localStorage.getItem(environment.jwtTokenKey);
    const headers = { Authorization: `Bearer ${token}` };
    const params = { major_id: this.major.id.toString() };

    this.http.get<ApiResponse<Course[]>>(`${this.apiUrl}/program-details`, { params, headers })
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.courses = response.data;
          }
          this.loadingCourses = false;
        },
        error: (error) => {
          console.error('Load courses error:', error);
          this.loadingCourses = false;
        }
      });
  }

  getDegreeTypeLabel(type: string): string {
    const types: { [key: string]: string } = {
      bachelor: 'Cử nhân',
      master: 'Thạc sĩ',
      doctor: 'Tiến sĩ'
    };
    return types[type] || type;
  }

  getStudentStatusLabel(status: string): string {
    const statuses: { [key: string]: string } = {
      active: 'Đang học',
      studying: 'Đang học',
      suspended: 'Tạm ngưng',
      graduated: 'Đã tốt nghiệp',
      inactive: 'Ngừng học'
    };
    return statuses[status] || status;
  }

  getTotalCredits(): number {
    return this.courses.reduce((sum, course) => sum + course.credits, 0);
  }

  getRequiredCoursesCount(): number {
    return this.courses.filter(course => course.is_required).length;
  }

  editMajor(): void {
    this.dialogRef.close({ action: 'edit', major: this.major });
  }

  close(): void {
    this.dialogRef.close();
  }
}
