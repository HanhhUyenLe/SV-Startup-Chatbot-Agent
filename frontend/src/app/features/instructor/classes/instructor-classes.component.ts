import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { environment } from '@env/environment';

interface ClassItem {
  id: number;
  semester: string;
  academic_year: string;
  max_students: number;
  current_students: number;
  attendance_rate: number;
  course: {
    id: number;
    course_code: string;
    course_name: string;
    credits: number;
    description: string;
  };
  schedules: Array<{
    day_of_week: number;
    start_time: string;
    end_time: string;
    room: string;
  }>;
}

@Component({
  selector: 'app-instructor-classes',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatFormFieldModule,
    MatSelectModule
  ],
  template: `
    <div class="classes-container">
      <div class="header">
        <h1>Lớp học của tôi</h1>
        <div class="filters filters-card">
          <mat-form-field>
            <mat-label>Học kỳ</mat-label>
            <mat-select [(value)]="selectedSemester" (selectionChange)="onFilterChange()">
              <mat-option value="">Tất cả</mat-option>
              <mat-option value="1">Học kỳ 1</mat-option>
              <mat-option value="2">Học kỳ 2</mat-option>
              <mat-option value="3">Học kỳ 3</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field>
            <mat-label>Năm học</mat-label>
            <mat-select [(value)]="selectedYear" (selectionChange)="onFilterChange()">
              <mat-option value="">Tất cả</mat-option>
              <mat-option value="2024-2025">2024-2025</mat-option>
              <mat-option value="2023-2024">2023-2024</mat-option>
            </mat-select>
          </mat-form-field>
        </div>
      </div>

      @if (loading()) {
        <div class="loading-container">
          <mat-spinner diameter="50"></mat-spinner>
        </div>
      } @else if (classes().length === 0) {
        <mat-card class="no-data-card">
          <mat-card-content>
            <mat-icon>school</mat-icon>
            <p>Không có lớp học nào</p>
          </mat-card-content>
        </mat-card>
      } @else {
        <div class="classes-grid">
          @for (classItem of classes(); track classItem.id) {
            <mat-card class="class-card" (click)="viewClassDetail(classItem.id)">
              <mat-card-header>
                <mat-card-title>
                  <strong>{{ classItem.course.course_code }}</strong>
                </mat-card-title>
                <mat-card-subtitle>{{ classItem.course.course_name }}</mat-card-subtitle>
              </mat-card-header>

              <mat-card-content>
                <div class="class-info">
                  <div class="info-row">
                    <mat-icon>calendar_today</mat-icon>
                    <span>HK{{ classItem.semester }} - {{ classItem.academic_year }}</span>
                  </div>

                  <div class="info-row">
                    <mat-icon>people</mat-icon>
                    <span>{{ classItem.current_students }}/{{ classItem.max_students }} sinh viên</span>
                  </div>

                  <div class="info-row">
                    <mat-icon>book</mat-icon>
                    <span>{{ classItem.course.credits }} tín chỉ</span>
                  </div>

                  @if (classItem.schedules && classItem.schedules.length > 0) {
                    <div class="schedule-info">
                      @for (schedule of classItem.schedules; track $index) {
                        <div class="schedule-item">
                          <mat-icon>access_time</mat-icon>
                          <span>
                            Thứ {{ schedule.day_of_week }} - 
                            {{ schedule.start_time }} đến {{ schedule.end_time }}
                            @if (schedule.room) {
                              - Phòng {{ schedule.room }}
                            }
                          </span>
                        </div>
                      }
                    </div>
                  }

                  <div class="attendance-badge">
                    <mat-chip 
                      [class.high-rate]="classItem.attendance_rate >= 80"
                      [class.medium-rate]="classItem.attendance_rate >= 60 && classItem.attendance_rate < 80"
                      [class.low-rate]="classItem.attendance_rate < 60">
                      <mat-icon>fact_check</mat-icon>
                      Điểm danh: {{ classItem.attendance_rate }}%
                    </mat-chip>
                  </div>
                </div>
              </mat-card-content>

              <mat-card-actions>
                <button mat-button color="primary" (click)="viewStudents(classItem.id, $event)">
                  <mat-icon>people</mat-icon>
                  Sinh viên
                </button>
                <button mat-button color="accent" (click)="takeAttendance(classItem.id, $event)">
                  <mat-icon>fact_check</mat-icon>
                  Điểm danh
                </button>
                <button mat-button (click)="inputGrades(classItem.id, $event)">
                  <mat-icon>school</mat-icon>
                  Nhập điểm
                </button>
              </mat-card-actions>
            </mat-card>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .classes-container {
      padding: 20px;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30px;

      h1 {
        margin: 0;
      }

      .filters {
        display: flex;
        gap: 16px;

        mat-form-field {
          width: 150px;
        }
      }
    }

    .loading-container {
      display: flex;
      justify-content: center;
      padding: 50px;
    }

    .no-data-card {
      text-align: center;
      padding: 40px;

      mat-icon {
        font-size: 64px;
        width: 64px;
        height: 64px;
        color: #999;
        margin-bottom: 16px;
      }

      p {
        color: #666;
        font-size: 16px;
      }
    }

    .classes-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
      gap: 24px;
    }

    .class-card {
      cursor: pointer;
      transition: transform 0.2s, box-shadow 0.2s;

      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 8px 24px rgba(0,0,0,0.15);
      }

      mat-card-title {
        font-size: 20px;
        color: #1976d2;
      }

      mat-card-subtitle {
        font-size: 14px;
        margin-top: 4px;
      }
    }

    .class-info {
      .info-row {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 12px;

        mat-icon {
          font-size: 20px;
          width: 20px;
          height: 20px;
          color: #666;
        }

        span {
          font-size: 14px;
          color: #333;
        }
      }

      .schedule-info {
        margin: 16px 0;
        padding: 12px;
        background: #f5f5f5;
        border-radius: 8px;

        .schedule-item {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;

          &:last-child {
            margin-bottom: 0;
          }

          mat-icon {
            font-size: 18px;
            width: 18px;
            height: 18px;
            color: #1976d2;
          }

          span {
            font-size: 13px;
          }
        }
      }

      .attendance-badge {
        margin-top: 16px;

        mat-chip {
          font-weight: 500;

          mat-icon {
            font-size: 18px;
            width: 18px;
            height: 18px;
            margin-right: 4px;
          }

          &.high-rate {
            background: #c8e6c9;
            color: #2e7d32;
          }

          &.medium-rate {
            background: #fff9c4;
            color: #f57c00;
          }

          &.low-rate {
            background: #ffcdd2;
            color: #c62828;
          }
        }
      }
    }

    mat-card-actions {
      display: flex;
      gap: 8px;
      padding: 12px 16px;
      border-top: 1px solid #e0e0e0;

      button {
        flex: 1;
        
        mat-icon {
          font-size: 18px;
          width: 18px;
          height: 18px;
          margin-right: 4px;
        }
      }
    }
  `]
})
export class InstructorClassesComponent implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);

  loading = signal(true);
  classes = signal<ClassItem[]>([]);
  selectedSemester = '';
  selectedYear = '';

  ngOnInit() {
    this.loadClasses();
  }

  onFilterChange() {
    this.loadClasses();
  }

  private loadClasses() {
    this.loading.set(true);
    
    const params: any = {};
    if (this.selectedSemester) params.semester = this.selectedSemester;
    if (this.selectedYear) params.academic_year = this.selectedYear;

    this.http.get<any>(`${environment.apiUrl}/instructor/classes`, { params }).subscribe({
      next: (response) => {
        if (response.success) {
          this.classes.set(response.data);
        }
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Error loading classes:', error);
        this.loading.set(false);
      }
    });
  }

  viewClassDetail(classId: number) {
    this.router.navigate(['/instructor/classes', classId]);
  }

  viewStudents(classId: number, event: Event) {
    event.stopPropagation();
    this.router.navigate(['/instructor/classes', classId, 'students']);
  }

  takeAttendance(classId: number, event: Event) {
    event.stopPropagation();
    this.router.navigate(['/instructor/attendance'], { 
      queryParams: { classId } 
    });
  }

  inputGrades(classId: number, event: Event) {
    event.stopPropagation();
    this.router.navigate(['/instructor/grades'], { 
      queryParams: { classId } 
    });
  }
}
