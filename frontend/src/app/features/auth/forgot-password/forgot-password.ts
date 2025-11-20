/**
 * Forgot Password Component
 * Step 1: Enter email to receive OTP
 * Step 2: Enter OTP and new password
 */

import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatStepperModule } from '@angular/material/stepper';
import { HttpClient } from '@angular/common/http';
import { environment } from '@env/environment';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatStepperModule
  ],
  templateUrl: './forgot-password.html',
  styleUrls: ['./forgot-password.scss']
})
export class ForgotPassword {
  emailForm: FormGroup;
  resetForm: FormGroup;
  isLoading = signal(false);
  hidePassword = signal(true);
  currentStep = signal(0); // 0 = email, 1 = OTP + password
  countdown = signal(0);
  private countdownInterval: any;
  
  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    // Step 1: Email form
    this.emailForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });

    // Step 2: OTP + New Password form
    this.resetForm = this.fb.group({
      otp_code: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
      new_password: ['', [Validators.required, Validators.minLength(6)]],
      confirm_password: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  /**
   * Custom validator to check if passwords match
   */
  passwordMatchValidator(group: FormGroup) {
    const password = group.get('new_password')?.value;
    const confirmPassword = group.get('confirm_password')?.value;
    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  /**
   * Step 1: Send OTP to email
   */
  sendOTP(): void {
    if (this.emailForm.invalid) {
      return;
    }

    this.isLoading.set(true);
    const email = this.emailForm.value.email;

    this.http.post<any>(`${environment.apiUrl}/auth/forgot-password`, { email })
      .subscribe({
        next: (response) => {
          this.isLoading.set(false);
          
          if (response.success) {
            this.snackBar.open(
              'Mã OTP đã được gửi đến email của bạn. Vui lòng kiểm tra hộp thư.',
              'Đóng',
              { duration: 5000 }
            );
            
            this.currentStep.set(1);
            this.startCountdown(15 * 60); // 15 minutes
          }
        },
        error: (error) => {
          this.isLoading.set(false);
          const message = error.error?.message || 'Không thể gửi OTP. Vui lòng thử lại';
          this.snackBar.open(message, 'Đóng', { duration: 5000 });
        }
      });
  }

  /**
   * Step 2: Verify OTP and reset password
   */
  resetPassword(): void {
    if (this.resetForm.invalid) {
      return;
    }

    this.isLoading.set(true);
    const email = this.emailForm.value.email;
    const { otp_code, new_password } = this.resetForm.value;

    this.http.post<any>(`${environment.apiUrl}/auth/reset-password-otp`, {
      email,
      otp_code,
      new_password
    }).subscribe({
      next: (response) => {
        this.isLoading.set(false);
        
        if (response.success) {
          this.snackBar.open(
            'Đặt lại mật khẩu thành công! Đang chuyển đến trang đăng nhập...',
            'Đóng',
            { duration: 3000 }
          );
          
          this.stopCountdown();
          
          setTimeout(() => {
            this.router.navigate(['/auth/login']);
          }, 2000);
        }
      },
      error: (error) => {
        this.isLoading.set(false);
        const message = error.error?.message || 'Đặt lại mật khẩu thất bại';
        this.snackBar.open(message, 'Đóng', { duration: 5000 });
      }
    });
  }

  /**
   * Resend OTP
   */
  resendOTP(): void {
    this.resetForm.reset();
    this.sendOTP();
  }

  /**
   * Start countdown timer
   */
  startCountdown(seconds: number): void {
    this.countdown.set(seconds);
    
    this.countdownInterval = setInterval(() => {
      const current = this.countdown();
      if (current > 0) {
        this.countdown.set(current - 1);
      } else {
        this.stopCountdown();
      }
    }, 1000);
  }

  /**
   * Stop countdown timer
   */
  stopCountdown(): void {
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
    }
  }

  /**
   * Format countdown as MM:SS
   */
  get formattedCountdown(): string {
    const total = this.countdown();
    const minutes = Math.floor(total / 60);
    const seconds = total % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }

  /**
   * Back to login
   */
  backToLogin(): void {
    this.stopCountdown();
    this.router.navigate(['/auth/login']);
  }

  ngOnDestroy(): void {
    this.stopCountdown();
  }
}
