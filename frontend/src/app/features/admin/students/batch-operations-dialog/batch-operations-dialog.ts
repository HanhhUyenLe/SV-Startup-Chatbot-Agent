import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { ToastrService } from 'ngx-toastr';
import { Student } from '@shared/models';
import { StudentService } from '@core/services/student.service';

export interface BatchOperationDialogData {
  students: Student[];
  operation: 'update' | 'delete';
}

@Component({
  selector: 'app-batch-operations-dialog',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatIconModule,
    MatProgressBarModule,
    MatChipsModule,
    MatDividerModule
  ],
  templateUrl: './batch-operations-dialog.html',
  styleUrl: './batch-operations-dialog.scss'
})
export class BatchOperationsDialog {
  // Injected services
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<BatchOperationsDialog>);
  private studentService = inject(StudentService);
  private toastr = inject(ToastrService);
  
  // Dialog data
  data = inject<BatchOperationDialogData>(MAT_DIALOG_DATA);
  
  // State signals
  isProcessing = signal(false);
  progress = signal(0);
  showConfirmation = signal(false);
  
  // Form
  updateForm: FormGroup;
  
  // Status options
  statusOptions = [
    { value: 'active', label: 'Đang học' },
    { value: 'inactive', label: 'Tạm dừng' },
    { value: 'graduated', label: 'Đã tốt nghiệp' },
    { value: 'suspended', label: 'Bị đình chỉ' }
  ];

  constructor() {
    // Initialize update form
    this.updateForm = this.fb.group({
      status: [''],
      major_id: [''],
      enrollment_year: ['', [Validators.min(1900), Validators.max(2100)]]
    });
  }

  // Get selected students count
  get selectedCount(): number {
    return this.data.students.length;
  }

  // Get operation title
  get operationTitle(): string {
    return this.data.operation === 'delete' ? 'Xóa sinh viên' : 'Cập nhật sinh viên';
  }

  // Get operation icon
  get operationIcon(): string {
    return this.data.operation === 'delete' ? 'delete' : 'edit';
  }

  // Get operation color
  get operationColor(): string {
    return this.data.operation === 'delete' ? 'warn' : 'primary';
  }

  // Show confirmation step
  proceedToConfirmation(): void {
    // Validate form for update operation
    if (this.data.operation === 'update') {
      // Check if at least one field is filled
      const values = this.updateForm.value;
      const hasValue = values.status || values.major_id || values.enrollment_year;
      
      if (!hasValue) {
        this.toastr.warning('Vui lòng chọn ít nhất một trường để cập nhật', 'Cảnh báo');
        return;
      }
    }
    
    this.showConfirmation.set(true);
  }

  // Go back to form
  backToForm(): void {
    this.showConfirmation.set(false);
  }

  // Execute batch operation
  async executeOperation(): Promise<void> {
    this.isProcessing.set(true);
    this.progress.set(0);

    // Simulate progress
    const progressInterval = setInterval(() => {
      if (this.progress() < 90) {
        this.progress.set(this.progress() + 10);
      }
    }, 150);

    try {
      const studentIds = this.data.students.map(s => s.id);

      if (this.data.operation === 'delete') {
        // Batch delete
        await this.studentService.batchDeleteStudents(studentIds).toPromise();
        
        clearInterval(progressInterval);
        this.progress.set(100);
        
        this.toastr.success(
          `Đã xóa thành công ${this.selectedCount} sinh viên`,
          'Thành công'
        );
        
        // Close dialog with success
        setTimeout(() => {
          this.dialogRef.close({ success: true, count: this.selectedCount });
        }, 500);
        
      } else {
        // Batch update
        const updateData = {
          student_ids: studentIds,
          updates: this.getUpdateValues()
        };
        
        await this.studentService.batchUpdateStudents(updateData).toPromise();
        
        clearInterval(progressInterval);
        this.progress.set(100);
        
        this.toastr.success(
          `Đã cập nhật thành công ${this.selectedCount} sinh viên`,
          'Thành công'
        );
        
        // Close dialog with success
        setTimeout(() => {
          this.dialogRef.close({ success: true, count: this.selectedCount });
        }, 500);
      }
      
    } catch (error: any) {
      clearInterval(progressInterval);
      this.isProcessing.set(false);
      this.progress.set(0);
      
      this.toastr.error(
        error.message || 'Có lỗi xảy ra khi thực hiện thao tác',
        'Lỗi'
      );
    }
  }

  // Get update values (only fields with values)
  private getUpdateValues(): any {
    const values = this.updateForm.value;
    const updates: any = {};
    
    if (values.status) updates.status = values.status;
    if (values.major_id) updates.major_id = values.major_id;
    if (values.enrollment_year) updates.enrollment_year = values.enrollment_year;
    
    return updates;
  }

  // Get update summary
  getUpdateSummary(): string[] {
    const values = this.updateForm.value;
    const summary: string[] = [];
    
    if (values.status) {
      const statusLabel = this.statusOptions.find(s => s.value === values.status)?.label || values.status;
      summary.push(`Trạng thái: ${statusLabel}`);
    }
    if (values.major_id) {
      summary.push(`Ngành học: ${values.major_id}`);
    }
    if (values.enrollment_year) {
      summary.push(`Năm nhập học: ${values.enrollment_year}`);
    }
    
    return summary;
  }

  // Cancel and close dialog
  cancel(): void {
    if (!this.isProcessing()) {
      this.dialogRef.close({ success: false });
    }
  }
}
