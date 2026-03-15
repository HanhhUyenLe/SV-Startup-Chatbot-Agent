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
      <div class="dialog-hero">
        <div class="hero-icon">
          <mat-icon>lock_reset</mat-icon>
        </div>
        <div class="hero-text">
          <p class="eyebrow">Bảo mật tài khoản</p>
          <h2>Đổi mật khẩu</h2>
          <span>Thiết lập mật khẩu mới an toàn hơn</span>
        </div>
      </div>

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
          <div class="two-col">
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
          </div>

          <!-- Password Requirements -->
          <div class="password-requirements">
            <div class="req-icon">
              <mat-icon>shield</mat-icon>
            </div>
            <div>
              <p><strong>Yêu cầu mật khẩu</strong></p>
              <ul>
                <li>Ít nhất 6 ký tự</li>
                <li>Nên kết hợp chữ hoa, chữ thường và số</li>
                <li>Tránh mật khẩu dễ đoán (123456, qwerty...)</li>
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
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .dialog-hero {
      display: grid;
      grid-template-columns: auto 1fr;
      gap: 12px;
      align-items: center;
      padding: 12px;
      border-radius: 12px;
      background: linear-gradient(135deg, rgba(33,150,243,0.12), rgba(59,130,246,0.14));
      border: 1px solid rgba(59,130,246,0.2);
    }

    .hero-icon {
      width: 48px;
      height: 48px;
      border-radius: 14px;
      background: #fff;
      display: grid;
      place-items: center;
      box-shadow: 0 8px 20px rgba(59,130,246,0.2);

      mat-icon {
        color: #1e88e5;
        font-size: 28px;
      }
    }

    .hero-text .eyebrow {
      margin: 0;
      font-size: 12px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #1e88e5;
      font-weight: 700;
    }

    .hero-text h2 {
      margin: 4px 0;
      font-weight: 800;
      color: #0f172a;
    }

    .hero-text span {
      color: #475569;
      font-size: 14px;
    }

    mat-dialog-content {
      padding: 0 0 8px 0;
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

    .two-col {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 12px;
    }

    .password-requirements {
      display: flex;
      gap: 12px;
      padding: 14px;
      background: #f1f5f9;
      border-radius: 10px;
      border: 1px dashed rgba(15, 23, 42, 0.12);
      align-items: flex-start;

      .req-icon {
        width: 38px;
        height: 38px;
        border-radius: 10px;
        background: #e0f2fe;
        display: grid;
        place-items: center;

        mat-icon {
          color: #0284c7;
        }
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
      padding: 12px 0 0 0;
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
