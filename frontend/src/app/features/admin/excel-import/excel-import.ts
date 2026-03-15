import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatRadioModule } from '@angular/material/radio';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ToastrService } from 'ngx-toastr';
import { environment } from '../../../../environments/environment';

interface ImportError {
  row: number;
  field: string;
  message: string;
}

interface ImportResult {
  total_rows: number;
  imported_count: number;
  skipped_count: number;
  errors: ImportError[];
  valid_rows?: number;
  invalid_rows?: number;
}

@Component({
  selector: 'app-excel-import',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatProgressSpinnerModule,
    MatRadioModule,
    MatTableModule,
    MatChipsModule,
    MatTooltipModule
  ],
  templateUrl: './excel-import.html',
  styleUrl: './excel-import.scss'
})
export class ExcelImport {
  selectedFile: File | null = null;
  isDragging = false;
  isUploading = false;
  uploadProgress = 0;
  importMode: 'validate' | 'import' = 'validate';
  
  // Results
  importResult: ImportResult | null = null;
  showResults = false;
  
  // Table columns
  errorColumns: string[] = ['row', 'field', 'message'];

  private apiUrl = environment.apiUrl;

  constructor(
    private http: HttpClient,
    private router: Router,
    private toastr: ToastrService
  ) {}

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;

    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.handleFile(files[0]);
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.handleFile(input.files[0]);
    }
  }

  handleFile(file: File): void {
    // Validate file type
    const validTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
      'application/vnd.ms-excel' // .xls
    ];
    
    if (!validTypes.includes(file.type) && !file.name.match(/\.(xlsx|xls)$/i)) {
      this.toastr.error('Please select a valid Excel file (.xlsx or .xls)', 'Invalid File');
      return;
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      this.toastr.error('File size must be less than 5MB', 'File Too Large');
      return;
    }

    this.selectedFile = file;
    this.showResults = false;
    this.importResult = null;
  }

  removeFile(): void {
    this.selectedFile = null;
    this.showResults = false;
    this.importResult = null;
  }

  uploadFile(): void {
    if (!this.selectedFile) {
      this.toastr.warning('Please select a file first', 'No File Selected');
      return;
    }

    const formData = new FormData();
    formData.append('file', this.selectedFile);

    this.isUploading = true;
    this.uploadProgress = 0;
    this.showResults = false;

    // Build URL with query params
    const url = `${this.apiUrl}/students/import?mode=${this.importMode}`;

    // Get auth token
    const token = localStorage.getItem('token');
    const headers: any = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    this.http.post<any>(url, formData, {
      headers,
      reportProgress: true,
      observe: 'events'
    }).subscribe({
      next: (event: any) => {
        if (event.type === 1) { // HttpEventType.UploadProgress
          this.uploadProgress = Math.round((100 * event.loaded) / event.total);
        } else if (event.type === 4) { // HttpEventType.Response
          this.isUploading = false;
          this.uploadProgress = 100;
          
          if (event.body.success) {
            this.importResult = event.body.data;
            this.showResults = true;

            if (this.importMode === 'validate') {
              if (this.importResult!.errors.length === 0) {
                this.toastr.success(
                  `All ${this.importResult!.valid_rows} rows are valid!`,
                  'Validation Successful'
                );
              } else {
                this.toastr.warning(
                  `Found ${this.importResult!.errors.length} validation errors`,
                  'Validation Complete'
                );
              }
            } else {
              this.toastr.success(
                `Imported ${this.importResult!.imported_count} students successfully!`,
                'Import Complete'
              );
            }
          }
        }
      },
      error: (err: any) => {
        console.error('Import error:', err);
        this.isUploading = false;
        this.uploadProgress = 0;
        
        const errorMsg = err.error?.error?.message || 'Failed to process file';
        this.toastr.error(errorMsg, 'Import Failed');
      }
    });
  }

  switchToImport(): void {
    if (!this.importResult || this.importResult.errors.length > 0) {
      this.toastr.warning('Please fix all validation errors before importing', 'Validation Required');
      return;
    }

    this.importMode = 'import';
    this.uploadFile();
  }

  downloadTemplate(): void {
    const url = `${this.apiUrl}/students/export?format=xlsx&template=true`;
    window.open(url, '_blank');
    this.toastr.info('Downloading template...', 'Template');
  }

  goBack(): void {
    this.router.navigate(['/admin/students']);
  }

  getFileSizeDisplay(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  getResultSummary(): string {
    if (!this.importResult) return '';

    if (this.importMode === 'validate') {
      return `${this.importResult.valid_rows || 0} valid, ${this.importResult.invalid_rows || 0} invalid`;
    } else {
      return `${this.importResult.imported_count} imported, ${this.importResult.skipped_count} skipped`;
    }
  }

  hasErrors(): boolean {
    return this.importResult ? this.importResult.errors.length > 0 : false;
  }
}
