import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

/**
 * Change Password Dialog Component
 * 
 * Dialog để đổi mật khẩu sinh viên
 */
@Component({
  selector: 'app-change-password-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="change-password-dialog">
      <h2 mat-dialog-title>
        <mat-icon>lock</mat-icon>
        Đổi mật khẩu
      </h2>

      <mat-dialog-content>
        <form [formGroup]="passwordForm" class="password-form">
          
          <!-- Current Password -->
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Mật khẩu hiện tại</mat-label>
            <input
              matInput
              [type]="hideCurrentPassword() ? 'password' : 'text'"
              formControlName="current_password"
              autocomplete="current-password"
            />
            <mat-icon matPrefix>lock</mat-icon>
            <button
              mat-icon-button
              matSuffix
              type="button"
              (click)="hideCurrentPassword.set(!hideCurrentPassword())"
            >
              <mat-icon>{{ hideCurrentPassword() ? 'visibility' : 'visibility_off' }}</mat-icon>
            </button>
            @if (passwordForm.get('current_password')?.hasError('required')) {
              <mat-error>Vui lòng nhập mật khẩu hiện tại</mat-error>
            }
          </mat-form-field>

          <!-- New Password -->
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Mật khẩu mới</mat-label>
            <input
              matInput
              [type]="hideNewPassword() ? 'password' : 'text'"
              formControlName="new_password"
              autocomplete="new-password"
            />
            <mat-icon matPrefix>vpn_key</mat-icon>
            <button
              mat-icon-button
              matSuffix
              type="button"
              (click)="hideNewPassword.set(!hideNewPassword())"
            >
              <mat-icon>{{ hideNewPassword() ? 'visibility' : 'visibility_off' }}</mat-icon>
            </button>
            @if (passwordForm.get('new_password')?.hasError('required')) {
              <mat-error>Vui lòng nhập mật khẩu mới</mat-error>
            }
            @if (passwordForm.get('new_password')?.hasError('minlength')) {
              <mat-error>Mật khẩu phải có ít nhất 6 ký tự</mat-error>
            }
            <mat-hint>Tối thiểu 6 ký tự</mat-hint>
          </mat-form-field>

          <!-- Confirm Password -->
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Xác nhận mật khẩu mới</mat-label>
            <input
              matInput
              [type]="hideConfirmPassword() ? 'password' : 'text'"
              formControlName="confirm_password"
              autocomplete="new-password"
            />
            <mat-icon matPrefix>check_circle</mat-icon>
            <button
              mat-icon-button
              matSuffix
              type="button"
              (click)="hideConfirmPassword.set(!hideConfirmPassword())"
            >
              <mat-icon>{{ hideConfirmPassword() ? 'visibility' : 'visibility_off' }}</mat-icon>
            </button>
            @if (passwordForm.get('confirm_password')?.hasError('required')) {
              <mat-error>Vui lòng xác nhận mật khẩu mới</mat-error>
            }
            @if (passwordForm.hasError('passwordMismatch') && passwordForm.get('confirm_password')?.touched) {
              <mat-error>Mật khẩu xác nhận không khớp</mat-error>
            }
          </mat-form-field>

          <!-- Password Requirements -->
          <div class="password-requirements">
            <mat-icon>info</mat-icon>
            <div>
              <p><strong>Yêu cầu mật khẩu:</strong></p>
              <ul>
                <li>Ít nhất 6 ký tự</li>
                <li>Nên kết hợp chữ và số</li>
                <li>Không nên sử dụng mật khẩu đơn giản</li>
              </ul>
            </div>
          </div>

        </form>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button (click)="onCancel()" [disabled]="isSaving()">
          Hủy
        </button>
        <button
          mat-raised-button
          color="primary"
          (click)="onSubmit()"
          [disabled]="passwordForm.invalid || isSaving()"
        >
          @if (isSaving()) {
            <mat-spinner diameter="20"></mat-spinner>
          } @else {
            <mat-icon>save</mat-icon>
          }
          Đổi mật khẩu
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .change-password-dialog {
      width: 500px;
      max-width: 90vw;
    }

    h2[mat-dialog-title] {
      display: flex;
      align-items: center;
      gap: 12px;
      margin: 0 0 16px 0;
      color: #1976d2;

      mat-icon {
        font-size: 28px;
        width: 28px;
        height: 28px;
      }
    }

    mat-dialog-content {
      padding: 0 24px 24px 24px;
      margin: 0;
    }

    .password-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .full-width {
      width: 100%;
    }

    .password-requirements {
      display: flex;
      gap: 12px;
      padding: 16px;
      background: #e3f2fd;
      border-radius: 8px;
      border-left: 4px solid #1976d2;

      mat-icon {
        color: #1976d2;
        margin-top: 2px;
      }

      p {
        margin: 0 0 8px 0;
        font-weight: 500;
      }

      ul {
        margin: 0;
        padding-left: 20px;

        li {
          font-size: 14px;
          color: #666;
          margin-bottom: 4px;
        }
      }
    }

    mat-dialog-actions {
      padding: 16px 24px;
      margin: 0;

      button {
        margin-left: 8px;

        mat-spinner {
          display: inline-block;
          margin-right: 8px;
        }
      }
    }
  `]
})
export class ChangePasswordDialogComponent {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<ChangePasswordDialogComponent>);

  // Signals
  isSaving = signal<boolean>(false);
  hideCurrentPassword = signal<boolean>(true);
  hideNewPassword = signal<boolean>(true);
  hideConfirmPassword = signal<boolean>(true);

  // Password form
  passwordForm: FormGroup;

  constructor() {
    this.passwordForm = this.fb.group({
      current_password: ['', [Validators.required, Validators.minLength(6)]],
      new_password: ['', [Validators.required, Validators.minLength(6)]],
      confirm_password: ['', [Validators.required]]
    }, {
      validators: this.passwordMatchValidator
    });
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
   * Submit password change
   */
  onSubmit(): void {
    if (this.passwordForm.invalid) {
      return;
    }

    const { current_password, new_password } = this.passwordForm.value;
    this.dialogRef.close({ current_password, new_password });
  }

  /**
   * Cancel dialog
   */
  onCancel(): void {
    this.dialogRef.close(null);
  }
}
