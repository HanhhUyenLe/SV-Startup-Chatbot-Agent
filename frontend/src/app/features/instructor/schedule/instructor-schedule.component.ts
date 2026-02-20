import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { 
  InstructorScheduleService,
  InstructorDaySchedule,
  InstructorTodayClass,
  InstructorScheduleStatistics,
  InstructorWeekInfo
} from '@core/services/instructor-schedule.service';

@Component({
  selector: 'app-instructor-schedule',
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
    MatTooltipModule
  ],
  templateUrl: './instructor-schedule.component.html',
  styleUrl: './instructor-schedule.component.scss'
})
export class InstructorScheduleComponent implements OnInit {
  isLoading = false;
  hasError = false;
  errorMessage = '';
  todayClasses: InstructorTodayClass[] = [];
  weekSchedule: InstructorDaySchedule[] = [];
  statistics: InstructorScheduleStatistics = {
    total_classes: 0,
    total_courses: 0,
    active_days: 0,
    total_credits: 0,
    total_students: 0
  };
  today = new Date();
  weekInfo: InstructorWeekInfo | null = null;
  selectedSemester: number = 1;
  semesters = [1, 2, 3];
  weekOffset: number = 0;

  constructor(private scheduleService: InstructorScheduleService) {}

  ngOnInit(): void {
    this.loadSchedule();
  }

  loadSchedule(): void {
    this.isLoading = true;
    this.hasError = false;
    this.errorMessage = '';
    
    this.scheduleService.getSchedule(this.selectedSemester, this.weekOffset).subscribe({
      next: (response) => {
        console.log('📅 Instructor Schedule Response:', response);
        
        if (response.success && response.data) {
          this.weekSchedule = response.data.schedule || [];
          this.todayClasses = response.data.today_classes || [];
          this.weekInfo = response.data.week_info || null;
          this.statistics = response.data.statistics || {
            total_classes: 0,
            total_courses: 0,
            active_days: 0,
            total_credits: 0,
            total_students: 0
          };
          
          console.log('✅ Teaching Schedule:', this.weekSchedule);
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('❌ Lỗi khi tải lịch giảng dạy:', error);
        this.errorMessage = error?.message || 'Không thể tải lịch giảng dạy. Vui lòng thử lại sau.';
        this.hasError = true;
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

  goToPreviousWeek(): void {
    this.weekOffset--;
    this.loadSchedule();
  }

  goToNextWeek(): void {
    this.weekOffset++;
    this.loadSchedule();
  }

  goToCurrentWeek(): void {
    this.weekOffset = 0;
    this.loadSchedule();
  }

  canGoPrevious(): boolean {
    return this.weekOffset > -10;
  }

  canGoNext(): boolean {
    return this.weekOffset < 10;
  }

  getWeekTitle(): string {
    if (!this.weekInfo) return 'Đang tải...';
    
    const startDate = new Date(this.weekInfo.start_date);
    const endDate = new Date(this.weekInfo.end_date);
    
    const formatDate = (date: Date) => {
      const day = date.getDate().toString().padStart(2, '0');
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const year = date.getFullYear();
      return `${day}/${month}/${year}`;
    };
    
    return `Tuần ${this.weekInfo.week_number}: ${formatDate(startDate)} - ${formatDate(endDate)}`;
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

  getTimeSegment(time: string): 'morning' | 'afternoon' | 'evening' {
    const hour = parseInt(time.split(':')[0]);
    if (hour < 12) return 'morning';
    if (hour < 18) return 'afternoon';
    return 'evening';
  }

  getSegmentIcon(segment: string): string {
    switch(segment) {
      case 'morning': return 'wb_sunny';
      case 'afternoon': return 'brightness_medium';
      case 'evening': return 'nights_stay';
      default: return 'schedule';
    }
  }

  getSegmentLabel(segment: string): string {
    switch(segment) {
      case 'morning': return 'Sáng';
      case 'afternoon': return 'Chiều';
      case 'evening': return 'Tối';
      default: return '';
    }
  }

  getClassesBySegment(classes: any[], segment: 'morning' | 'afternoon' | 'evening') {
    return classes.filter(c => this.getTimeSegment(c.start_time) === segment);
  }

  getTodayDayString(): string {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
