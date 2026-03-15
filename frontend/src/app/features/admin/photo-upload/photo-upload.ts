import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient, HttpEventType } from '@angular/common/http';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ToastrService } from 'ngx-toastr';
import { environment } from '../../../../environments/environment';

/**
 * Photo Upload Component
 * Handles student photo upload with drag-drop, preview, and crop functionality
 */
@Component({
  selector: 'app-photo-upload',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './photo-upload.html',
  styleUrl: './photo-upload.scss'
})
export class PhotoUpload implements OnInit {
  private apiUrl = environment.apiUrl;
  
  studentId: number | null = null;
  studentName: string = '';
  currentPhotoUrl: string | null = null;
  
  // File upload properties
  selectedFile: File | null = null;
  previewUrl: string | null = null;
  isDragging = false;
  isUploading = false;
  uploadProgress = 0;
  
  // Validation
  readonly MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
  readonly ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private http: HttpClient,
    private toastr: ToastrService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Get student ID from route
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.studentId = parseInt(id, 10);
      this.loadStudentInfo();
    } else {
      this.toastr.error('Invalid student ID');
      this.router.navigate(['/admin/students']);
    }
  }

  /**
   * Load student information to display name and current photo
   */
  loadStudentInfo(): void {
    const token = localStorage.getItem('token');
    
    this.http.get<any>(`${this.apiUrl}/students/${this.studentId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    }).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.studentName = response.data.full_name || response.data.email;
          this.currentPhotoUrl = response.data.photo_url || null;
          this.cdr.detectChanges();
        }
      },
      error: (error) => {
        console.error('Failed to load student info:', error);
        this.toastr.error('Failed to load student information');
        this.cdr.detectChanges();
      }
    });
  }

  /**
   * Handle drag over event
   */
  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = true;
  }

  /**
   * Handle drag leave event
   */
  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
  }

  /**
   * Handle drop event
   */
  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;

    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.handleFile(files[0]);
    }
  }

  /**
   * Handle file input change
   */
  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.handleFile(file);
    }
  }

  /**
   * Validate and process selected file
   */
  handleFile(file: File): void {
    // Validate file type
    if (!this.ALLOWED_TYPES.includes(file.type)) {
      this.toastr.error('Invalid file type. Please upload JPEG, PNG, or GIF image');
      return;
    }

    // Validate file size
    if (file.size > this.MAX_FILE_SIZE) {
      this.toastr.error('File too large. Maximum size is 5MB');
      return;
    }

    this.selectedFile = file;

    // Generate preview
    const reader = new FileReader();
    reader.onload = (e: any) => {
      this.previewUrl = e.target.result;
      this.cdr.detectChanges();
    };
    reader.readAsDataURL(file);

    this.toastr.success('Image selected. Click Upload to save.');
  }

  /**
   * Upload photo to server
   */
  uploadPhoto(): void {
    if (!this.selectedFile || !this.studentId) {
      return;
    }

    this.isUploading = true;
    this.uploadProgress = 0;

    const formData = new FormData();
    formData.append('photo', this.selectedFile);

    const token = localStorage.getItem('token');
    const url = `${this.apiUrl}/students/${this.studentId}/photo`;

    this.http.post<any>(url, formData, {
      headers: {
        'Authorization': `Bearer ${token}`
      },
      reportProgress: true,
      observe: 'events'
    }).subscribe({
      next: (event: any) => {
        if (event.type === HttpEventType.UploadProgress) {
          // Calculate upload progress
          this.uploadProgress = Math.round((100 * event.loaded) / event.total);
          this.cdr.detectChanges();
        } else if (event.type === HttpEventType.Response) {
          // Upload complete
          this.isUploading = false;
          this.cdr.detectChanges();
          
          if (event.body.success) {
            this.toastr.success('Photo uploaded successfully!');
            this.currentPhotoUrl = event.body.data.photo_url;
            this.clearSelection();
            
            // Navigate back to student detail after 1.5 seconds
            setTimeout(() => {
              this.router.navigate(['/admin/students', this.studentId]);
            }, 1500);
          } else {
            this.toastr.error(event.body.message || 'Failed to upload photo');
          }
        }
      },
      error: (error) => {
        this.isUploading = false;
        this.cdr.detectChanges();
        console.error('Upload error:', error);
        
        const errorMessage = error.error?.error?.message || 
                            error.error?.message || 
                            'Failed to upload photo';
        this.toastr.error(errorMessage);
      }
    });
  }

  /**
   * Delete current photo
   */
  deletePhoto(): void {
    if (!this.currentPhotoUrl || !this.studentId) {
      return;
    }

    if (!confirm('Are you sure you want to delete this photo?')) {
      return;
    }

    const token = localStorage.getItem('token');
    const url = `${this.apiUrl}/students/${this.studentId}/photo`;

    this.http.delete<any>(url, {
      headers: { 'Authorization': `Bearer ${token}` }
    }).subscribe({
      next: (response) => {
        if (response.success) {
          this.toastr.success('Photo deleted successfully!');
          this.currentPhotoUrl = null;
          this.cdr.detectChanges();
        } else {
          this.toastr.error(response.message || 'Failed to delete photo');
        }
      },
      error: (error) => {
        console.error('Delete error:', error);
        this.cdr.detectChanges();
        const errorMessage = error.error?.error?.message || 
                            error.error?.message || 
                            'Failed to delete photo';
        this.toastr.error(errorMessage);
      }
    });
  }

  /**
   * Clear selected file and preview
   */
  clearSelection(): void {
    this.selectedFile = null;
    this.previewUrl = null;
    this.uploadProgress = 0;
    this.cdr.detectChanges();
  }

  /**
   * Cancel and go back to student detail
   */
  cancel(): void {
    this.router.navigate(['/admin/students', this.studentId]);
  }

  /**
   * Get file size display
   */
  getFileSizeDisplay(): string {
    if (!this.selectedFile) return '';
    
    const sizeInKB = this.selectedFile.size / 1024;
    if (sizeInKB < 1024) {
      return `${sizeInKB.toFixed(2)} KB`;
    } else {
      return `${(sizeInKB / 1024).toFixed(2)} MB`;
    }
  }

  /**
   * Get photo URL with fallback
   */
  getPhotoUrl(url: string | null): string {
    if (!url) {
      return 'assets/images/default-avatar.svg';
    }
    
    // If URL is relative, prepend API base URL
    if (url.startsWith('/uploads/')) {
      return `${this.apiUrl}${url}`;
    }
    
    return url;
  }
}
