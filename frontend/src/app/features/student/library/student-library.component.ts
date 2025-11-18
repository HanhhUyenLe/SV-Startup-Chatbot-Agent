import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatBadgeModule } from '@angular/material/badge';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { StudentLibraryService } from './student-library.service';
/**
 * Student Library Component
 * 
 * Thư viện tài liệu số cho sinh viên:
 * - Tài liệu môn học (Lecture Notes, Slides)
 * - Đề thi và đáp án (Exam Archives)
 * - Video bài giảng (Recorded Lectures)
 * - Sách tham khảo điện tử (E-books)
 * - Tài liệu thực hành (Lab Manuals)
 */

export interface LibraryResource {
  id: number;
  title: string;
  description: string;
  category: 'course_material' | 'exam' | 'video' | 'ebook' | 'lab_manual';
  file_type: string; // pdf, docx, pptx, mp4, etc.
  file_url: string;
  file_size: number; // in bytes
  course_code?: string;
  course_name?: string;
  semester?: string;
  upload_date: string;
  download_count: number;
  tags?: string[];
}

@Component({
  selector: 'app-student-library',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatChipsModule,
    MatTabsModule,
    MatProgressSpinnerModule,
    MatBadgeModule,
    MatTooltipModule,
    MatSnackBarModule
  ],
  templateUrl: './student-library.component.html',
  styleUrls: ['./student-library.component.scss']
})
export class StudentLibraryComponent implements OnInit {
  private libraryService = inject(StudentLibraryService);
  private snackBar = inject(MatSnackBar);

  // Signals
  allResources = signal<LibraryResource[]>([]);
  isLoading = signal<boolean>(false);
  searchQuery = signal<string>('');
  selectedCategory = signal<string>('all');
  selectedSemester = signal<string>('all');

  // Categories
  categories = [
    { value: 'all', label: 'Tất cả', icon: 'library_books' },
    { value: 'course_material', label: 'Tài liệu môn học', icon: 'school' },
    { value: 'exam', label: 'Đề thi', icon: 'quiz' },
    { value: 'video', label: 'Video bài giảng', icon: 'play_circle' },
    { value: 'ebook', label: 'Sách điện tử', icon: 'menu_book' },
    { value: 'lab_manual', label: 'Tài liệu thực hành', icon: 'science' }
  ];

  // Semesters (will be populated from data)
  semesters = signal<string[]>(['all']);

  // Selected tab index
  selectedCategoryIndex = 0;

  // Computed: Filtered resources
  filteredResources = computed(() => {
    let resources = this.allResources();
    const query = this.searchQuery().toLowerCase();
    const category = this.selectedCategory();
    const semester = this.selectedSemester();

    // Filter by search query
    if (query) {
      resources = resources.filter(r =>
        r.title.toLowerCase().includes(query) ||
        r.description?.toLowerCase().includes(query) ||
        r.course_code?.toLowerCase().includes(query) ||
        r.course_name?.toLowerCase().includes(query)
      );
    }

    // Filter by category
    if (category !== 'all') {
      resources = resources.filter(r => r.category === category);
    }

    // Filter by semester
    if (semester !== 'all') {
      resources = resources.filter(r => r.semester === semester);
    }

    return resources;
  });

  // Computed: Resource stats by category
  categoryStats = computed(() => {
    const resources = this.allResources();
    return {
      all: resources.length,
      course_material: resources.filter(r => r.category === 'course_material').length,
      exam: resources.filter(r => r.category === 'exam').length,
      video: resources.filter(r => r.category === 'video').length,
      ebook: resources.filter(r => r.category === 'ebook').length,
      lab_manual: resources.filter(r => r.category === 'lab_manual').length
    } as Record<string, number>;
  });

  ngOnInit(): void {
    this.loadLibraryResources();
  }

  /**
   * Load library resources from API
   */
  loadLibraryResources(): void {
    this.isLoading.set(true);

    this.libraryService.getResources().subscribe({
      next: (response: any) => {
        if (response.success && response.data) {
          this.allResources.set(response.data.resources || []);
          
          // Extract unique semesters
          const uniqueSemesters = ['all', ...new Set(
            response.data.resources
              .map((r: LibraryResource) => r.semester)
              .filter((s: string | undefined) => s)
          )];
          this.semesters.set(uniqueSemesters as string[]);
        }
        this.isLoading.set(false);
      },
      error: (error: any) => {
        console.error('Failed to load library resources:', error);
        this.showMessage('Không thể tải tài liệu thư viện', 'error');
        this.isLoading.set(false);
      }
    });
  }

  /**
   * Download resource
   */
  downloadResource(resource: LibraryResource): void {
    this.libraryService.downloadResource(resource.id).subscribe({
      next: (response: Blob) => {
        // Create download link
        const url = window.URL.createObjectURL(response);
        const link = document.createElement('a');
        link.href = url;
        link.download = this.getFileName(resource);
        link.click();
        window.URL.revokeObjectURL(url);

        this.showMessage(`Đang tải xuống ${resource.title}`, 'success');
      },
      error: (error: any) => {
        console.error('Download error:', error);
        this.showMessage('Không thể tải xuống tài liệu', 'error');
      }
    });
  }

  /**
   * Get file name from resource
   */
  getFileName(resource: LibraryResource): string {
    const extension = resource.file_type.toLowerCase();
    const sanitizedTitle = resource.title.replace(/[^a-zA-Z0-9]/g, '_');
    return `${sanitizedTitle}.${extension}`;
  }

  /**
   * Get file icon based on file type
   */
  getFileIcon(fileType: string): string {
    const type = fileType.toLowerCase();
    if (type === 'pdf') return 'picture_as_pdf';
    if (type === 'docx' || type === 'doc') return 'description';
    if (type === 'pptx' || type === 'ppt') return 'slideshow';
    if (type === 'mp4' || type === 'avi' || type === 'mkv') return 'video_file';
    if (type === 'xlsx' || type === 'xls') return 'table_chart';
    if (type === 'zip' || type === 'rar') return 'folder_zip';
    return 'insert_drive_file';
  }

  /**
   * Format file size
   */
  formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
  }

  /**
   * Format date
   */
  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  /**
   * Get category label
   */
  getCategoryLabel(category: string): string {
    const cat = this.categories.find(c => c.value === category);
    return cat?.label || category;
  }

  /**
   * Handle category tab change
   */
  onCategoryChange(index: number): void {
    const category = this.categories[index];
    this.selectedCategory.set(category.value);
  }

  /**
   * Show snackbar message
   */
  private showMessage(message: string, type: 'success' | 'error' | 'info'): void {
    this.snackBar.open(message, 'Đóng', {
      duration: 3000,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: [`snackbar-${type}`]
    });
  }
}
