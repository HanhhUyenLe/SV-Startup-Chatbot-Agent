import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule, MatChipInputEvent } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { COMMA, ENTER } from '@angular/cdk/keycodes';
import { Instructor } from '../../../../shared/models/instructor.model';

@Component({
  selector: 'app-edit-instructor-dialog',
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
  templateUrl: './edit-instructor-dialog.component.html',
  styleUrls: ['./edit-instructor-dialog.component.scss']
})
export class EditInstructorDialogComponent implements OnInit {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<EditInstructorDialogComponent>);
  data = inject<{ instructor: Instructor }>(MAT_DIALOG_DATA);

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
    this.populateForm();
  }

  /**
   * Khởi tạo form với validation
   */
  private initForm(): void {
    this.instructorForm = this.fb.group({
      // User fields (email không cho sửa trong edit mode)
      full_name: ['', [Validators.required, Validators.minLength(3)]],

      // Instructor fields (instructor_code không cho sửa)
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
   * Populate form với dữ liệu instructor hiện tại
   */
  private populateForm(): void {
    const instructor = this.data.instructor;

    this.instructorForm.patchValue({
      full_name: instructor.user?.full_name || '',
      department: instructor.department || '',
      degree: instructor.degree || 'bachelor',
      employment_type: instructor.employment_type || 'full-time',
      status: instructor.status || 'active',
      phone: instructor.phone || '',
      office_location: instructor.office_location || '',
      office_hours: instructor.office_hours || '',
      bio: instructor.bio || '',
      research_interests: instructor.research_interests || '',
      teaching_experience_years: instructor.teaching_experience_years || 0
    });

    // Populate specializations
    if (instructor.specialization && Array.isArray(instructor.specialization)) {
      this.specializations.set([...instructor.specialization]);
    }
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
        specialization: this.specializations()
      };

      this.dialogRef.close({
        action: 'save',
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
    if (control?.hasError('minlength')) {
      const minLength = control.errors?.['minlength'].requiredLength;
      return `Tối thiểu ${minLength} ký tự`;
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
