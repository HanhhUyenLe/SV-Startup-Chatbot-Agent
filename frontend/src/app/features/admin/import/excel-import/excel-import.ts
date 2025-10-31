import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatRadioModule } from '@angular/material/radio';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ToastrService } from 'ngx-toastr';

import { StudentService } from '@core/services/student.service';

@Component({
  selector: 'app-excel-import',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatRadioModule,
    MatCheckboxModule,
    MatTableModule,
    MatChipsModule,
    MatDividerModule,
    MatTooltipModule
  ],
  templateUrl: './excel-import.html',
  styleUrls: ['./excel-import.scss']
})
export class ExcelImport {
  selectedFile: File | null = null;
  importMode = signal<'validate' | 'import'>('validate');
  skipErrors = signal(false);
  isUploading = signal(false);
  uploadProgress = signal(0);
  
  // Results
  importResult = signal<any | null>(null);
  hasErrors = signal(false);
  
  displayedColumns = ['row', 'field', 'value', 'error'];

  constructor(
    private studentService: StudentService,
    private toastr: ToastrService
  ) {}

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      const validTypes = [
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        '.xls',
        '.xlsx'
      ];
      
      const fileExt = file.name.split('.').pop()?.toLowerCase();
      if (fileExt !== 'xls' && fileExt !== 'xlsx') {
        this.toastr.error('Vui lòng chọn file Excel (.xls hoặc .xlsx)', 'Lỗi');
        return;
      }

      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        this.toastr.error('Kích thước file không được vượt quá 10MB', 'Lỗi');
        return;
      }

      this.selectedFile = file;
      this.importResult.set(null);
      this.hasErrors.set(false);
    }
  }

  clearFile(): void {
    this.selectedFile = null;
    this.importResult.set(null);
    this.hasErrors.set(false);
  }

  uploadFile(): void {
    if (!this.selectedFile) {
      this.toastr.warning('Vui lòng chọn file Excel', 'Thông báo');
      return;
    }

    this.isUploading.set(true);
    this.uploadProgress.set(0);

    const formData = new FormData();
    formData.append('file', this.selectedFile);

    // Simulate progress
    const progressInterval = setInterval(() => {
      const currentProgress = this.uploadProgress();
      if (currentProgress < 90) {
        this.uploadProgress.set(currentProgress + 10);
      }
    }, 200);

    this.studentService.importStudents(
      this.selectedFile,
      this.importMode(),
      this.skipErrors()
    ).subscribe({
      next: (response: any) => {
        clearInterval(progressInterval);
        this.uploadProgress.set(100);
        
        if (response.success) {
          this.importResult.set(response.data);
          
          // Check if there are errors
          if (response.data.errors && response.data.errors.length > 0) {
            this.hasErrors.set(true);
            this.toastr.warning(
              `Tìm thấy ${response.data.errors.length} lỗi`,
              'Cảnh báo'
            );
          } else {
            this.toastr.success(
              `${this.importMode() === 'validate' ? 'Kiểm tra' : 'Import'} thành công`,
              'Thành công'
            );
          }
        }
        
        this.isUploading.set(false);
      },
      error: (error: any) => {
        clearInterval(progressInterval);
        console.error('Import failed:', error);
        this.toastr.error('Không thể import file', 'Lỗi');
        this.isUploading.set(false);
        this.uploadProgress.set(0);
      }
    });
  }

  downloadTemplate(): void {
    // TODO: Implement download template
    this.toastr.info('Tính năng đang phát triển', 'Thông báo');
  }

  exportErrors(): void {
    // TODO: Implement export errors
    this.toastr.info('Tính năng đang phát triển', 'Thông báo');
  }

  goBack(): void {
    window.history.back();
  }

  getStatusIcon(): string {
    const result = this.importResult();
    if (!result) return 'upload_file';
    
    if (this.hasErrors()) return 'warning';
    return 'check_circle';
  }

  getStatusColor(): string {
    const result = this.importResult();
    if (!result) return '';
    
    if (this.hasErrors()) return 'warn';
    return 'primary';
  }
}

