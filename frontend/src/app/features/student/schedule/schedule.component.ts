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
import { ScheduleService } from '@core/services/schedule.service';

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
    MatTableModule
  ],
  templateUrl: './schedule.component.html',
  styleUrl: './schedule.component.scss'
})
export class ScheduleComponent implements OnInit {
  isLoading = false;
  currentView: 'week' | 'month' | 'day' = 'week';
  todayClasses: any[] = [];
  weekSchedule: any[] = [];
  totalClasses = 0;
  today = new Date();

  constructor(private scheduleService: ScheduleService) {}

  ngOnInit(): void {
    this.loadSchedule();
    this.loadTodaySchedule();
  }

  loadSchedule(): void {
    this.isLoading = true;
    
    this.scheduleService.getSchedule(this.currentView).subscribe({
      next: (response) => {
        if (response.success) {
          this.weekSchedule = this.organizeSchedule(response.data.events);
          this.totalClasses = response.data.totalClasses;
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Lỗi khi tải thời khóa biểu:', error);
        this.isLoading = false;
      }
    });
  }

  loadTodaySchedule(): void {
    this.scheduleService.getTodaySchedule().subscribe({
      next: (response) => {
        if (response.success) {
          this.todayClasses = response.data.classes;
        }
      },
      error: (error) => {
        console.error('Lỗi khi tải lịch hôm nay:', error);
      }
    });
  }

  organizeSchedule(events: any[]): any[] {
    // Tổ chức lịch theo ngày trong tuần
    const days = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'];
    const schedule: any[] = [];

    days.forEach((day, index) => {
      const dayEvents = events.filter(e => {
        const eventDate = new Date(e.start);
        return eventDate.getDay() === (index + 1) % 7;
      });

      schedule.push({
        day,
        events: dayEvents.map(e => ({
          title: e.title,
          time: `${new Date(e.start).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })} - ${new Date(e.end).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}`,
          room: `${e.extendedProps.room} - ${e.extendedProps.building}`,
          instructor: e.extendedProps.instructor,
          status: e.extendedProps.status
        }))
      });
    });

    return schedule;
  }

  changeView(view: 'week' | 'month' | 'day'): void {
    this.currentView = view;
    this.loadSchedule();
  }

  exportToICal(): void {
    this.scheduleService.exportSchedule('ical').subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `schedule_${new Date().getTime()}.ics`;
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: (error) => {
        console.error('Lỗi khi xuất lịch:', error);
        alert('Không thể xuất lịch. Vui lòng thử lại!');
      }
    });
  }

  refreshSchedule(): void {
    this.loadSchedule();
    this.loadTodaySchedule();
  }

  getStatusColor(status: string): string {
    switch(status) {
      case 'scheduled': return 'primary';
      case 'in-progress': return 'accent';
      case 'completed': return 'success';
      case 'cancelled': return 'warn';
      default: return '';
    }
  }
}
