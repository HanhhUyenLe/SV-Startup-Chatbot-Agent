import { Component, Inject, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';

/**
 * Dialog component để chỉnh sửa thông tin ngành học
 */
@Component({
  selector: 'app-edit-major-dialog',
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
      <mat-icon>edit</mat-icon>
      Chỉnh sửa ngành học
    </h2>

    <mat-dialog-content>
      <form [formGroup]="editForm" class="edit-form">
        
        <!-- Mã ngành -->
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Mã ngành</mat-label>
          <input matInput formControlName="code" placeholder="VD: 7480201">
          <mat-icon matPrefix>pin</mat-icon>
          @if (editForm.get('code')?.hasError('required')) {
            <mat-error>Mã ngành là bắt buộc</mat-error>
          }
          @if (editForm.get('code')?.hasError('maxlength')) {
            <mat-error>Mã ngành tối đa 20 ký tự</mat-error>
          }
        </mat-form-field>

        <!-- Tên ngành -->
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Tên ngành</mat-label>
          <input matInput formControlName="major_name" placeholder="VD: Công nghệ Thông tin">
          <mat-icon matPrefix>school</mat-icon>
          @if (editForm.get('major_name')?.hasError('required')) {
            <mat-error>Tên ngành là bắt buộc</mat-error>
          }
          @if (editForm.get('major_name')?.hasError('minlength')) {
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
          @if (editForm.get('degree_type')?.hasError('required')) {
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
          @if (editForm.get('duration')?.hasError('required')) {
            <mat-error>Thời gian đào tạo là bắt buộc</mat-error>
          }
          @if (editForm.get('duration')?.hasError('min')) {
            <mat-error>Thời gian đào tạo ít nhất 1 năm</mat-error>
          }
          @if (editForm.get('duration')?.hasError('max')) {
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
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">
        <mat-icon>close</mat-icon>
        Hủy
      </button>
      <button mat-raised-button 
              color="primary" 
              (click)="onSave()"
              [disabled]="editForm.invalid || isSaving">
        @if (isSaving) {
          <mat-spinner diameter="20"></mat-spinner>
        } @else {
          <mat-icon>save</mat-icon>
        }
        Lưu thay đổi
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

    .edit-form {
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
  `]
})
export class EditMajorDialogComponent {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<EditMajorDialogComponent>);

  editForm: FormGroup;
  isSaving = false;

  constructor(@Inject(MAT_DIALOG_DATA) public data: any) {
    // Initialize form with existing major data
    this.editForm = this.fb.group({
      code: [data.major.code, [Validators.required, Validators.maxLength(20)]],
      major_name: [data.major.major_name, [Validators.required, Validators.minLength(3)]],
      description: [data.major.description || ''],
      degree_type: [data.major.degree_type, Validators.required],
      duration: [data.major.duration, [Validators.required, Validators.min(1), Validators.max(10)]],
      status: [data.major.status || 'active']
    });
  }

  /**
   * Handle cancel action
   */
  onCancel(): void {
    this.dialogRef.close();
  }

  /**
   * Handle save action
   */
  onSave(): void {
    if (this.editForm.valid) {
      this.isSaving = true;
      
      // Return the form data
      this.dialogRef.close({
        action: 'save',
        data: this.editForm.value
      });
    }
  }
}
