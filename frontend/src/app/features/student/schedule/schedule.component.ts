import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ScheduleService, DaySchedule, TodayClass, ScheduleStatistics, WeekInfo } from '@core/services/schedule.service';

@Component({
  selector: 'app-schedule',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatFormFieldModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatTableModule,
    MatTooltipModule
  ],
  templateUrl: './schedule.component.html',
  styleUrl: './schedule.component.scss'
})
export class ScheduleComponent implements OnInit {
  isLoading = false;
  todayClasses: TodayClass[] = [];
  weekSchedule: DaySchedule[] = []; // Khởi tạo rỗng để tránh undefined
  statistics: ScheduleStatistics = {
    total_classes: 0,
    active_days: 0,
    total_credits: 0
  };
  today = new Date();
  weekInfo: WeekInfo | null = null;
  selectedSemester: number = 1;
  semesters = [1, 2, 3];

  constructor(private scheduleService: ScheduleService) {}

  ngOnInit(): void {
    this.loadSchedule();
  }

  loadSchedule(): void {
    this.isLoading = true;
    
    this.scheduleService.getSchedule(this.selectedSemester).subscribe({
      next: (response) => {
        console.log('📅 Schedule Response:', response);
        
        if (response.success && response.data) {
          this.weekSchedule = response.data.schedule || [];
          this.todayClasses = response.data.today_classes || [];
          this.weekInfo = response.data.week_info || null;
          this.statistics = response.data.statistics || {
            total_classes: 0,
            active_days: 0,
            total_credits: 0
          };
          
          console.log('✅ Week Schedule:', this.weekSchedule);
          console.log('✅ Today Classes:', this.todayClasses);
        } else {
          // Reset về giá trị mặc định nếu không có data
          this.weekSchedule = [];
          this.todayClasses = [];
          this.weekInfo = null;
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('❌ Lỗi khi tải thời khóa biểu:', error);
        // Reset về giá trị mặc định khi lỗi
        this.weekSchedule = [];
        this.todayClasses = [];
        this.weekInfo = null;
        this.isLoading = false;
      }
    });
  }

  onSemesterChange(): void {
    this.loadSchedule();
  }

  refreshSchedule(): void {
    this.loadSchedule();
  }

  getStatusColor(status: string): string {
    switch(status) {
      case 'scheduled': return 'primary';
      case 'ongoing': return 'accent';
      case 'completed': return 'success';
      case 'cancelled': return 'warn';
      default: return '';
    }
  }

  getStatusText(status: string): string {
    switch(status) {
      case 'scheduled': return 'Đã lên lịch';
      case 'ongoing': return 'Đang diễn ra';
      case 'completed': return 'Đã hoàn thành';
      case 'cancelled': return 'Đã hủy';
      default: return status;
    }
  }
}

