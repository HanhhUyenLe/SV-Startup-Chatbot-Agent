import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { HttpClient } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';
import { environment } from '../../../../environments/environment';

/**
 * Batch Update Dialog Component
 * Modal dialog for batch updating selected students
 */
@Component({
  selector: 'app-batch-update-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './batch-update-dialog.html',
  styleUrl: './batch-update-dialog.scss'
})
export class BatchUpdateDialog implements OnInit {
  private apiUrl = environment.apiUrl;
  
  batchForm: FormGroup;
  isSubmitting = false;
  majors: any[] = [];
  
  statusOptions = [
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
    { value: 'graduated', label: 'Graduated' },
    { value: 'suspended', label: 'Suspended' }
  ];

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private toastr: ToastrService,
    public dialogRef: MatDialogRef<BatchUpdateDialog>,
    @Inject(MAT_DIALOG_DATA) public data: { studentIds: number[] }
  ) {
    this.batchForm = this.fb.group({
      major_id: [null],
      status: [null],
      enrollment_year: [null]
    });
  }

  ngOnInit(): void {
    this.loadMajors();
  }

  /**
   * Load available majors for dropdown
   */
  loadMajors(): void {
    const token = localStorage.getItem('token');
    
    this.http.get<any>(`${this.apiUrl}/majors`, {
      headers: { 'Authorization': `Bearer ${token}` }
    }).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.majors = response.data;
        }
      },
      error: (error) => {
        console.error('Failed to load majors:', error);
        this.toastr.error('Failed to load majors');
      }
    });
  }

  /**
   * Submit batch update
   */
  onSubmit(): void {
    if (this.isSubmitting) return;

    // Get only non-null values
    const updates: any = {};
    const formValue = this.batchForm.value;
    
    if (formValue.major_id !== null) {
      updates.major_id = formValue.major_id;
    }
    if (formValue.status !== null) {
      updates.status = formValue.status;
    }
    if (formValue.enrollment_year !== null) {
      updates.enrollment_year = formValue.enrollment_year;
    }

    // Check if at least one field is selected
    if (Object.keys(updates).length === 0) {
      this.toastr.warning('Please select at least one field to update');
      return;
    }

    this.isSubmitting = true;

    const token = localStorage.getItem('token');
    const payload = {
      student_ids: this.data.studentIds,
      updates: updates
    };

    this.http.patch<any>(`${this.apiUrl}/students/batch`, payload, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    }).subscribe({
      next: (response) => {
        this.isSubmitting = false;
        
        if (response.success) {
          this.toastr.success(response.message || 'Students updated successfully!');
          this.dialogRef.close(true); // Close with success result
        } else {
          this.toastr.error(response.message || 'Failed to update students');
        }
      },
      error: (error) => {
        this.isSubmitting = false;
        console.error('Batch update error:', error);
        
        const errorMessage = error.error?.error?.message || 
                            error.error?.message || 
                            'Failed to update students';
        this.toastr.error(errorMessage);
      }
    });
  }

  /**
   * Cancel and close dialog
   */
  onCancel(): void {
    this.dialogRef.close(false);
  }

  /**
   * Get selected count text
   */
  getSelectedCountText(): string {
    const count = this.data.studentIds.length;
    return `${count} student${count > 1 ? 's' : ''} selected`;
  }
}
