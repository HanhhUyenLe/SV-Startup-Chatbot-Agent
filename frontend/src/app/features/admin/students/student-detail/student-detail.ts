import { Component, OnInit, signal, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ToastrService } from 'ngx-toastr';

import { Student } from '@shared/models/student.model';
import { StudentService } from '@core/services/student.service';

@Component({
  selector: 'app-student-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatChipsModule,
    MatDividerModule,
    MatProgressSpinnerModule,
    MatTooltipModule
  ],
  templateUrl: './student-detail.html',
  styleUrls: ['./student-detail.scss']
})
export class StudentDetail implements OnInit {
  studentId: number | null = null;
  student = signal<Student | null>(null);
  isLoading = signal(false);
  isEditMode = signal(false);
  isSaving = signal(false);

  studentForm: FormGroup;
  selectedFile: File | null = null;
  photoPreview: string | null = null;

  statusOptions = [
    { value: 'active', label: 'Đang học' },
    { value: 'inactive', label: 'Tạm ngừng' },
    { value: 'graduated', label: 'Đã tốt nghiệp' },
    { value: 'suspended', label: 'Đình chỉ' }
  ];

  genderOptions = [
    { value: 'male', label: 'Nam' },
    { value: 'female', label: 'Nữ' },
    { value: 'other', label: 'Khác' }
  ];

  majorOptions: any[] = []; // TODO: Load from API

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private studentService: StudentService,
    private toastr: ToastrService,
    private cdr: ChangeDetectorRef
  ) {
    this.studentForm = this.fb.group({
      student_code: ['', [Validators.required, Validators.pattern(/^[A-Z0-9]{5,20}$/)]],
      full_name: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.pattern(/^[0-9]{10,11}$/)]],
      address: [''],
      date_of_birth: [''],
      gender: [''],
      major_id: [''],
      status: ['active', [Validators.required]],
      enrollment_year: ['', [Validators.required, Validators.min(1900), Validators.max(2100)]],
      gpa: ['', [Validators.min(0), Validators.max(4)]]
    });
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const id = params['id'];
      if (id && id !== 'new') {
        this.studentId = parseInt(id, 10);
        this.loadStudent();
      } else {
        this.isEditMode.set(true);
        this.initializeNewStudent();
      }
    });
  }

  loadStudent(): void {
    if (!this.studentId) return;

    this.isLoading.set(true);
    this.studentService.getStudentById(this.studentId).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.student.set(response.data);
          this.populateForm(response.data);
        }
        this.isLoading.set(false);
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Failed to load student:', error);
        this.toastr.error('Không thể tải thông tin sinh viên', 'Lỗi');
        this.isLoading.set(false);
        this.cdr.detectChanges();
        this.router.navigate(['/admin/students']);
      }
    });
  }

  initializeNewStudent(): void {
    const currentYear = new Date().getFullYear();
    this.studentForm.patchValue({
      status: 'active',
      enrollment_year: currentYear
    });
  }

  populateForm(student: Student): void {
    this.studentForm.patchValue({
      student_code: student.student_code,
      full_name: student.user?.full_name || '',
      email: student.user?.email || '',
      phone: student.phone || '',
      address: student.address || '',
      date_of_birth: student.date_of_birth ? new Date(student.date_of_birth) : null,
      gender: student.gender || '',
      major_id: student.major_id || '',
      status: student.status,
      enrollment_year: student.enrollment_year,
      gpa: student.gpa || ''
    });

    if (student.photo_url) {
      this.photoPreview = student.photo_url;
    }
    this.cdr.detectChanges();
  }

  toggleEditMode(): void {
    if (this.isEditMode()) {
      // Cancel edit - reload data
      if (this.student()) {
        this.populateForm(this.student()!);
      }
      this.isEditMode.set(false);
    } else {
      this.isEditMode.set(true);
    }
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        this.toastr.error('Vui lòng chọn file ảnh', 'Lỗi');
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        this.toastr.error('Kích thước ảnh không được vượt quá 5MB', 'Lỗi');
        return;
      }

      this.selectedFile = file;

      // Preview
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.photoPreview = e.target.result;
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(file);
    }
  }

  uploadPhoto(): void {
    if (!this.selectedFile || !this.studentId) {
      this.toastr.warning('Vui lòng chọn ảnh trước', 'Thông báo');
      return;
    }

    this.isSaving.set(true);
    this.studentService.uploadPhoto(this.studentId, this.selectedFile).subscribe({
      next: (response: any) => {
        if (response.success) {
          this.toastr.success('Đã tải ảnh lên thành công', 'Thành công');
          this.loadStudent(); // Reload to get updated photo URL
          this.selectedFile = null;
        }
        this.isSaving.set(false);
        this.cdr.detectChanges();
      },
      error: (error: any) => {
        console.error('Photo upload failed:', error);
        this.toastr.error('Không thể tải ảnh lên', 'Lỗi');
        this.isSaving.set(false);
        this.cdr.detectChanges();
      }
    });
  }

  onSubmit(): void {
    if (this.studentForm.invalid) {
      this.toastr.warning('Vui lòng kiểm tra lại thông tin', 'Thông báo');
      this.studentForm.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    const formData = this.studentForm.value;

    // Format date_of_birth to ISO string if exists
    if (formData.date_of_birth) {
      formData.date_of_birth = new Date(formData.date_of_birth).toISOString().split('T')[0];
    }

    if (this.studentId) {
      // Update existing student - only send allowed fields
      const updateData: any = {};
      
      // User fields (can be updated)
      if (formData.full_name) updateData.full_name = formData.full_name;
      if (formData.email) updateData.email = formData.email;
      
      // Student fields (can be updated)
      if (formData.major_id) updateData.major_id = parseInt(formData.major_id, 10);
      if (formData.phone) updateData.phone = formData.phone;
      if (formData.address) updateData.address = formData.address;
      if (formData.date_of_birth) updateData.date_of_birth = formData.date_of_birth;
      if (formData.gender) updateData.gender = formData.gender;
      if (formData.status) updateData.status = formData.status;
      if (formData.gpa !== null && formData.gpa !== undefined && formData.gpa !== '') {
        updateData.gpa = parseFloat(formData.gpa);
      }
      if (formData.enrollment_year) updateData.enrollment_year = parseInt(formData.enrollment_year, 10);

      this.studentService.updateStudent(this.studentId, updateData).subscribe({
        next: (response) => {
          if (response.success) {
            this.toastr.success('Đã cập nhật thông tin sinh viên', 'Thành công');
            this.isEditMode.set(false);
            this.isSaving.set(false);
            // Use setTimeout to avoid ExpressionChangedAfterItHasBeenCheckedError
            setTimeout(() => {
              this.loadStudent();
            }, 0);
          } else {
            this.isSaving.set(false);
          }
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Update failed:', error);
          this.toastr.error('Không thể cập nhật thông tin', 'Lỗi');
          this.isSaving.set(false);
          this.cdr.detectChanges();
        }
      });
    } else {
      // Create new student
      this.studentService.createStudent(formData).subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.toastr.success('Đã tạo sinh viên mới', 'Thành công');
            this.router.navigate(['/admin/students', response.data.id]);
          }
          this.isSaving.set(false);
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Create failed:', error);
          this.toastr.error('Không thể tạo sinh viên', 'Lỗi');
          this.isSaving.set(false);
          this.cdr.detectChanges();
        }
      });
    }
  }

  deleteStudent(): void {
    if (!this.studentId) return;

    const studentName = this.student()?.user?.full_name || 'sinh viên này';
    if (!confirm(`Bạn có chắc muốn xóa ${studentName}?`)) {
      return;
    }

    this.studentService.deleteStudent(this.studentId).subscribe({
      next: (response) => {
        if (response.success) {
          this.toastr.success('Đã xóa sinh viên', 'Thành công');
          this.router.navigate(['/admin/students']);
        }
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Delete failed:', error);
        this.toastr.error('Không thể xóa sinh viên', 'Lỗi');
        this.cdr.detectChanges();
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/admin/students']);
  }

  getStatusColor(status: string): string {
    const colors: { [key: string]: string } = {
      active: 'primary',
      inactive: 'warn',
      graduated: 'accent',
      suspended: 'warn'
    };
    return colors[status] || 'basic';
  }

  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      active: 'Đang học',
      inactive: 'Tạm ngừng',
      graduated: 'Đã tốt nghiệp',
      suspended: 'Đình chỉ'
    };
    return labels[status] || status;
  }
}

