import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { ToastrService } from 'ngx-toastr';

import { ProgramService } from '@core/services/program.service';
import { Program, CreateProgramDTO, UpdateProgramDTO } from '@shared/models/program.model';

@Component({
  selector: 'app-program-form-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule
  ],
  templateUrl: './program-form-dialog.component.html',
  styleUrls: ['./program-form-dialog.component.scss']
})
export class ProgramFormDialogComponent implements OnInit {
  programForm!: FormGroup;
  isEditMode = false;
  isSubmitting = false;

  levels = [
    { value: 'bachelor', label: 'Đại học' },
    { value: 'master', label: 'Thạc sĩ' },
    { value: 'phd', label: 'Tiến sĩ' }
  ];

  statuses = [
    { value: 'active', label: 'Đang hoạt động' },
    { value: 'inactive', label: 'Tạm ngưng' }
  ];

  constructor(
    private fb: FormBuilder,
    private programService: ProgramService,
    private toastr: ToastrService,
    public dialogRef: MatDialogRef<ProgramFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { program?: Program; faculties: any[] }
  ) {}

  ngOnInit(): void {
    this.isEditMode = !!this.data.program;
    this.initForm();
  }

  /**
   * Initialize form
   */
  initForm(): void {
    const program = this.data.program;

    this.programForm = this.fb.group({
      code: [
        program?.code || '',
        [Validators.required, Validators.minLength(2), Validators.maxLength(20)]
      ],
      name: [
        program?.name || '',
        [Validators.required, Validators.minLength(5), Validators.maxLength(200)]
      ],
      faculty_id: [program?.faculty_id || '', Validators.required],
      level: [program?.level || 'bachelor'],
      duration_years: [
        program?.duration_years || 4,
        [Validators.min(1), Validators.max(10)]
      ],
      total_credits: [program?.total_credits || null, [Validators.min(1), Validators.max(300)]],
      description: [program?.description || ''],
      status: [program?.status || 'active']
    });
  }

  /**
   * Get form control for error checking
   */
  get f() {
    return this.programForm.controls;
  }

  /**
   * Submit form
   */
  onSubmit(): void {
    if (this.programForm.invalid) {
      this.programForm.markAllAsTouched();
      return;
    }

    // Use setTimeout to avoid ExpressionChangedAfterItHasBeenCheckedError
    // This ensures change detection runs before isSubmitting is set to true
    setTimeout(() => {
      this.isSubmitting = true;
    });

    if (this.isEditMode) {
      this.updateProgram();
    } else {
      this.createProgram();
    }
  }

  /**
   * Create new program
   */
  createProgram(): void {
    const data: CreateProgramDTO = this.programForm.value;

    this.programService.createProgram(data).subscribe({
      next: (response) => {
        this.isSubmitting = false;
        if (response.success) {
          this.toastr.success('Tạo chương trình đào tạo thành công');
          this.dialogRef.close(true);
        }
      },
      error: (error) => {
        this.isSubmitting = false;
        console.error('Create program error:', error);
        this.toastr.error(
          error.error?.message || 'Không thể tạo chương trình đào tạo'
        );
      }
    });
  }

  /**
   * Update existing program
   */
  updateProgram(): void {
    const data: UpdateProgramDTO = this.programForm.value;

    this.programService.updateProgram(this.data.program!.id, data).subscribe({
      next: (response) => {
        this.isSubmitting = false;
        if (response.success) {
          this.toastr.success('Cập nhật chương trình đào tạo thành công');
          this.dialogRef.close(true);
        }
      },
      error: (error) => {
        this.isSubmitting = false;
        console.error('Update program error:', error);
        this.toastr.error(
          error.error?.message || 'Không thể cập nhật chương trình đào tạo'
        );
      }
    });
  }

  /**
   * Close dialog
   */
  onCancel(): void {
    this.dialogRef.close();
  }
}
