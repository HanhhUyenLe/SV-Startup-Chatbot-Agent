import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule, MatChipInputEvent } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { COMMA, ENTER } from '@angular/cdk/keycodes';

@Component({
  selector: 'app-create-instructor-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatChipsModule,
    MatIconModule
  ],
  templateUrl: './create-instructor-dialog.component.html',
  styleUrls: ['./create-instructor-dialog.component.scss']
})
export class CreateInstructorDialogComponent implements OnInit {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<CreateInstructorDialogComponent>);

  instructorForm!: FormGroup;
  specializations = signal<string[]>([]);
  readonly separatorKeysCodes = [ENTER, COMMA] as const;

  // Enum options
  degreeOptions = [
    { value: 'bachelor', label: 'Cử nhân' },
    { value: 'master', label: 'Thạc sĩ' },
    { value: 'phd', label: 'Tiến sĩ' },
    { value: 'associate_professor', label: 'Phó Giáo sư' },
    { value: 'professor', label: 'Giáo sư' }
  ];

  employmentTypeOptions = [
    { value: 'full-time', label: 'Toàn thời gian' },
    { value: 'part-time', label: 'Bán thời gian' },
    { value: 'visiting', label: 'Thỉnh giảng' },
    { value: 'contract', label: 'Hợp đồng' }
  ];

  statusOptions = [
    { value: 'active', label: 'Hoạt động' },
    { value: 'inactive', label: 'Không hoạt động' },
    { value: 'on_leave', label: 'Nghỉ phép' }
  ];

  ngOnInit(): void {
    this.initForm();
  }

  /**
   * Khởi tạo form với validation
   */
  private initForm(): void {
    this.instructorForm = this.fb.group({
      // User fields
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      full_name: ['', [Validators.required, Validators.minLength(3)]],

      // Instructor fields
      instructor_code: ['', [Validators.required, Validators.maxLength(20)]],
      department: [''],
      degree: ['bachelor', Validators.required],
      employment_type: ['full-time', Validators.required],
      status: ['active', Validators.required],

      // Contact info
      phone: ['', [Validators.pattern(/^[0-9+\-\s()]+$/)]],
      office_location: [''],
      office_hours: [''],

      // Additional info
      bio: [''],
      research_interests: [''],
      teaching_experience_years: [0, [Validators.min(0), Validators.max(50)]]
    });
  }

  /**
   * Add specialization chip
   */
  addSpecialization(event: MatChipInputEvent): void {
    const value = (event.value || '').trim();
    if (value) {
      this.specializations.update(specs => [...specs, value]);
    }
    event.chipInput!.clear();
  }

  /**
   * Remove specialization chip
   */
  removeSpecialization(specialization: string): void {
    this.specializations.update(specs => 
      specs.filter(s => s !== specialization)
    );
  }

  /**
   * Submit form
   */
  onSubmit(): void {
    if (this.instructorForm.valid) {
      const formData = {
        ...this.instructorForm.value,
        specialization: this.specializations() // Array của chuyên môn
      };

      this.dialogRef.close({
        action: 'create',
        data: formData
      });
    } else {
      // Mark all fields as touched để hiện validation errors
      Object.keys(this.instructorForm.controls).forEach(key => {
        this.instructorForm.get(key)?.markAsTouched();
      });
    }
  }

  /**
   * Cancel dialog
   */
  onCancel(): void {
    this.dialogRef.close();
  }

  /**
   * Get error message for field
   */
  getErrorMessage(fieldName: string): string {
    const control = this.instructorForm.get(fieldName);
    
    if (control?.hasError('required')) {
      return 'Trường này là bắt buộc';
    }
    if (control?.hasError('email')) {
      return 'Email không hợp lệ';
    }
    if (control?.hasError('minlength')) {
      const minLength = control.errors?.['minlength'].requiredLength;
      return `Tối thiểu ${minLength} ký tự`;
    }
    if (control?.hasError('maxlength')) {
      const maxLength = control.errors?.['maxlength'].requiredLength;
      return `Tối đa ${maxLength} ký tự`;
    }
    if (control?.hasError('pattern')) {
      return 'Định dạng không hợp lệ';
    }
    if (control?.hasError('min')) {
      return 'Giá trị quá nhỏ';
    }
    if (control?.hasError('max')) {
      return 'Giá trị quá lớn';
    }

    return '';
  }
}
