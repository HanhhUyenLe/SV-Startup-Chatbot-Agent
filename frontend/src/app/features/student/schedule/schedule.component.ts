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
import { ScheduleService, DaySchedule, TodayClass, ScheduleStatistics, WeekInfo, ScheduleClass } from '@core/services/schedule.service';
type TimeSegmentKey = 'morning' | 'afternoon' | 'evening';

interface TimeSegment {
  key: TimeSegmentKey;
  label: string;
  icon: string;
  description: string;
  startHour: number;
  endHour: number;
}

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
  hasError = false;
  hasMockData = false;
  errorMessage = '';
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
  weekOffset: number = 0; // 0 = tuần hiện tại, -1 = tuần trước, 1 = tuần sau

  readonly timeSegments: TimeSegment[] = [
    {
      key: 'morning',
      label: 'Sáng',
      icon: 'wb_sunny',
      description: '05:30 - 11:30',
      startHour: 5,
      endHour: 12
    },
    {
      key: 'afternoon',
      label: 'Chiều',
      icon: 'brightness_medium',
      description: '12:00 - 17:30',
      startHour: 12,
      endHour: 18
    },
    {
      key: 'evening',
      label: 'Tối',
      icon: 'nights_stay',
      description: '18:00 - 22:30',
      startHour: 18,
      endHour: 23
    }
  ];

  constructor(private scheduleService: ScheduleService) {}

  ngOnInit(): void {
    this.loadSchedule();
  }

  loadSchedule(): void {
    this.isLoading = true;
    this.hasError = false;
    this.errorMessage = '';
    
    this.scheduleService.getSchedule(this.selectedSemester, this.weekOffset).subscribe({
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
          
          if (!this.weekSchedule.length) {
            this.applyMockSchedule();
            this.hasMockData = true;
          } else {
            this.hasMockData = false;
          }
        } else {
          this.applyMockSchedule();
          this.hasMockData = true;
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('❌ Lỗi khi tải thời khóa biểu:', error);
        this.errorMessage = error?.message || 'Không thể tải thời khóa biểu. Vui lòng thử lại sau hoặc liên hệ hỗ trợ.';
        this.applyMockSchedule();
        this.hasMockData = true;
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

  // Chuyển tuần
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
    // Cho phép đi lùi tối đa 10 tuần
    return this.weekOffset > -10;
  }

  canGoNext(): boolean {
    // Cho phép đi tiến tối đa 10 tuần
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

  getGridTemplateColumns(): string {
    const dayCount = this.weekSchedule?.length ?? 0;
    return `160px repeat(${dayCount}, minmax(180px, 1fr))`;
  }

  getSegmentClasses(daySchedule: DaySchedule, segmentKey: TimeSegmentKey): ScheduleClass[] {
    if (!daySchedule || !daySchedule.classes) {
      return [];
    }

    return daySchedule.classes.filter((event) => this.getSegmentKeyForEvent(event) === segmentKey);
  }

  getEventTypeClass(event: ScheduleClass): string {
    const variant = this.getEventVariant(event);
    const isMock = this.hasMockData ? 'event-mock' : '';
    return `event-card event-type-${variant} ${isMock}`.trim();
  }

  getEventVariant(event: ScheduleClass): 'theory' | 'practice' | 'exam' | 'other' {
    const status = (this.getRawStatus(event) || '').toLowerCase();
    const name = this.getCourseName(event).toLowerCase();

    if (['theory', 'lecture', 'ly thuyet', 'lý thuyết'].some(keyword => status.includes(keyword) || name.includes(keyword))) {
      return 'theory';
    }

    if (
      ['practice', 'lab', 'thực hành', 'thuc hanh', 'workshop'].some(keyword => status.includes(keyword) || name.includes(keyword))
    ) {
      return 'practice';
    }

    if (
      ['exam', 'test', 'assessment', 'kiểm tra', 'kiem tra', 'thi'].some(keyword => status.includes(keyword) || name.includes(keyword))
    ) {
      return 'exam';
    }

    return 'other';
  }

  hasAdditionalInfo(event: ScheduleClass): boolean {
    const instructor = this.getInstructor(event);
    const room = this.getRoom(event);
    const building = this.getBuilding(event);
    return Boolean(instructor || room || building || event.capacity);
  }

  getCourseCode(event: ScheduleClass): string {
    return event.course_code ?? (event as any).courseCode ?? (event as any).code ?? '—';
  }

  getCourseName(event: ScheduleClass): string {
    return event.course_name ?? (event as any).courseName ?? (event as any).name ?? 'Môn học chưa xác định';
  }

  getInstructor(event: ScheduleClass): string {
    return event.instructor ?? (event as any).lecturer ?? (event as any).teacher ?? '';
  }

  getDisplayTime(event: ScheduleClass): string {
    const start = this.getRawStartTime(event);
    const end = this.getRawEndTime(event);

    if (!start && !end) {
      const period = (event as any).period ?? (event as any).slot;
      return period ? period : 'Chưa cập nhật thời gian';
    }

    if (!end) {
      return start;
    }

    return `${start} - ${end}`;
  }

  formatRoom(event: ScheduleClass): string {
    const room = this.getRoom(event);
    const building = this.getBuilding(event);

    if (!room && !building) {
      return 'Chưa cập nhật phòng học';
    }

    return [room, building].filter(Boolean).join(' - ');
  }

  formatCapacity(capacity?: string): string {
    if (!capacity) {
      return '';
    }

    return capacity.includes('/') ? capacity : `${capacity} SV`;
  }

  isToday(daySchedule: DaySchedule): boolean {
    if (!this.weekInfo) {
      return false;
    }

    return this.weekInfo.current_day === daySchedule.day;
  }

  private applyMockSchedule(): void {
    const today = new Date();
    const monday = new Date(today);
    const currentDay = monday.getDay();
    const diff = currentDay === 0 ? -6 : 1 - currentDay;
    monday.setDate(today.getDate() + diff);

    const cloneDate = (base: Date, offset: number): Date => {
      const result = new Date(base);
      result.setDate(base.getDate() + offset);
      return result;
    };

    const formatDate = (date: Date): string => date.toISOString();

    const mockSchedule: DaySchedule[] = [
      {
        day: 'monday',
        day_vi: 'Thứ 2',
        date: formatDate(cloneDate(monday, 0)),
        classes: [
          {
            id: 1001,
            course_code: '22DKTPMID',
            course_name: 'Phát triển, vận hành và bảo trì phần mềm',
            credits: 3,
            status: 'theory',
            start_time: '07:30',
            end_time: '09:30',
            room: 'LVT-203',
            building: 'Cơ sở Q7',
            instructor: 'GV: Lương Trường An',
            capacity: '45/50'
          },
          {
            id: 1002,
            course_code: '23DKTIDA',
            course_name: 'Chuyên đề khoa học xã hội',
            credits: 2,
            status: 'theory',
            start_time: '09:45',
            end_time: '11:15',
            room: 'C4-03',
            building: 'Cơ sở Q4',
            instructor: 'GV: Phạm Minh Anh'
          },
          {
            id: 1003,
            course_code: '22DKTPMID',
            course_name: 'Đồ án chuyên ngành phát triển phần mềm',
            credits: 3,
            status: 'practice',
            start_time: '18:00',
            end_time: '20:30',
            room: 'Phòng TH ngoại trường',
            building: 'Cơ sở Q7',
            instructor: 'GV: Lương Trường An',
            capacity: '30'
          }
        ]
      },
      {
        day: 'tuesday',
        day_vi: 'Thứ 3',
        date: formatDate(cloneDate(monday, 1)),
        classes: [
          {
            id: 1004,
            course_code: '22DKTPMID',
            course_name: 'Các công nghệ nền cho các hệ thống CNTT',
            credits: 3,
            status: 'practice',
            start_time: '07:30',
            end_time: '09:30',
            room: 'L-509',
            building: 'Cơ sở Q7',
            instructor: 'GV: Đỗ Hoàng Nam'
          },
          {
            id: 1005,
            course_code: '22DKTPMID',
            course_name: 'Trực quan hóa dữ liệu',
            credits: 3,
            status: 'practice',
            start_time: '09:45',
            end_time: '11:15',
            room: 'LVT-206',
            building: 'Cơ sở Q7',
            instructor: 'GV: Phạm Đình Tài'
          }
        ]
      },
      {
        day: 'wednesday',
        day_vi: 'Thứ 4',
        date: formatDate(cloneDate(monday, 2)),
        classes: [
          {
            id: 1006,
            course_code: '22DKTPMID',
            course_name: 'Kỹ nghệ nghiệp vụ',
            credits: 3,
            status: 'exam',
            start_time: '07:30',
            end_time: '09:30',
            room: 'E-Learning 19',
            building: 'Cơ sở Q7',
            instructor: 'GV: Nguyễn Thị Thúy Trang'
          }
        ]
      },
      {
        day: 'thursday',
        day_vi: 'Thứ 5',
        date: formatDate(cloneDate(monday, 3)),
        classes: [
          {
            id: 1007,
            course_code: '22DKTPMID',
            course_name: 'Đảm bảo chất lượng phần mềm',
            credits: 3,
            status: 'theory',
            start_time: '07:30',
            end_time: '09:30',
            room: 'L-614',
            building: 'Cơ sở Q7',
            instructor: 'GV: Nguyễn Xuân Cường'
          },
          {
            id: 1008,
            course_code: '22DKTPMID',
            course_name: 'Phát triển, vận hành và bảo trì phần mềm',
            credits: 3,
            status: 'theory',
            start_time: '09:45',
            end_time: '11:15',
            room: 'L-603',
            building: 'Cơ sở Q7',
            instructor: 'GV: Lương Trường An'
          }
        ]
      },
      {
        day: 'friday',
        day_vi: 'Thứ 6',
        date: formatDate(cloneDate(monday, 4)),
        classes: [
          {
            id: 1009,
            course_code: '22DKTPMID',
            course_name: 'Các công nghệ nền cho các hệ thống CNTT',
            credits: 3,
            status: 'practice',
            start_time: '07:30',
            end_time: '09:30',
            room: 'LVT-206',
            building: 'Cơ sở Q7',
            instructor: 'GV: Đỗ Hoàng Nam'
          },
          {
            id: 1010,
            course_code: '22DKTPMID',
            course_name: 'Trực quan hóa dữ liệu',
            credits: 3,
            status: 'practice',
            start_time: '09:45',
            end_time: '11:45',
            room: 'LVT-213',
            building: 'Cơ sở Q7',
            instructor: 'GV: Phạm Đình Tài'
          }
        ]
      },
      {
        day: 'saturday',
        day_vi: 'Thứ 7',
        date: formatDate(cloneDate(monday, 5)),
        classes: []
      },
      {
        day: 'sunday',
        day_vi: 'Chủ nhật',
        date: formatDate(cloneDate(monday, 6)),
        classes: []
      }
    ];

    this.weekSchedule = mockSchedule;
    this.todayClasses = mockSchedule[0].classes.slice(0, 2).map((cls, index) => ({
      id: index + 1,
      courseCode: cls.course_code,
      courseName: cls.course_name,
      startTime: cls.start_time,
      endTime: cls.end_time,
      room: this.formatRoom(cls),
      building: cls.building || 'Cơ sở chính',
      instructor: cls.instructor,
      status: cls.status || 'scheduled'
    }));

    const endOfWeek = cloneDate(monday, 6);

    this.weekInfo = {
      week_number: this.getWeekNumber(monday),
      week_offset: 0,
      start_date: formatDate(monday),
      end_date: formatDate(endOfWeek),
      current_day: mockSchedule[0].day,
      is_current_week: true
    };

    this.statistics = {
      total_classes: mockSchedule.reduce((sum, day) => sum + (day.classes?.length || 0), 0),
      active_days: mockSchedule.filter(day => day.classes && day.classes.length > 0).length,
      total_credits: 24
    };
  }

  private getWeekNumber(date: Date): number {
    const target = new Date(date.valueOf());
    const dayNr = (date.getDay() + 6) % 7;
    target.setDate(target.getDate() - dayNr + 3);
    const firstThursday = new Date(target.getFullYear(), 0, 4);
    const diff = target.valueOf() - firstThursday.valueOf();
    return 1 + Math.round(diff / (7 * 24 * 3600 * 1000));
  }

  private getSegmentKeyForEvent(event: ScheduleClass): TimeSegmentKey {
    const eventHour = this.extractHour(this.getRawStartTime(event), this.getRawStatus(event));

    const matched = this.timeSegments.find(segment => eventHour >= segment.startHour && eventHour < segment.endHour);
    return matched?.key ?? 'morning';
  }

  private extractHour(time: string | undefined, status?: string): number {
    if (!time) {
      return this.deriveHourFromStatus(status);
    }

    if (time.includes(':')) {
      const parts = time.split(':');
      const hour = parseInt(parts[0], 10);
      if (!Number.isNaN(hour)) {
        return hour;
      }
    }

    const periodMatch = time.match(/\d+/);
    if (periodMatch) {
      const periodNumber = parseInt(periodMatch[0], 10);
      if (!Number.isNaN(periodNumber)) {
        return this.mapPeriodToHour(periodNumber);
      }
    }

    return this.deriveHourFromStatus(status);
  }

  private getRawStartTime(event: ScheduleClass): string {
    return (
      event.start_time ??
      (event as any).startTime ??
      (event as any).start ??
      this.getTimeFromPeriod((event as any).period ?? (event as any).slot ?? '', 'start')
    );
  }

  private getRawEndTime(event: ScheduleClass): string {
    return (
      event.end_time ??
      (event as any).endTime ??
      (event as any).end ??
      this.getTimeFromPeriod((event as any).period ?? (event as any).slot ?? '', 'end')
    );
  }

  private getRawStatus(event: ScheduleClass): string | undefined {
    return event.status ?? (event as any).type ?? (event as any).statusText;
  }

  private getRoom(event: ScheduleClass): string | undefined {
    return event.room ?? (event as any).roomName ?? (event as any).classroom ?? (event as any).room_number;
  }

  private getBuilding(event: ScheduleClass): string | undefined {
    return event.building ?? (event as any).campus ?? (event as any).location;
  }

  private getTimeFromPeriod(periodRaw: string, position: 'start' | 'end'): string {
    if (!periodRaw) {
      return '';
    }

    const numbers = periodRaw.match(/\d+/g);
    if (!numbers || numbers.length === 0) {
      return periodRaw;
    }

    const slots = numbers.map(num => parseInt(num, 10)).filter(num => !Number.isNaN(num));
    if (slots.length === 0) {
      return periodRaw;
    }

    const slot = position === 'start' ? slots[0] : slots[slots.length - 1];
    const hour = this.mapPeriodToHour(slot);
    return `${hour.toString().padStart(2, '0')}:00`;
  }

  private mapPeriodToHour(period: number): number {
    if (period <= 3) {
      return 7;
    }
    if (period <= 6) {
      return 9;
    }
    if (period <= 9) {
      return 13;
    }
    if (period <= 12) {
      return 15;
    }
    return 18;
  }

  private deriveHourFromStatus(status?: string): number {
    const value = (status || '').toLowerCase();
    if (value.includes('evening') || value.includes('tối')) {
      return 18;
    }
    if (value.includes('afternoon') || value.includes('chiều')) {
      return 13;
    }
    return 8;
  }
}

