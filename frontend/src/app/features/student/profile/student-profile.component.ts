import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';

import { AuthService } from '@core/services/auth.service';
import { User } from '@shared/models/user.model';
import { StudentProfileService } from './student-profile.service';
import { GradesService } from '@core/services/grades.service';
import { ChangePasswordDialogComponent } from './change-password-dialog.component';
import { environment } from '@env/environment';

/**
 * Student Profile Component
 * 
 * Trang quản lý thông tin cá nhân sinh viên:
 * - Xem và chỉnh sửa thông tin cá nhân
 * - Upload/update avatar
 * - Thông tin học tập (read-only)
 * - Đổi mật khẩu
 */
@Component({
  selector: 'app-student-profile',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatDialogModule,
    MatDividerModule,
    MatChipsModule
  ],
  templateUrl: './student-profile.component.html',
  styleUrls: ['./student-profile.component.scss']
})
export class StudentProfileComponent implements OnInit {
  private authService = inject(AuthService);
  private profileService = inject(StudentProfileService);
  private gradesService = inject(GradesService);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);
  private dialog = inject(MatDialog);

  // Signals for reactive state
  currentUser = signal<User | null>(null);
  isEditMode = signal<boolean>(false);
  isLoading = signal<boolean>(false);
  isSaving = signal<boolean>(false);
  isUploadingPhoto = signal<boolean>(false);

  // Photo state
  photoPreview = signal<string | null>(null);
  selectedPhotoFile: File | null = null;

  // Forms
  profileForm!: FormGroup;
  passwordForm!: FormGroup;

  // Gender options
  genderOptions = [
    { value: 'male', label: 'Nam' },
    { value: 'female', label: 'Nữ' },
    { value: 'other', label: 'Khác' }
  ];

  // Status labels
  statusLabels: { [key: string]: string } = {
    'active': 'Đang học',
    'inactive': 'Nghỉ học',
    'graduated': 'Đã tốt nghiệp',
    'suspended': 'Bị đình chỉ'
  };

  // Status colors
  statusColors: { [key: string]: string } = {
    'active': 'primary',
    'inactive': 'warn',
    'graduated': 'accent',
    'suspended': 'warn'
  };

  ngOnInit(): void {
    this.initializeForms();
    this.loadUserProfile();
  }

  /**
   * Initialize forms with validation
   */
  initializeForms(): void {
    // Profile form
    this.profileForm = this.fb.group({
      full_name: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.pattern(/^[0-9]{10}$/)]],
      date_of_birth: [''],
      gender: [''],
      address: ['']
    });

    // Password form
    this.passwordForm = this.fb.group({
      current_password: ['', [Validators.required, Validators.minLength(6)]],
      new_password: ['', [Validators.required, Validators.minLength(6)]],
      confirm_password: ['', [Validators.required]]
    }, {
      validators: this.passwordMatchValidator
    });

    // Disable forms initially (view mode)
    this.profileForm.disable();
  }

  /**
   * Custom validator: new password and confirm password must match
   */
  passwordMatchValidator(form: FormGroup): { [key: string]: boolean } | null {
    const newPassword = form.get('new_password')?.value;
    const confirmPassword = form.get('confirm_password')?.value;
    
    if (newPassword !== confirmPassword) {
      return { 'passwordMismatch': true };
    }
    return null;
  }

  /**
   * Load current user profile
   */
  loadUserProfile(): void {
    this.isLoading.set(true);

    if (!this.authService.isAuthenticated()) {
      this.showMessage('Vui lòng đăng nhập để xem hồ sơ', 'warn');
      this.isLoading.set(false);
      return;
    }

    // Call new profile API
    this.profileService.getProfile().subscribe({
      next: (response: any) => {
        if (response.success && response.data) {
          // Response format: { student_code, phone, address, user: {...}, major: {...}, photo_url }
          const profileData = response.data;
          
          // Create user object compatible with existing code
          const user: any = {
            ...profileData.user,
            last_login: profileData.user?.last_login || null,
            student: {
              phone: profileData.phone,
              address: profileData.address,
              date_of_birth: profileData.date_of_birth,
              gender: profileData.gender,
              student_code: profileData.student_code,
              gpa: profileData.gpa,
              enrollment_year: profileData.enrollment_year,
              photo_url: profileData.photo_url,
              major: profileData.major, // ✅ Include major from backend response
              status: profileData.status || 'active'
            }
          };
          
          this.currentUser.set(user);
          this.populateForm(user);
          
          // Convert relative photo_url to absolute URL
          if (profileData.photo_url) {
            // Backend returns: /uploads/avatars/filename.jpg
            // Need to prepend backend base URL
            const backendUrl = environment.apiUrl.replace('/api', '');
            this.photoPreview.set(backendUrl + profileData.photo_url);
          } else {
            this.photoPreview.set(null);
          }

          // Đồng bộ GPA, tín chỉ, năm học với dữ liệu điểm (grades)
          this.syncWithGrades(user);
        }
        this.isLoading.set(false);
      },
      error: (error: any) => {
        console.error('Failed to load profile:', error);
        this.showMessage('Không thể tải thông tin hồ sơ', 'error');
        this.isLoading.set(false);
      }
    });
  }

  /**
   * Đồng bộ GPA/credits/năm học với dữ liệu điểm (grades service)
   */
  private syncWithGrades(baseUser: any): void {
    this.gradesService.getGrades().subscribe({
      next: (gradesResp) => {
        const stats = gradesResp.statistics;
        const cumulativeGPA = stats?.gpa?.cumulativeGPA ?? 0;
        const totalCredits = stats?.credits?.totalCreditsEarned ?? 0;
        const enrollmentYear = new Date().getFullYear(); // hiển thị sinh viên năm nhất

        const updatedUser = {
          ...baseUser,
          student: {
            ...baseUser.student,
            gpa: cumulativeGPA,
            completed_credits: totalCredits,
            enrollment_year: enrollmentYear
          }
        };

        this.currentUser.set(updatedUser as User);
        // form chỉ dùng contact info, không cần thay đổi khác
      },
      error: (err) => {
        console.warn('Sync grades to profile failed:', err);
      }
    });
  }

  /**
   * Populate form with user data
   */
  populateForm(user: User): void {
    this.profileForm.patchValue({
      full_name: user.full_name,
      email: user.email,
      phone: user.student?.phone || '',
      date_of_birth: user.student?.date_of_birth || '',
      gender: user.student?.gender || '',
      address: user.student?.address || ''
    });
  }

  /**
   * Toggle edit mode
   */
  toggleEditMode(): void {
    const newEditMode = !this.isEditMode();
    this.isEditMode.set(newEditMode);

    if (newEditMode) {
      this.profileForm.enable();
      // Email không được sửa
      this.profileForm.get('email')?.disable();
    } else {
      this.profileForm.disable();
      // Reset form về giá trị ban đầu
      const user = this.currentUser();
      if (user) {
        this.populateForm(user);
      }
    }
  }

  /**
   * Save profile changes
   */
  saveProfile(): void {
    if (this.profileForm.invalid) {
      this.showMessage('Vui lòng kiểm tra lại thông tin', 'warn');
      return;
    }

    this.isSaving.set(true);
    const formData = this.profileForm.getRawValue();

    // Prepare data for API (exclude email)
    const updateData = {
      full_name: formData.full_name,
      phone: formData.phone || null,
      date_of_birth: formData.date_of_birth || null,
      gender: formData.gender || null,
      address: formData.address || null
    };

    // Call API to update profile
    this.profileService.updateProfile(updateData).subscribe({
      next: (response: any) => {
        if (response.success) {
          this.showMessage('Cập nhật hồ sơ thành công!', 'success');
          this.isEditMode.set(false);
          this.profileForm.disable();
          
          // Refresh profile data
          this.loadUserProfile();
        } else {
          this.showMessage(response.message || 'Cập nhật thất bại', 'error');
        }
        this.isSaving.set(false);
      },
      error: (error: any) => {
        console.error('Update profile error:', error);
        this.showMessage(error.error?.message || 'Không thể cập nhật hồ sơ', 'error');
        this.isSaving.set(false);
      }
    });
  }

  /**
   * Handle photo file selection
   */
  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];

      // Validate file type
      if (!file.type.match(/image\/(jpeg|jpg|png|gif)/)) {
        this.showMessage('Chỉ chấp nhận file ảnh (JPG, PNG, GIF)', 'warn');
        return;
      }

      // Validate file size (max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        this.showMessage('Kích thước ảnh không được vượt quá 2MB', 'warn');
        return;
      }

      this.selectedPhotoFile = file;

      // Preview image
      const reader = new FileReader();
      reader.onload = (e) => {
        this.photoPreview.set(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  }

  /**
   * Upload avatar to server
   */
  uploadAvatar(): void {
    if (!this.selectedPhotoFile) {
      this.showMessage('Vui lòng chọn ảnh trước', 'warn');
      return;
    }

    this.isUploadingPhoto.set(true);

    // Call API to upload avatar
    this.profileService.uploadAvatar(this.selectedPhotoFile).subscribe({
      next: (response: any) => {
        if (response.success) {
          this.showMessage('Cập nhật ảnh đại diện thành công!', 'success');
          
          // Update photo preview with URL from response
          if (response.data?.photo_url) {
            // Backend returns: /uploads/avatars/filename.jpg
            const backendUrl = environment.apiUrl.replace('/api', '');
            this.photoPreview.set(backendUrl + response.data.photo_url);
          }
          
          this.selectedPhotoFile = null;
          
          // Refresh profile to get updated photo URL
          this.loadUserProfile();
        } else {
          this.showMessage(response.message || 'Upload ảnh thất bại', 'error');
        }
        this.isUploadingPhoto.set(false);
      },
      error: (error: any) => {
        console.error('Upload avatar error:', error);
        this.showMessage(error.error?.message || 'Không thể upload ảnh', 'error');
        this.isUploadingPhoto.set(false);
      }
    });
  }

  /**
   * Open change password dialog
   */
  openChangePasswordDialog(): void {
    const dialogRef = this.dialog.open(ChangePasswordDialogComponent, {
      width: '500px',
      disableClose: false,
      autoFocus: true
    });

    dialogRef.afterClosed().subscribe((result: any) => {
      if (result) {
        this.changePassword(result.current_password, result.new_password);
      }
    });
  }

  /**
   * Change password
   */
  changePassword(currentPassword: string, newPassword: string): void {
    this.isSaving.set(true);

    // Call API to change password
    this.profileService.changePassword({
      old_password: currentPassword,  // Backend expects 'old_password'
      new_password: newPassword
    }).subscribe({
      next: (response: any) => {
        if (response.success) {
          this.showMessage('Đổi mật khẩu thành công!', 'success');
        } else {
          this.showMessage(response.message || 'Đổi mật khẩu thất bại', 'error');
        }
        this.isSaving.set(false);
      },
      error: (error: any) => {
        console.error('Change password error:', error);
        this.showMessage(error.error?.message || 'Không thể đổi mật khẩu', 'error');
        this.isSaving.set(false);
      }
    });
  }

  /**
   * Get user initials for avatar fallback
   */
  getUserInitials(): string {
    const user = this.currentUser();
    if (!user?.full_name) return 'SV';
    const names = user.full_name.split(' ');
    return names[names.length - 1].charAt(0).toUpperCase();
  }

  /**
   * Get photo URL with fallback
   */
  getPhotoUrl(): string {
    return this.photoPreview() || '/assets/images/default-avatar.svg';
  }

  /**
   * Calculate current year level
   */
  getYearLevel(): number {
    const user = this.currentUser();
    if (!user?.student?.enrollment_year) return 0;
    
    const currentYear = new Date().getFullYear();
    const academicYear = new Date().getMonth() >= 8 ? currentYear : currentYear - 1;
    return Math.min(academicYear - user.student.enrollment_year + 1, 4);
  }

  /**
   * Show snackbar message
   */
  private showMessage(message: string, type: 'success' | 'error' | 'warn' | 'info'): void {
    this.snackBar.open(message, 'Đóng', {
      duration: 3000,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: [`snackbar-${type}`]
    });
  }
}

