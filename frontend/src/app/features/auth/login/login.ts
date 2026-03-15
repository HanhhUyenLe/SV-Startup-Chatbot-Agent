import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CommonModule } from '@angular/common';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@core/services';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTooltipModule
  ],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private toastr = inject(ToastrService);

  // Signals for reactive state
  isLoading = signal(false);
  hidePassword = signal(true);
  errorMessage = signal('');

  // Reactive form
  loginForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  /**
   * Xử lý submit form login
   */
  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    const credentials = this.loginForm.value;

    this.authService.login(credentials).subscribe({
      next: (response) => {
        if (response.success) {
          this.toastr.success('Đăng nhập thành công!', 'Thành công');
          
          // Redirect based on user role
          const user = this.authService.getCurrentUser();
          if (user?.role === 'admin') {
            this.router.navigate(['/admin/students']);
          } else if (user?.role === 'instructor') {
            this.router.navigate(['/instructor/dashboard']);
          } else {
            this.router.navigate(['/student/home']);
          }
        } else {
          const errorMsg = response.message || 'Đăng nhập thất bại';
          this.errorMessage.set(errorMsg);
          this.toastr.error(errorMsg, 'Lỗi');
        }
        this.isLoading.set(false);
      },
      error: (error) => {
        const errorMsg = error.message || 'Đã xảy ra lỗi. Vui lòng thử lại.';
        this.errorMessage.set(errorMsg);
        this.toastr.error(errorMsg, 'Lỗi');
        this.isLoading.set(false);
      }
    });
  }

  /**
   * Toggle hiển thị password
   */
  togglePasswordVisibility(): void {
    this.hidePassword.update(value => !value);
  }

  /**
   * Navigate to register page - DISABLED
   * Self-registration is disabled. Accounts created by admin only.
   */
  // goToRegister(): void {
  //   this.router.navigate(['/auth/register']);
  // }
}
