import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { RouterModule, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '@env/environment';

interface DashboardStats {
  total_classes: number;
  total_students: number;
  classes_today: number;
}

interface TodaySchedule {
  id: number;
  day_of_week: number;
  start_time: string;
  end_time: string;
  room: string;
  course_code: string;
  course_name: string;
  credits: number;
}

interface Warning {
  schedule_id: number;
  course_name: string;
  course_code: string;
  absent_rate: string;
}

@Component({
  selector: 'app-instructor-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatTableModule,
    MatChipsModule,
    RouterModule
  ],
  template: `
    <div class="dashboard-container">
      <h1>Dashboard Giảng viên</h1>

      @if (loading()) {
        <div class="loading-container">
          <mat-spinner diameter="50"></mat-spinner>
        </div>
      } @else {
        <!-- Stats Cards -->
        <div class="stats-row">
          <mat-card class="stat-card">
            <mat-card-content>
              <div class="stat-icon" style="background: #e3f2fd;">
                <mat-icon color="primary">school</mat-icon>
              </div>
              <div class="stat-info">
                <h3>{{ stats()?.total_classes || 0 }}</h3>
                <p>Lớp đang dạy</p>
              </div>
            </mat-card-content>
          </mat-card>

          <mat-card class="stat-card">
            <mat-card-content>
              <div class="stat-icon" style="background: #f3e5f5;">
                <mat-icon style="color: #9c27b0;">people</mat-icon>
              </div>
              <div class="stat-info">
                <h3>{{ stats()?.total_students || 0 }}</h3>
                <p>Tổng sinh viên</p>
              </div>
            </mat-card-content>
          </mat-card>

          <mat-card class="stat-card">
            <mat-card-content>
              <div class="stat-icon" style="background: #e8f5e9;">
                <mat-icon style="color: #4caf50;">calendar_today</mat-icon>
              </div>
              <div class="stat-info">
                <h3>{{ stats()?.classes_today || 0 }}</h3>
                <p>Lớp hôm nay</p>
              </div>
            </mat-card-content>
          </mat-card>
        </div>

        <!-- Today's Schedule -->
        <mat-card class="schedule-card">
          <mat-card-header>
            <mat-card-title>
              <mat-icon>today</mat-icon>
              Lịch giảng hôm nay
            </mat-card-title>
          </mat-card-header>
          <mat-card-content>
            @if (todaySchedule().length === 0) {
              <p class="no-data">Không có lịch dạy hôm nay</p>
            } @else {
              <table mat-table [dataSource]="todaySchedule()">
                <ng-container matColumnDef="time">
                  <th mat-header-cell *matHeaderCellDef>Thời gian</th>
                  <td mat-cell *matCellDef="let item">
                    {{ item.start_time }} - {{ item.end_time }}
                  </td>
                </ng-container>

                <ng-container matColumnDef="course">
                  <th mat-header-cell *matHeaderCellDef>Môn học</th>
                  <td mat-cell *matCellDef="let item">
                    <strong>{{ item.course_code }}</strong><br>
                    {{ item.course_name }}
                  </td>
                </ng-container>

                <ng-container matColumnDef="room">
                  <th mat-header-cell *matHeaderCellDef>Phòng</th>
                  <td mat-cell *matCellDef="let item">{{ item.room }}</td>
                </ng-container>

                <ng-container matColumnDef="actions">
                  <th mat-header-cell *matHeaderCellDef>Thao tác</th>
                  <td mat-cell *matCellDef="let item">
                    <button mat-button color="primary" (click)="goToAttendance(item.id)">
                      <mat-icon>fact_check</mat-icon>
                      Điểm danh
                    </button>
                  </td>
                </ng-container>

                <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
                <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
              </table>
            }
          </mat-card-content>
        </mat-card>

        <!-- Warnings -->
        @if (warnings().length > 0) {
          <mat-card class="warnings-card">
            <mat-card-header>
              <mat-card-title>
                <mat-icon color="warn">warning</mat-icon>
                Cảnh báo
              </mat-card-title>
            </mat-card-header>
            <mat-card-content>
              @for (warning of warnings(); track warning.schedule_id) {
                <div class="warning-item">
                  <mat-icon color="warn">error_outline</mat-icon>
                  <div>
                    <strong>{{ warning.course_code }} - {{ warning.course_name }} (Lớp: {{ warning.schedule_id }})</strong>
                    <p>Tỷ lệ vắng: {{ warning.absent_rate }}%</p>
                  </div>
                </div>
              }
            </mat-card-content>
          </mat-card>
        }

        <!-- Quick Actions -->
        <div class="quick-actions">
          <mat-card class="action-card" routerLink="/instructor/attendance">
            <mat-card-content>
              <mat-icon color="primary">fact_check</mat-icon>
              <h3>Điểm danh</h3>
              <p>Quản lý điểm danh sinh viên</p>
            </mat-card-content>
          </mat-card>

          <mat-card class="action-card" routerLink="/instructor/grades">
            <mat-card-content>
              <mat-icon color="accent">school</mat-icon>
              <h3>Nhập điểm</h3>
              <p>Quản lý điểm số sinh viên</p>
            </mat-card-content>
          </mat-card>

          <mat-card class="action-card" routerLink="/instructor/schedule">
            <mat-card-content>
              <mat-icon color="primary">calendar_today</mat-icon>
              <h3>Lịch giảng dạy</h3>
              <p>Xem lịch dạy của bạn</p>
            </mat-card-content>
          </mat-card>

          <mat-card class="action-card" routerLink="/instructor/students">
            <mat-card-content>
              <mat-icon color="accent">people</mat-icon>
              <h3>Sinh viên</h3>
              <p>Danh sách sinh viên</p>
            </mat-card-content>
          </mat-card>
        </div>
      }
    </div>
  `,
  styles: [`
    .dashboard-container {
      padding: 20px;
    }

    .loading-container {
      display: flex;
      justify-content: center;
      padding: 50px;
    }

    h1 {
      margin-bottom: 30px;
    }

    .stats-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }

    .stat-card {
      mat-card-content {
        display: flex;
        align-items: center;
        gap: 20px;
      }
    }

    .stat-icon {
      width: 60px;
      height: 60px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;

      mat-icon {
        font-size: 32px;
        width: 32px;
        height: 32px;
      }
    }

    .stat-info {
      h3 {
        margin: 0;
        font-size: 32px;
        font-weight: 600;
      }
      p {
        margin: 4px 0 0 0;
        color: #666;
        font-size: 14px;
      }
    }

    .schedule-card, .warnings-card {
      margin-bottom: 30px;

      mat-card-title {
        display: flex;
        align-items: center;
        gap: 10px;
      }
    }

    table {
      width: 100%;
    }

    .no-data {
      text-align: center;
      padding: 40px;
      color: #999;
    }

    .warning-item {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 12px;
      margin-bottom: 8px;
      background: #fff3e0;
      border-radius: 8px;

      mat-icon {
        margin-top: 2px;
      }

      strong {
        display: block;
        margin-bottom: 4px;
      }

      p {
        margin: 0;
        font-size: 14px;
        color: #666;
      }
    }

    .quick-actions {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
      gap: 20px;
    }

    .action-card {
      cursor: pointer;
      transition: transform 0.2s, box-shadow 0.2s;
    }

    .action-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 4px 20px rgba(0,0,0,0.1);
    }

    .action-card mat-card-content {
      text-align: center;
      padding: 30px 20px;
    }

    .action-card mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      margin-bottom: 16px;
    }

    .action-card h3 {
      margin: 0 0 8px 0;
      font-size: 18px;
    }

    .action-card p {
      margin: 0;
      color: #666;
      font-size: 14px;
    }
  `]
})
export class InstructorDashboardComponent implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);

  loading = signal(true);
  stats = signal<DashboardStats | null>(null);
  todaySchedule = signal<TodaySchedule[]>([]);
  warnings = signal<Warning[]>([]);
  displayedColumns = ['time', 'course', 'room', 'actions'];

  ngOnInit() {
    this.loadDashboard();
  }

  private loadDashboard() {
    this.loading.set(true);
    this.http.get<any>(`${environment.apiUrl}/instructor/dashboard`).subscribe({
      next: (response) => {
        if (response.success) {
          this.stats.set(response.data.stats);
          this.todaySchedule.set(response.data.today_schedule || []);
          this.warnings.set(response.data.warnings || []);
        }
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Error loading dashboard:', error);
        this.loading.set(false);
      }
    });
  }

  /**
   * Navigate to attendance page with pre-selected class
   */
  goToAttendance(scheduleId: number) {
    this.router.navigate(['/instructor/attendance'], {
      queryParams: { classId: scheduleId }
    });
  }
}

