import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSelectModule } from '@angular/material/select';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTabsModule } from '@angular/material/tabs';

import { AuthService } from '@core/services/auth.service';
import { User } from '@shared/models/user.model';

/**
 * Settings Component
 * 
 * Trang cài đặt tài khoản với các tab:
 * - Account: Đổi mật khẩu
 * - Preferences: Giao diện, ngôn ngữ, thông báo
 */
@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSlideToggleModule,
    MatSelectModule,
    MatDividerModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatTabsModule
  ],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss']
})
export class SettingsComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private snackBar = inject(MatSnackBar);

  // Signals
  currentUser = signal<User | null>(null);
  isChangingPassword = signal<boolean>(false);
  isSavingPreferences = signal<boolean>(false);

  // Forms
  passwordForm: FormGroup;
  preferencesForm: FormGroup;

  // Password visibility
  hideCurrentPassword = true;
  hideNewPassword = true;
  hideConfirmPassword = true;

  constructor() {
    // Password Form
    this.passwordForm = this.fb.group({
      currentPassword: ['', [Validators.required, Validators.minLength(6)]],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, {
      validators: this.passwordMatchValidator
    });

    // Preferences Form
    this.preferencesForm = this.fb.group({
      theme: ['light'],
      language: ['vi'],
      emailNotifications: [true],
      pushNotifications: [false],
      newsNotifications: [true],
      chatHistory: [true]
    });
  }

  ngOnInit(): void {
    this.loadCurrentUser();
    this.loadPreferences();
  }

  /**
   * Custom validator: Password and Confirm Password must match
   */
  private passwordMatchValidator(group: FormGroup): { [key: string]: boolean } | null {
    const newPassword = group.get('newPassword')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;
    
    if (newPassword !== confirmPassword) {
      group.get('confirmPassword')?.setErrors({ mismatch: true });
      return { mismatch: true };
    }
    
    return null;
  }

  /**
   * Load current user
   */
  private loadCurrentUser(): void {
    const user = this.authService.getCurrentUser();
    this.currentUser.set(user);
  }

  /**
   * Load preferences from localStorage
   */
  private loadPreferences(): void {
    const saved = localStorage.getItem('user_preferences');
    if (saved) {
      try {
        const preferences = JSON.parse(saved);
        this.preferencesForm.patchValue(preferences);
      } catch (error) {
        console.error('Error loading preferences:', error);
      }
    }
  }

  /**
   * Change password
   */
  async changePassword(): Promise<void> {
    if (this.passwordForm.invalid) {
      return;
    }

    const { currentPassword, newPassword } = this.passwordForm.value;
    
    this.isChangingPassword.set(true);

    try {
      // Call API to change password
      // const response = await this.authService.changePassword(currentPassword, newPassword).toPromise();
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));

      this.snackBar.open('Đổi mật khẩu thành công!', 'Đóng', { 
        duration: 3000,
        panelClass: ['success-snackbar']
      });

      this.passwordForm.reset();
    } catch (error: any) {
      console.error('Error changing password:', error);
      this.snackBar.open(
        error.error?.message || 'Không thể đổi mật khẩu. Vui lòng kiểm tra lại mật khẩu hiện tại.',
        'Đóng',
        { duration: 5000 }
      );
    } finally {
      this.isChangingPassword.set(false);
    }
  }

  /**
   * Save preferences
   */
  savePreferences(): void {
    this.isSavingPreferences.set(true);

    try {
      const preferences = this.preferencesForm.value;
      localStorage.setItem('user_preferences', JSON.stringify(preferences));

      // Apply theme
      this.applyTheme(preferences.theme);

      setTimeout(() => {
        this.snackBar.open('Đã lưu cài đặt', 'Đóng', { 
          duration: 3000,
          panelClass: ['success-snackbar']
        });
        this.isSavingPreferences.set(false);
      }, 500);
    } catch (error) {
      console.error('Error saving preferences:', error);
      this.snackBar.open('Không thể lưu cài đặt', 'Đóng', { duration: 3000 });
      this.isSavingPreferences.set(false);
    }
  }

  /**
   * Apply theme
   */
  private applyTheme(theme: string): void {
    // TODO: Implement theme switching
    if (theme === 'dark') {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }
  }

  /**
   * Reset preferences to default
   */
  resetPreferences(): void {
    if (confirm('Bạn có chắc chắn muốn đặt lại cài đặt về mặc định?')) {
      this.preferencesForm.reset({
        theme: 'light',
        language: 'vi',
        emailNotifications: true,
        pushNotifications: false,
        newsNotifications: true,
        chatHistory: true
      });
      
      this.savePreferences();
    }
  }

  /**
   * Get password strength
   */
  getPasswordStrength(password: string): { strength: string; color: string; percentage: number } {
    if (!password) {
      return { strength: '', color: '', percentage: 0 };
    }

    let score = 0;
    
    // Length
    if (password.length >= 6) score++;
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;

    // Contains lowercase
    if (/[a-z]/.test(password)) score++;

    // Contains uppercase
    if (/[A-Z]/.test(password)) score++;

    // Contains numbers
    if (/[0-9]/.test(password)) score++;

    // Contains special characters
    if (/[^a-zA-Z0-9]/.test(password)) score++;

    if (score <= 2) {
      return { strength: 'Yếu', color: 'warn', percentage: 33 };
    } else if (score <= 4) {
      return { strength: 'Trung bình', color: 'accent', percentage: 66 };
    } else {
      return { strength: 'Mạnh', color: 'primary', percentage: 100 };
    }
  }
}
