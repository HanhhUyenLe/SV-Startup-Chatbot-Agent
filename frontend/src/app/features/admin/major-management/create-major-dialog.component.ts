import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';

/**
 * Dialog component để tạo ngành học mới
 */
@Component({
  selector: 'app-create-major-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    MatIconModule
  ],
  template: `
    <h2 mat-dialog-title>
      <mat-icon>add_circle</mat-icon>
      Tạo ngành học mới
    </h2>

    <mat-dialog-content>
      <form [formGroup]="createForm" class="create-form">
        
        <!-- Mã ngành -->
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Mã ngành</mat-label>
          <input matInput formControlName="code" placeholder="VD: 7480201">
          <mat-icon matPrefix>pin</mat-icon>
          @if (createForm.get('code')?.hasError('required')) {
            <mat-error>Mã ngành là bắt buộc</mat-error>
          }
          @if (createForm.get('code')?.hasError('maxlength')) {
            <mat-error>Mã ngành tối đa 20 ký tự</mat-error>
          }
        </mat-form-field>

        <!-- Tên ngành -->
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Tên ngành</mat-label>
          <input matInput formControlName="major_name" placeholder="VD: Công nghệ Thông tin">
          <mat-icon matPrefix>school</mat-icon>
          @if (createForm.get('major_name')?.hasError('required')) {
            <mat-error>Tên ngành là bắt buộc</mat-error>
          }
          @if (createForm.get('major_name')?.hasError('minlength')) {
            <mat-error>Tên ngành phải có ít nhất 3 ký tự</mat-error>
          }
        </mat-form-field>

        <!-- Mô tả -->
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Mô tả ngành</mat-label>
          <textarea matInput 
                    formControlName="description" 
                    rows="3"
                    placeholder="Nhập mô tả chi tiết về ngành học..."></textarea>
          <mat-icon matPrefix>description</mat-icon>
        </mat-form-field>

        <!-- Loại bằng -->
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Loại bằng</mat-label>
          <mat-select formControlName="degree_type">
            <mat-option value="bachelor">Cử nhân</mat-option>
            <mat-option value="master">Thạc sĩ</mat-option>
            <mat-option value="doctor">Tiến sĩ</mat-option>
          </mat-select>
          <mat-icon matPrefix>emoji_events</mat-icon>
          @if (createForm.get('degree_type')?.hasError('required')) {
            <mat-error>Vui lòng chọn loại bằng</mat-error>
          }
        </mat-form-field>

        <!-- Thời gian đào tạo -->
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Thời gian đào tạo (năm)</mat-label>
          <input matInput 
                 type="number" 
                 formControlName="duration" 
                 placeholder="VD: 4"
                 min="1"
                 max="10">
          <mat-icon matPrefix>access_time</mat-icon>
          @if (createForm.get('duration')?.hasError('required')) {
            <mat-error>Thời gian đào tạo là bắt buộc</mat-error>
          }
          @if (createForm.get('duration')?.hasError('min')) {
            <mat-error>Thời gian đào tạo ít nhất 1 năm</mat-error>
          }
          @if (createForm.get('duration')?.hasError('max')) {
            <mat-error>Thời gian đào tạo tối đa 10 năm</mat-error>
          }
        </mat-form-field>

        <!-- Trạng thái -->
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Trạng thái</mat-label>
          <mat-select formControlName="status">
            <mat-option value="active">Đang hoạt động</mat-option>
            <mat-option value="inactive">Ngừng hoạt động</mat-option>
          </mat-select>
          <mat-icon matPrefix>toggle_on</mat-icon>
        </mat-form-field>

      </form>

      <div class="info-box">
        <mat-icon>info</mat-icon>
        <p>
          Lưu ý: Mã ngành phải là duy nhất trong hệ thống. 
          Bạn có thể tham khảo mã ngành theo chuẩn Bộ Giáo dục.
        </p>
      </div>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">
        <mat-icon>close</mat-icon>
        Hủy
      </button>
      <button mat-raised-button 
              color="primary" 
              (click)="onCreate()"
              [disabled]="createForm.invalid || isCreating">
        @if (isCreating) {
          <mat-spinner diameter="20"></mat-spinner>
        } @else {
          <mat-icon>add</mat-icon>
        }
        Tạo ngành
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    :host {
      display: block;
    }

    mat-dialog-content {
      min-width: 500px;
      max-width: 600px;
      padding: 20px;
    }

    .create-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .full-width {
      width: 100%;
    }

    mat-dialog-title {
      display: flex;
      align-items: center;
      gap: 8px;
      color: #1976d2;
    }

    mat-dialog-actions {
      padding: 16px 24px;
      gap: 12px;
    }

    mat-spinner {
      display: inline-block;
      margin-right: 8px;
    }

    button {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    mat-icon[matPrefix] {
      color: rgba(0, 0, 0, 0.54);
      margin-right: 8px;
    }

    .info-box {
      margin-top: 16px;
      padding: 12px;
      background-color: #e3f2fd;
      border-left: 4px solid #2196f3;
      border-radius: 4px;
      display: flex;
      gap: 12px;
      align-items: flex-start;
    }

    .info-box mat-icon {
      color: #2196f3;
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    .info-box p {
      margin: 0;
      font-size: 14px;
      color: #0d47a1;
      line-height: 1.5;
    }
  `]
})
export class CreateMajorDialogComponent {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<CreateMajorDialogComponent>);

  createForm: FormGroup;
  isCreating = false;

  constructor() {
    // Initialize form with default values
    this.createForm = this.fb.group({
      code: ['', [Validators.required, Validators.maxLength(20)]],
      major_name: ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
      degree_type: ['bachelor', Validators.required],
      duration: [4, [Validators.required, Validators.min(1), Validators.max(10)]],
      status: ['active']
    });
  }

  /**
   * Handle cancel action
   */
  onCancel(): void {
    this.dialogRef.close();
  }

  /**
   * Handle create action
   */
  onCreate(): void {
    if (this.createForm.valid) {
      this.isCreating = true;
      
      // Return the form data
      this.dialogRef.close({
        action: 'create',
        data: this.createForm.value
      });
    }
  }
}
