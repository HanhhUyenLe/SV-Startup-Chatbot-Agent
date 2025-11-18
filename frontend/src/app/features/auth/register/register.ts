import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatStepperModule } from '@angular/material/stepper';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@core/services';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatStepperModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatCheckboxModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './register.html',
  styleUrl: './register.scss'
})
export class Register {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private toastr = inject(ToastrService);

  // Signals
  isLoading = signal(false);
  hidePassword = signal(true);
  hideConfirmPassword = signal(true);

  // Step 1: Thông tin cơ bản
  basicInfoForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    full_name: ['', [Validators.required, Validators.minLength(3)]],
    student_code: ['', [Validators.required, Validators.pattern(/^[A-Z0-9]{5,20}$/)]]
  });

  // Step 2: Mật khẩu
  passwordForm: FormGroup = this.fb.group({
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', [Validators.required]]
  }, { validators: this.passwordMatchValidator });

  // Step 3: Thông tin bổ sung (optional)
  additionalInfoForm: FormGroup = this.fb.group({
    phone: ['', [Validators.pattern(/^[0-9]{10,11}$/)]],
    address: [''],
    acceptTerms: [false, [Validators.requiredTrue]]
  });

  /**
   * Custom validator: Kiểm tra password match
   */
  private passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');

    if (!password || !confirmPassword) {
      return null;
    }

    return password.value === confirmPassword.value ? null : { passwordMismatch: true };
  }

  /**
   * Toggle password visibility
   */
  togglePasswordVisibility(field: 'password' | 'confirmPassword'): void {
    if (field === 'password') {
      this.hidePassword.update(v => !v);
    } else {
      this.hideConfirmPassword.update(v => !v);
    }
  }

  /**
   * Submit registration
   */
  onSubmit(): void {
    if (this.basicInfoForm.invalid || this.passwordForm.invalid || this.additionalInfoForm.invalid) {
      this.toastr.error('Vui lòng điền đầy đủ thông tin', 'Lỗi');
      return;
    }

    this.isLoading.set(true);

    // Merge all form data
    const registerData = {
      ...this.basicInfoForm.value,
      ...this.passwordForm.value,
      ...this.additionalInfoForm.value
    };

    // Remove confirmPassword and acceptTerms
    delete registerData.confirmPassword;
    delete registerData.acceptTerms;

    this.authService.register(registerData).subscribe({
      next: (response) => {
        if (response.success) {
          this.toastr.success('Đăng ký thành công! Đang chuyển hướng...', 'Thành công');
          
          // Redirect to student home sau 1.5s
          setTimeout(() => {
            this.router.navigate(['/student/home']);
          }, 1500);
        } else {
          this.toastr.error(response.message || 'Đăng ký thất bại', 'Lỗi');
        }
        this.isLoading.set(false);
      },
      error: (error) => {
        this.toastr.error(error.message || 'Đã xảy ra lỗi. Vui lòng thử lại.', 'Lỗi');
        this.isLoading.set(false);
      }
    });
  }

  /**
   * Navigate to login
   */
  goToLogin(): void {
    this.router.navigate(['/auth/login']);
  }
}
