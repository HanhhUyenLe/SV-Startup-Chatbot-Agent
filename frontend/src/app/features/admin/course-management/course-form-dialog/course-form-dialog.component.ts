import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { ToastrService } from 'ngx-toastr';

import { Course, CreateCourseDTO, UpdateCourseDTO } from '@shared/models/course.model';
import { CourseService } from '@core/services/course.service';

@Component({
  selector: 'app-course-form-dialog',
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
    MatCheckboxModule
  ],
  templateUrl: './course-form-dialog.component.html',
  styleUrls: ['./course-form-dialog.component.scss']
})
export class CourseFormDialogComponent implements OnInit {
  courseForm!: FormGroup;
  isEditMode = false;
  isSubmitting = false;
  programs: any[] = [];

  constructor(
    private fb: FormBuilder,
    private courseService: CourseService,
    private dialogRef: MatDialogRef<CourseFormDialogComponent>,
    private toastr: ToastrService,
    @Inject(MAT_DIALOG_DATA) public data: { course?: Course; programs: any[] }
  ) {
    this.isEditMode = !!data?.course;
    this.programs = data?.programs || [];
  }

  ngOnInit(): void {
    this.initForm();
    
    if (this.isEditMode && this.data.course) {
      this.populateForm(this.data.course);
    }
  }

  /**
   * Initialize form
   */
  initForm(): void {
    this.courseForm = this.fb.group({
      code: [
        '',
        [
          Validators.required,
          Validators.minLength(2),
          Validators.maxLength(20)
        ]
      ],
      name: [
        '',
        [
          Validators.required,
          Validators.minLength(5),
          Validators.maxLength(200)
        ]
      ],
      description: [''],
      credits: [
        null,
        [
          Validators.required,
          Validators.min(1),
          Validators.max(10)
        ]
      ],
      program_id: [null],
      semester: [
        null,
        [
          Validators.min(1),
          Validators.max(3) // Backend validates 1-3, not 1-8
        ]
      ],
      is_required: [true],
      status: ['active']
    });
  }

  /**
   * Populate form with existing course data
   */
  populateForm(course: Course): void {
    this.courseForm.patchValue({
      code: course.code,
      name: course.name,
      description: course.description || '',
      credits: course.credits,
      program_id: course.program_id || null,
      semester: course.semester || null,
      is_required: course.is_required !== undefined ? course.is_required : true,
      status: course.status
    });
  }

  /**
   * Submit form
   */
  onSubmit(): void {
    if (this.courseForm.invalid || this.isSubmitting) {
      return;
    }

    // Use setTimeout to avoid ExpressionChangedAfterItHasBeenCheckedError
    setTimeout(() => {
      this.isSubmitting = true;
    });

    if (this.isEditMode) {
      this.updateCourse();
    } else {
      this.createCourse();
    }
  }

  /**
   * Create new course
   */
  createCourse(): void {
    const formData = this.prepareFormData() as CreateCourseDTO;

    this.courseService.createCourse(formData).subscribe({
      next: (response) => {
        this.isSubmitting = false;
        if (response.success) {
          this.toastr.success('Tạo môn học thành công');
          this.dialogRef.close(true);
        }
      },
      error: (error) => {
        this.isSubmitting = false;
        console.error('Failed to create course:', error);
        this.toastr.error(
          error.error?.message || 'Không thể tạo môn học'
        );
      }
    });
  }

  /**
   * Update existing course
   */
  updateCourse(): void {
    if (!this.data.course) return;

    const formData = this.prepareFormData() as UpdateCourseDTO;

    this.courseService.updateCourse(this.data.course.id, formData).subscribe({
      next: (response) => {
        this.isSubmitting = false;
        if (response.success) {
          this.toastr.success('Cập nhật môn học thành công');
          this.dialogRef.close(true);
        }
      },
      error: (error) => {
        this.isSubmitting = false;
        console.error('Failed to update course:', error);
        this.toastr.error(
          error.error?.message || 'Không thể cập nhật môn học'
        );
      }
    });
  }

  /**
   * Prepare form data - only send non-null values to avoid backend validation errors
   */
  prepareFormData(): CreateCourseDTO | UpdateCourseDTO {
    const formValue = this.courseForm.value;
    const data: any = {};

    // Required fields
    if (formValue.code && formValue.code.trim()) {
      data.code = formValue.code.trim();
    }

    if (formValue.name && formValue.name.trim()) {
      data.name = formValue.name.trim();
    }

    if (formValue.credits !== null && formValue.credits !== undefined) {
      const credits = parseInt(formValue.credits, 10);
      if (!isNaN(credits)) {
        data.credits = credits;
      }
    }

    // Optional fields - only include if valid
    if (formValue.description && formValue.description.trim()) {
      data.description = formValue.description.trim();
    }

    if (formValue.program_id && formValue.program_id !== null && formValue.program_id !== 'null') {
      const programId = parseInt(formValue.program_id, 10);
      if (!isNaN(programId)) {
        data.program_id = programId;
      }
    }

    if (formValue.semester && formValue.semester !== null && formValue.semester !== 'null') {
      const semester = parseInt(formValue.semester, 10);
      if (!isNaN(semester) && semester >= 1 && semester <= 3) {
        data.semester = semester;
      }
    }

    // Boolean and status fields
    if (formValue.is_required !== null && formValue.is_required !== undefined) {
      data.is_required = formValue.is_required;
    }

    if (formValue.status) {
      data.status = formValue.status;
    }

    console.log('Prepared course data:', data);
    return data;
  }

  /**
   * Cancel and close dialog
   */
  onCancel(): void {
    this.dialogRef.close(false);
  }

  /**
   * Get error message for form field
   */
  getErrorMessage(fieldName: string): string {
    const field = this.courseForm.get(fieldName);
    
    if (!field || !field.errors) {
      return '';
    }

    if (field.errors['required']) {
      return 'Trường này là bắt buộc';
    }

    if (field.errors['minlength']) {
      return `Tối thiểu ${field.errors['minlength'].requiredLength} ký tự`;
    }

    if (field.errors['maxlength']) {
      return `Tối đa ${field.errors['maxlength'].requiredLength} ký tự`;
    }

    if (field.errors['min']) {
      return `Giá trị tối thiểu là ${field.errors['min'].min}`;
    }

    if (field.errors['max']) {
      return `Giá trị tối đa là ${field.errors['max'].max}`;
    }

    return 'Giá trị không hợp lệ';
  }
}
