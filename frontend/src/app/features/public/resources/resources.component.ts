import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { FormsModule } from '@angular/forms';

// Interfaces
interface Resource {
  id: number;
  title: string;
  description: string;
  category: 'document' | 'video' | 'exam' | 'guide' | 'ebook';
  type: 'pdf' | 'docx' | 'pptx' | 'mp4' | 'youtube' | 'link';
  subject: string;
  size?: string;
  downloads: number;
  views: number;
  uploadDate: Date;
  thumbnail: string;
  url: string;
  tags: string[];
  featured?: boolean;
}

interface Category {
  value: string;
  label: string;
  icon: string;
  color: string;
  count: number;
}

@Component({
  selector: 'app-resources',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule,
    MatPaginatorModule,
    FormsModule
  ],
  templateUrl: './resources.component.html',
  styleUrls: ['./resources.component.scss']
})
export class ResourcesComponent implements OnInit {
  allResources: Resource[] = [];
  displayedResources: Resource[] = [];
  featuredResources: Resource[] = [];

  // Filters
  searchTerm = '';
  selectedCategory = 'all';
  selectedSubject = 'all';
  sortBy = 'latest';

  // Pagination
  pageSize = 9;
  pageIndex = 0;
  totalResources = 0;

  // Categories
  categories: Category[] = [
    { value: 'all', label: 'Tất cả', icon: 'apps', color: '#667eea', count: 0 },
    { value: 'document', label: 'Tài liệu', icon: 'description', color: '#4A90E2', count: 0 },
    { value: 'video', label: 'Video bài giảng', icon: 'videocam', color: '#E91E63', count: 0 },
    { value: 'exam', label: 'Đề thi', icon: 'assignment', color: '#F39C12', count: 0 },
    { value: 'guide', label: 'Hướng dẫn', icon: 'menu_book', color: '#27AE60', count: 0 },
    { value: 'ebook', label: 'Sách điện tử', icon: 'auto_stories', color: '#9C27B0', count: 0 }
  ];

  subjects = [
    'Tất cả',
    'Lập trình Web',
    'Cơ sở dữ liệu',
    'Trí tuệ nhân tạo',
    'Mạng máy tính',
    'Hệ điều hành',
    'Cấu trúc dữ liệu',
    'Kỹ thuật phần mềm',
    'An toàn thông tin'
  ];

  sortOptions = [
    { value: 'latest', label: 'Mới nhất' },
    { value: 'popular', label: 'Phổ biến nhất' },
    { value: 'downloads', label: 'Nhiều tải nhất' },
    { value: 'views', label: 'Nhiều xem nhất' }
  ];

  ngOnInit(): void {
    this.loadResources();
    this.updateCategoryCounts();
    this.filterResources();
  }

  loadResources(): void {
    this.allResources = [
      // Documents
      {
        id: 1,
        title: 'Giáo trình Lập trình Web với Angular',
        description: 'Tài liệu đầy đủ về Angular framework, từ cơ bản đến nâng cao với các ví dụ thực tế.',
        category: 'document',
        type: 'pdf',
        subject: 'Lập trình Web',
        size: '15.5 MB',
        downloads: 1250,
        views: 3420,
        uploadDate: new Date('2025-11-01'),
        thumbnail: 'https://via.placeholder.com/400x300/667eea/ffffff?text=Angular+Tutorial',
        url: '#',
        tags: ['Angular', 'TypeScript', 'Frontend'],
        featured: true
      },
      {
        id: 2,
        title: 'Slide bài giảng Cơ sở dữ liệu',
        description: 'Bộ slide đầy đủ về SQL, MySQL, và thiết kế CSDL quan hệ.',
        category: 'document',
        type: 'pptx',
        subject: 'Cơ sở dữ liệu',
        size: '8.2 MB',
        downloads: 980,
        views: 2150,
        uploadDate: new Date('2025-10-28'),
        thumbnail: 'https://via.placeholder.com/400x300/4A90E2/ffffff?text=Database+Slides',
        url: '#',
        tags: ['SQL', 'MySQL', 'Database'],
        featured: true
      },
      {
        id: 3,
        title: 'Tài liệu thực hành Python AI',
        description: 'Hướng dẫn thực hành Machine Learning với Python, TensorFlow và Keras.',
        category: 'document',
        type: 'pdf',
        subject: 'Trí tuệ nhân tạo',
        size: '22.8 MB',
        downloads: 2100,
        views: 4580,
        uploadDate: new Date('2025-10-25'),
        thumbnail: 'https://via.placeholder.com/400x300/27AE60/ffffff?text=Python+AI',
        url: '#',
        tags: ['Python', 'Machine Learning', 'AI'],
        featured: true
      },

      // Videos
      {
        id: 4,
        title: 'Video bài giảng: RESTful API với Node.js',
        description: 'Series video hướng dẫn xây dựng RESTful API hoàn chỉnh với Node.js và Express.',
        category: 'video',
        type: 'youtube',
        subject: 'Lập trình Web',
        size: 'Playlist 12 videos',
        downloads: 0,
        views: 5670,
        uploadDate: new Date('2025-11-05'),
        thumbnail: 'https://via.placeholder.com/400x300/E91E63/ffffff?text=Node.js+API',
        url: '#',
        tags: ['Node.js', 'REST API', 'Backend'],
        featured: false
      },
      {
        id: 5,
        title: 'Video: Thuật toán Dijkstra',
        description: 'Giải thích chi tiết và demo code thuật toán tìm đường đi ngắn nhất Dijkstra.',
        category: 'video',
        type: 'mp4',
        subject: 'Cấu trúc dữ liệu',
        size: '450 MB',
        downloads: 650,
        views: 1890,
        uploadDate: new Date('2025-10-20'),
        thumbnail: 'https://via.placeholder.com/400x300/F39C12/ffffff?text=Dijkstra+Algorithm',
        url: '#',
        tags: ['Algorithm', 'Graph', 'Dijkstra'],
        featured: false
      },
      {
        id: 6,
        title: 'Khóa học Docker cho người mới bắt đầu',
        description: 'Series video từ A-Z về Docker, containerization và deployment.',
        category: 'video',
        type: 'youtube',
        subject: 'Kỹ thuật phần mềm',
        size: 'Playlist 8 videos',
        downloads: 0,
        views: 3240,
        uploadDate: new Date('2025-10-15'),
        thumbnail: 'https://via.placeholder.com/400x300/4A90E2/ffffff?text=Docker+Course',
        url: '#',
        tags: ['Docker', 'DevOps', 'Container'],
        featured: false
      },

      // Exams
      {
        id: 7,
        title: 'Đề thi giữa kỳ Lập trình Web 2024',
        description: 'Đề thi giữa kỳ môn Lập trình Web học kỳ 1 năm 2024 có đáp án chi tiết.',
        category: 'exam',
        type: 'pdf',
        subject: 'Lập trình Web',
        size: '2.3 MB',
        downloads: 1890,
        views: 3120,
        uploadDate: new Date('2025-10-10'),
        thumbnail: 'https://via.placeholder.com/400x300/F39C12/ffffff?text=Web+Exam+2024',
        url: '#',
        tags: ['Exam', 'Web', 'Midterm'],
        featured: false
      },
      {
        id: 8,
        title: 'Đề thi cuối kỳ AI 2023-2024',
        description: 'Bộ đề thi cuối kỳ môn Trí tuệ nhân tạo có lời giải và hướng dẫn chi tiết.',
        category: 'exam',
        type: 'pdf',
        subject: 'Trí tuệ nhân tạo',
        size: '5.1 MB',
        downloads: 2340,
        views: 4210,
        uploadDate: new Date('2025-10-05'),
        thumbnail: 'https://via.placeholder.com/400x300/27AE60/ffffff?text=AI+Final+Exam',
        url: '#',
        tags: ['Exam', 'AI', 'Final'],
        featured: false
      },
      {
        id: 9,
        title: 'Đề ôn tập Mạng máy tính',
        description: '50 câu hỏi trắc nghiệm và 10 bài tập lớn về mạng máy tính có đáp án.',
        category: 'exam',
        type: 'pdf',
        subject: 'Mạng máy tính',
        size: '3.8 MB',
        downloads: 1560,
        views: 2890,
        uploadDate: new Date('2025-09-28'),
        thumbnail: 'https://via.placeholder.com/400x300/667eea/ffffff?text=Network+Practice',
        url: '#',
        tags: ['Practice', 'Network', 'Quiz'],
        featured: false
      },

      // Guides
      {
        id: 10,
        title: 'Hướng dẫn sử dụng Git & GitHub',
        description: 'Tài liệu hướng dẫn chi tiết về Git version control và GitHub collaboration.',
        category: 'guide',
        type: 'pdf',
        subject: 'Kỹ thuật phần mềm',
        size: '6.7 MB',
        downloads: 3420,
        views: 6780,
        uploadDate: new Date('2025-09-20'),
        thumbnail: 'https://via.placeholder.com/400x300/27AE60/ffffff?text=Git+GitHub+Guide',
        url: '#',
        tags: ['Git', 'GitHub', 'Version Control'],
        featured: false
      },
      {
        id: 11,
        title: 'Setup môi trường lập trình Python',
        description: 'Hướng dẫn cài đặt Python, IDE, và các thư viện phổ biến cho AI/ML.',
        category: 'guide',
        type: 'pdf',
        subject: 'Trí tuệ nhân tạo',
        size: '4.2 MB',
        downloads: 2890,
        views: 5120,
        uploadDate: new Date('2025-09-15'),
        thumbnail: 'https://via.placeholder.com/400x300/9C27B0/ffffff?text=Python+Setup',
        url: '#',
        tags: ['Python', 'Setup', 'Environment'],
        featured: false
      },
      {
        id: 12,
        title: 'Best practices cho Clean Code',
        description: 'Nguyên tắc viết code sạch, dễ maintain và scale cho dự án thực tế.',
        category: 'guide',
        type: 'pdf',
        subject: 'Kỹ thuật phần mềm',
        size: '3.5 MB',
        downloads: 4120,
        views: 7230,
        uploadDate: new Date('2025-09-10'),
        thumbnail: 'https://via.placeholder.com/400x300/4A90E2/ffffff?text=Clean+Code',
        url: '#',
        tags: ['Clean Code', 'Best Practices', 'Software'],
        featured: false
      },

      // Ebooks
      {
        id: 13,
        title: 'Ebook: JavaScript: The Good Parts',
        description: 'Sách điện tử kinh điển về JavaScript của Douglas Crockford (Tiếng Việt).',
        category: 'ebook',
        type: 'pdf',
        subject: 'Lập trình Web',
        size: '18.6 MB',
        downloads: 5670,
        views: 9340,
        uploadDate: new Date('2025-08-25'),
        thumbnail: 'https://via.placeholder.com/400x300/E91E63/ffffff?text=JavaScript+Book',
        url: '#',
        tags: ['JavaScript', 'Ebook', 'Programming'],
        featured: false
      },
      {
        id: 14,
        title: 'Ebook: Hands-On Machine Learning',
        description: 'Sách thực hành ML với Scikit-Learn, Keras & TensorFlow (Vietnamese Edition).',
        category: 'ebook',
        type: 'pdf',
        subject: 'Trí tuệ nhân tạo',
        size: '42.3 MB',
        downloads: 4320,
        views: 8120,
        uploadDate: new Date('2025-08-20'),
        thumbnail: 'https://via.placeholder.com/400x300/27AE60/ffffff?text=ML+Hands+On',
        url: '#',
        tags: ['Machine Learning', 'Ebook', 'TensorFlow'],
        featured: false
      },
      {
        id: 15,
        title: 'Ebook: Design Patterns trong Java',
        description: 'Các mẫu thiết kế phần mềm phổ biến với ví dụ minh họa bằng Java.',
        category: 'ebook',
        type: 'pdf',
        subject: 'Kỹ thuật phần mềm',
        size: '25.8 MB',
        downloads: 3890,
        views: 6540,
        uploadDate: new Date('2025-08-15'),
        thumbnail: 'https://via.placeholder.com/400x300/F39C12/ffffff?text=Design+Patterns',
        url: '#',
        tags: ['Design Patterns', 'Java', 'Ebook'],
        featured: false
      }
    ];

    this.featuredResources = this.allResources.filter(r => r.featured);
  }

  updateCategoryCounts(): void {
    this.categories.forEach(cat => {
      if (cat.value === 'all') {
        cat.count = this.allResources.length;
      } else {
        cat.count = this.allResources.filter(r => r.category === cat.value).length;
      }
    });
  }

  filterResources(): void {
    let filtered = [...this.allResources];

    // Category filter
    if (this.selectedCategory !== 'all') {
      filtered = filtered.filter(r => r.category === this.selectedCategory);
    }

    // Subject filter
    if (this.selectedSubject !== 'Tất cả') {
      filtered = filtered.filter(r => r.subject === this.selectedSubject);
    }

    // Search filter
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(r =>
        r.title.toLowerCase().includes(term) ||
        r.description.toLowerCase().includes(term) ||
        r.tags.some(tag => tag.toLowerCase().includes(term))
      );
    }

    // Sort
    this.sortResources(filtered);

    this.totalResources = filtered.length;
    
    // Pagination
    const startIndex = this.pageIndex * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.displayedResources = filtered.slice(startIndex, endIndex);
  }

  sortResources(resources: Resource[]): void {
    switch (this.sortBy) {
      case 'latest':
        resources.sort((a, b) => b.uploadDate.getTime() - a.uploadDate.getTime());
        break;
      case 'popular':
        resources.sort((a, b) => (b.downloads + b.views) - (a.downloads + a.views));
        break;
      case 'downloads':
        resources.sort((a, b) => b.downloads - a.downloads);
        break;
      case 'views':
        resources.sort((a, b) => b.views - a.views);
        break;
    }
  }

  selectCategory(category: string): void {
    this.selectedCategory = category;
    this.pageIndex = 0;
    this.filterResources();
  }

  onSearchChange(): void {
    this.pageIndex = 0;
    this.filterResources();
  }

  onSubjectChange(): void {
    this.pageIndex = 0;
    this.filterResources();
  }

  onSortChange(): void {
    this.pageIndex = 0;
    this.filterResources();
  }

  onPageChange(event: PageEvent): void {
    this.pageSize = event.pageSize;
    this.pageIndex = event.pageIndex;
    this.filterResources();
    window.scrollTo({ top: 400, behavior: 'smooth' });
  }

  getCategoryLabel(): string {
    if (this.selectedCategory === 'all') {
      return 'Tất cả tài nguyên';
    }
    const cat = this.categories.find(c => c.value === this.selectedCategory);
    return cat ? cat.label : 'Tài nguyên';
  }

  getResourceIcon(type: string): string {
    const icons: { [key: string]: string } = {
      pdf: 'picture_as_pdf',
      docx: 'description',
      pptx: 'slideshow',
      mp4: 'videocam',
      youtube: 'play_circle',
      link: 'link'
    };
    return icons[type] || 'insert_drive_file';
  }

  getResourceColor(category: string): string {
    const cat = this.categories.find(c => c.value === category);
    return cat ? cat.color : '#757575';
  }

  formatNumber(num: number): string {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  }

  formatDate(date: Date): string {
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(date);
  }
}
