import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatRadioModule } from '@angular/material/radio';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ToastrService } from 'ngx-toastr';

import { StudentService } from '../../../core/services/student.service';
import { MajorService } from '../../../core/services/major.service';
import { Student } from '../../../shared/models/student.model';
import { Major } from '../../../shared/models/major.model';

@Component({
  selector: 'app-student-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatRadioModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './student-form.html',
  styleUrl: './student-form.scss'
})
export class StudentForm implements OnInit {
  studentForm!: FormGroup;
  majors: Major[] = [];
  isEditMode = false;
  studentId: number | null = null;
  isLoading = false;
  isSaving = false;

  statusOptions = [
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
    { value: 'graduated', label: 'Graduated' },
    { value: 'suspended', label: 'Suspended' }
  ];

  genderOptions = [
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
    { value: 'other', label: 'Other' }
  ];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private studentService: StudentService,
    private majorService: MajorService,
    private toastr: ToastrService
  ) {
    this.initForm();
  }

  ngOnInit(): void {
    // Load majors for dropdown
    this.loadMajors();

    // Check if edit mode
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.studentId = +id;
      this.loadStudent(this.studentId);
    }
  }

  initForm(): void {
    this.studentForm = this.fb.group({
      // User fields
      email: ['', [Validators.required, Validators.email]],
      full_name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      
      // Student fields
      student_code: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(20)]],
      major_id: [null],
      phone: ['', [Validators.pattern(/^[0-9]{10,15}$/)]],
      address: ['', [Validators.maxLength(200)]],
      date_of_birth: [null],
      gender: [''],
      enrollment_year: [new Date().getFullYear(), [Validators.required, Validators.min(1900), Validators.max(2100)]],
      gpa: [null, [Validators.min(0), Validators.max(4.0)]],
      status: ['active', Validators.required]
    });
  }

  loadMajors(): void {
    this.majorService.getAllMajors().subscribe({
      next: (response: any) => {
        if (response.success && response.data) {
          this.majors = response.data;
        }
      },
      error: (err: any) => {
        console.error('Error loading majors:', err);
        this.toastr.error('Failed to load majors', 'Error');
      }
    });
  }

  loadStudent(id: number): void {
    this.isLoading = true;

    this.studentService.getStudentById(id).subscribe({
      next: (response: any) => {
        if (response.success && response.data) {
          const student = response.data;
          
          // Populate form with student data
          this.studentForm.patchValue({
            email: student.user?.email || '',
            full_name: student.user?.full_name || '',
            student_code: student.student_code,
            major_id: student.major_id,
            phone: student.phone,
            address: student.address,
            date_of_birth: student.date_of_birth ? new Date(student.date_of_birth) : null,
            gender: student.gender,
            enrollment_year: student.enrollment_year,
            gpa: student.gpa,
            status: student.status
          });

          // Disable student_code in edit mode (cannot change)
          this.studentForm.get('student_code')?.disable();
        }
        this.isLoading = false;
      },
      error: (err: any) => {
        console.error('Error loading student:', err);
        this.toastr.error('Failed to load student data', 'Error');
        this.isLoading = false;
        this.goBack();
      }
    });
  }

  onSubmit(): void {
    if (this.studentForm.invalid) {
      // Mark all fields as touched to show validation errors
      Object.keys(this.studentForm.controls).forEach(key => {
        this.studentForm.get(key)?.markAsTouched();
      });
      this.toastr.warning('Please fill in all required fields correctly', 'Validation Error');
      return;
    }

    this.isSaving = true;

    // Get form values
    const formValue = this.studentForm.getRawValue(); // getRawValue() includes disabled fields

    if (this.isEditMode && this.studentId) {
      // Update existing student
      this.studentService.updateStudent(this.studentId, formValue).subscribe({
        next: (response: any) => {
          if (response.success) {
            this.toastr.success('Student updated successfully', 'Success');
            this.router.navigate(['/admin/students', this.studentId]);
          }
          this.isSaving = false;
        },
        error: (err: any) => {
          console.error('Error updating student:', err);
          const errorMsg = err.error?.error?.message || 'Failed to update student';
          this.toastr.error(errorMsg, 'Error');
          this.isSaving = false;
        }
      });
    } else {
      // Create new student
      this.studentService.createStudent(formValue).subscribe({
        next: (response: any) => {
          if (response.success && response.data) {
            this.toastr.success('Student created successfully', 'Success');
            this.router.navigate(['/admin/students', response.data.id]);
          }
          this.isSaving = false;
        },
        error: (err: any) => {
          console.error('Error creating student:', err);
          const errorMsg = err.error?.error?.message || 'Failed to create student';
          this.toastr.error(errorMsg, 'Error');
          this.isSaving = false;
        }
      });
    }
  }

  goBack(): void {
    if (this.isEditMode && this.studentId) {
      this.router.navigate(['/admin/students', this.studentId]);
    } else {
      this.router.navigate(['/admin/students']);
    }
  }

  // Helper methods for template
  getErrorMessage(fieldName: string): string {
    const control = this.studentForm.get(fieldName);
    if (!control || !control.errors || !control.touched) {
      return '';
    }

    const errors = control.errors;
    if (errors['required']) return `${this.getFieldLabel(fieldName)} is required`;
    if (errors['email']) return 'Invalid email format';
    if (errors['minlength']) return `Minimum length is ${errors['minlength'].requiredLength} characters`;
    if (errors['maxlength']) return `Maximum length is ${errors['maxlength'].requiredLength} characters`;
    if (errors['min']) return `Minimum value is ${errors['min'].min}`;
    if (errors['max']) return `Maximum value is ${errors['max'].max}`;
    if (errors['pattern']) return 'Invalid format';

    return 'Invalid value';
  }

  getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      email: 'Email',
      full_name: 'Full Name',
      student_code: 'Student Code',
      major_id: 'Major',
      phone: 'Phone',
      address: 'Address',
      date_of_birth: 'Date of Birth',
      gender: 'Gender',
      enrollment_year: 'Enrollment Year',
      gpa: 'GPA',
      status: 'Status'
    };
    return labels[fieldName] || fieldName;
  }

  hasError(fieldName: string): boolean {
    const control = this.studentForm.get(fieldName);
    return !!(control && control.invalid && control.touched);
  }
}
