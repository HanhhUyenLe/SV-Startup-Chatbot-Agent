import { Component, Inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { ScheduleService } from '../schedule';
import { Schedule } from '../models/schedule.model';

/**
 * Schedule Dialog Component
 * Create/Edit schedule form dialog
 */
@Component({
  selector: 'app-schedule-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './schedule-dialog.html',
  styleUrl: './schedule-dialog.scss'
})
export class ScheduleDialog implements OnInit {
  scheduleForm!: FormGroup;
  isLoading = signal(false);
  errorMessage = signal('');
  conflictDetails = signal<any[]>([]);
  
  // Courses and Instructors lists
  courses = signal<any[]>([]);
  instructors = signal<any[]>([]);
  isLoadingData = signal<boolean>(false);
  
  // Days of week
  daysOfWeek = [
    { value: 'monday', label: 'Thứ 2' },
    { value: 'tuesday', label: 'Thứ 3' },
    { value: 'wednesday', label: 'Thứ 4' },
    { value: 'thursday', label: 'Thứ 5' },
    { value: 'friday', label: 'Thứ 6' },
    { value: 'saturday', label: 'Thứ 7' },
    { value: 'sunday', label: 'Chủ nhật' }
  ];

  // Status options (must match backend enum)
  statusOptions = [
    { value: 'scheduled', label: 'Đã lên lịch' },
    { value: 'ongoing', label: 'Đang diễn ra' },
    { value: 'completed', label: 'Hoàn thành' },
    { value: 'cancelled', label: 'Đã hủy' }
  ];

  constructor(
    private fb: FormBuilder,
    private scheduleService: ScheduleService,
    private dialogRef: MatDialogRef<ScheduleDialog>,
    @Inject(MAT_DIALOG_DATA) public data: { mode: 'create' | 'edit'; schedule?: Schedule }
  ) {}

  ngOnInit(): void {
    this.buildForm();
    this.loadCoursesAndInstructors();
    
    if (this.data.mode === 'edit' && this.data.schedule) {
      // Pre-fill form for edit mode
      this.scheduleForm.patchValue({
        course_id: this.data.schedule.course_id,
        instructor_id: this.data.schedule.instructor_id,
        room: this.data.schedule.room,
        day_of_week: this.data.schedule.day_of_week,
        start_time: this.formatTimeForInput(this.data.schedule.start_time),
        end_time: this.formatTimeForInput(this.data.schedule.end_time),
        semester: this.data.schedule.semester,
        academic_year: this.data.schedule.academic_year,
        status: this.data.schedule.status
      });
    }
  }

  /**
   * Build reactive form
   */
  buildForm(): void {
    this.scheduleForm = this.fb.group({
      course_id: ['', [Validators.required, Validators.min(1)]],
      instructor_id: [''],
      room: ['', [Validators.required, Validators.maxLength(50)]],
      day_of_week: ['', Validators.required],
      start_time: ['', [Validators.required, Validators.pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/)]],
      end_time: ['', [Validators.required, Validators.pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/)]],
      semester: ['', [Validators.min(1), Validators.max(3)]],
      academic_year: ['', [Validators.min(2020), Validators.max(2100)]],
      status: ['active', Validators.required]
    });
  }

  /**
   * Format time from HH:MM:SS to HH:MM:SS for input
   */
  formatTimeForInput(time: string): string {
    if (!time) return '';
    // If already HH:MM:SS format, return as is
    if (time.length === 8) return time;
    // If HH:MM format, add :00
    if (time.length === 5) return time + ':00';
    return time;
  }

  /**
   * Get title based on mode
   */
  getTitle(): string {
    return this.data.mode === 'create' ? 'Tạo Lịch Học Mới' : 'Chỉnh Sửa Lịch Học';
  }

  /**
   * Submit form
   */
  onSubmit(): void {
    if (this.scheduleForm.invalid) {
      Object.keys(this.scheduleForm.controls).forEach(key => {
        this.scheduleForm.controls[key].markAsTouched();
      });
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    this.conflictDetails.set([]);

    const formValue = this.scheduleForm.value;
    
    // Convert empty strings to null for optional number fields
    const payload = {
      ...formValue,
      semester: formValue.semester === '' || formValue.semester === null ? null : parseInt(formValue.semester),
      academic_year: formValue.academic_year === '' || formValue.academic_year === null ? null : parseInt(formValue.academic_year),
      instructor_id: formValue.instructor_id === '' || formValue.instructor_id === null ? null : parseInt(formValue.instructor_id),
      course_id: parseInt(formValue.course_id)
    };

    const request = this.data.mode === 'create'
      ? this.scheduleService.createSchedule(payload)
      : this.scheduleService.updateSchedule(this.data.schedule!.id, payload);

    request.subscribe({
      next: (response) => {
        if (response.success) {
          this.dialogRef.close(true);
        } else {
          this.errorMessage.set(response.message || 'Có lỗi xảy ra');
        }
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Schedule save error:', error);
        
        if (error.status === 409) {
          // Conflict detected
          this.errorMessage.set('Lịch học bị trùng thời gian!');
          
          if (error.error?.error?.conflicts) {
            this.conflictDetails.set(error.error.error.conflicts);
          }
        } else if (error.status === 404) {
          this.errorMessage.set('Không tìm thấy môn học hoặc giảng viên');
        } else if (error.status === 400) {
          this.errorMessage.set('Dữ liệu không hợp lệ: ' + (error.error?.message || 'Vui lòng kiểm tra lại'));
        } else {
          this.errorMessage.set(error.error?.message || 'Có lỗi xảy ra, vui lòng thử lại');
        }
        
        this.isLoading.set(false);
      }
    });
  }

  /**
   * Cancel and close dialog
   */
  onCancel(): void {
    this.dialogRef.close(false);
  }

  /**
   * Load courses and instructors from API
   */
  private loadCoursesAndInstructors(): void {
    this.isLoadingData.set(true);
    
    // Load courses
    this.scheduleService.getCourses().subscribe({
      next: (response) => {
        if (response.success) {
          this.courses.set(response.data || []);
        }
        this.isLoadingData.set(false);
      },
      error: (error) => {
        console.error('Load courses error:', error);
        this.isLoadingData.set(false);
      }
    });
    
    // Load instructors
    this.scheduleService.getInstructors().subscribe({
      next: (response) => {
        if (response.success) {
          this.instructors.set(response.data || []);
        }
      },
      error: (error) => {
        console.error('Load instructors error:', error);
      }
    });
  }

  /**
   * Get error message for form field
   */
  getFieldError(fieldName: string): string {
    const control = this.scheduleForm.get(fieldName);
    if (!control || !control.errors || !control.touched) {
      return '';
    }

    if (control.errors['required']) {
      return 'Trường này là bắt buộc';
    }
    if (control.errors['min']) {
      return 'Giá trị phải lớn hơn 0';
    }
    if (control.errors['maxLength']) {
      return `Tối đa ${control.errors['maxLength'].requiredLength} ký tự`;
    }
    if (control.errors['pattern']) {
      return 'Định dạng không hợp lệ (HH:MM:SS)';
    }
    if (control.errors['max']) {
      return `Giá trị tối đa là ${control.errors['max'].max}`;
    }

    return 'Giá trị không hợp lệ';
  }
}
