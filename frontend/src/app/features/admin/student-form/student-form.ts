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
      password: ['', [Validators.required, Validators.minLength(6)]], // ✅ Added password field
      
      // Student fields
      student_code: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(20)]],
      major_id: [null],
      phone: ['', [Validators.pattern(/^[0-9+\-\s()]+$/)]], // ✅ Fixed pattern to match backend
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

          // Disable fields in edit mode (cannot change)
          this.studentForm.get('student_code')?.disable();
          this.studentForm.get('email')?.disable(); // Email cannot be changed
          this.studentForm.get('password')?.disable(); // Password not editable here
          this.studentForm.get('password')?.clearValidators(); // Remove password validation in edit mode
          this.studentForm.get('password')?.updateValueAndValidity();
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

    // Format date_of_birth to ISO string if exists
    if (formValue.date_of_birth) {
      formValue.date_of_birth = new Date(formValue.date_of_birth).toISOString().split('T')[0];
    }

    // For update mode, only send allowed fields
    if (this.isEditMode && this.studentId) {
      // Remove fields that shouldn't be updated or sent as empty
      const updateData: any = {};
      
      // User fields (can be updated) - ONLY if not empty
      if (formValue.full_name && formValue.full_name.trim()) {
        updateData.full_name = formValue.full_name.trim();
      }
      if (formValue.email && formValue.email.trim()) {
        updateData.email = formValue.email.trim();
      }
      
      // Student fields (can be updated) - ONLY send if has valid value
      if (formValue.major_id && formValue.major_id !== null && formValue.major_id !== 'null') {
        updateData.major_id = parseInt(formValue.major_id, 10);
      }
      // Phone: ONLY send if not empty (backend validates 10-11 digits)
      if (formValue.phone && formValue.phone.trim() && formValue.phone.trim().length >= 10) {
        updateData.phone = formValue.phone.trim();
      }
      if (formValue.address && formValue.address.trim()) {
        updateData.address = formValue.address.trim();
      }
      if (formValue.date_of_birth) {
        updateData.date_of_birth = formValue.date_of_birth;
      }
      if (formValue.gender && formValue.gender !== 'null') {
        updateData.gender = formValue.gender;
      }
      if (formValue.status && formValue.status !== 'null') {
        updateData.status = formValue.status;
      }
      if (formValue.gpa !== null && formValue.gpa !== undefined && formValue.gpa !== '' && formValue.gpa !== 'null') {
        const gpaNum = parseFloat(formValue.gpa);
        if (!isNaN(gpaNum)) {
          updateData.gpa = gpaNum;
        }
      }
      if (formValue.enrollment_year && formValue.enrollment_year !== 'null') {
        const year = parseInt(formValue.enrollment_year, 10);
        if (!isNaN(year)) {
          updateData.enrollment_year = year;
        }
      }

      console.log('Form values:', formValue);
      console.log('Sending update data to backend:', updateData);
      console.log('Student ID:', this.studentId);

      // Update existing student
      this.studentService.updateStudent(this.studentId, updateData).subscribe({
        next: (response: any) => {
          if (response.success) {
            this.toastr.success('Cập nhật sinh viên thành công', 'Thành công');
            this.router.navigate(['/admin/students', this.studentId]);
          }
          this.isSaving = false;
        },
        error: (err: any) => {
          console.error('Error updating student:', err);
          console.error('Error details:', {
            message: err.message,
            error: err.error,
            status: err.status
          });
          
          // Get error message from interceptor or fallback
          const errorMsg = err.message || err.error?.error?.message || 'Không thể cập nhật sinh viên';
          this.toastr.error(errorMsg, 'Lỗi', { 
            timeOut: 5000,
            closeButton: true 
          });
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
      password: 'Password',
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
