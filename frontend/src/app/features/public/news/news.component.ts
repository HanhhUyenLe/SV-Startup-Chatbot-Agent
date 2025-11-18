import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';

interface NewsArticle {
  id: number;
  title: string;
  excerpt: string;
  content: string;
  image: string;
  category: 'event' | 'achievement' | 'announcement' | 'story';
  date: Date;
  author: string;
  views: number;
  featured: boolean;
}

interface NewsCategory {
  value: string;
  label: string;
  icon: string;
  color: string;
}

@Component({
  selector: 'app-news',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatPaginatorModule
  ],
  templateUrl: './news.component.html',
  styleUrls: ['./news.component.scss']
})
export class NewsComponent implements OnInit {
  allArticles: NewsArticle[] = [];
  displayedArticles: NewsArticle[] = [];
  featuredArticles: NewsArticle[] = [];
  
  selectedCategory: string = 'all';
  pageSize = 6;
  pageIndex = 0;
  totalArticles = 0;

  categories: NewsCategory[] = [
    { value: 'all', label: 'Tất cả', icon: 'grid_view', color: '#667eea' },
    { value: 'event', label: 'Sự kiện', icon: 'event', color: '#4A90E2' },
    { value: 'achievement', label: 'Thành tựu', icon: 'emoji_events', color: '#27AE60' },
    { value: 'announcement', label: 'Thông báo', icon: 'campaign', color: '#F39C12' },
    { value: 'story', label: 'Câu chuyện SV', icon: 'auto_stories', color: '#E91E63' }
  ];

  ngOnInit(): void {
    this.loadArticles();
    this.loadFeaturedArticles();
    this.filterArticles();
  }

  loadArticles(): void {
    this.allArticles = [
      {
        id: 1,
        title: 'Sinh viên NTT giành Giải Nhất Cuộc thi Khởi nghiệp Quốc gia 2025',
        excerpt: 'Đội sinh viên của Trường Đại học Nguyễn Tất Thành đã xuất sắc giành giải Nhất với dự án ứng dụng AI trong giáo dục.',
        content: 'Chi tiết về dự án...',
        image: 'https://via.placeholder.com/600x400/667eea/ffffff?text=Startup+Award+2025',
        category: 'achievement',
        date: new Date('2025-10-15'),
        author: 'Phòng Truyền thông',
        views: 2543,
        featured: true
      },
      {
        id: 2,
        title: 'Hội thảo "Công nghệ AI và Tương lai Giáo dục" tại NTT',
        excerpt: 'Hội thảo quy tụ các chuyên gia hàng đầu về AI từ Google, Microsoft và các trường đại học lớn.',
        content: 'Nội dung hội thảo...',
        image: 'https://via.placeholder.com/600x400/4A90E2/ffffff?text=AI+Seminar',
        category: 'event',
        date: new Date('2025-10-20'),
        author: 'BTC Hội thảo',
        views: 1832,
        featured: true
      },
      {
        id: 3,
        title: 'Thông báo: Lịch thi học kỳ 1 năm học 2025-2026',
        excerpt: 'Phòng Đào tạo thông báo lịch thi chính thức cho học kỳ 1. Sinh viên vui lòng xem chi tiết.',
        content: 'Lịch thi chi tiết...',
        image: 'https://via.placeholder.com/600x400/F39C12/ffffff?text=Exam+Schedule',
        category: 'announcement',
        date: new Date('2025-10-25'),
        author: 'Phòng Đào tạo',
        views: 5421,
        featured: false
      },
      {
        id: 4,
        title: 'Câu chuyện từ học bổng: Hành trình trở thành Software Engineer tại Google',
        excerpt: 'Phỏng vấn với cựu sinh viên Nguyễn Văn A, hiện đang làm việc tại Google Singapore.',
        content: 'Phỏng vấn đầy đủ...',
        image: 'https://via.placeholder.com/600x400/E91E63/ffffff?text=Google+Engineer',
        category: 'story',
        date: new Date('2025-10-28'),
        author: 'Phòng CTSV',
        views: 3215,
        featured: true
      },
      {
        id: 5,
        title: 'Lễ khai giảng năm học 2025-2026: Chào đón 5000 tân sinh viên',
        excerpt: 'Lễ khai giảng long trọng với sự tham dự của lãnh đạo nhà trường và các đối tác doanh nghiệp.',
        content: 'Báo cáo lễ khai giảng...',
        image: 'https://via.placeholder.com/600x400/27AE60/ffffff?text=Opening+Ceremony',
        category: 'event',
        date: new Date('2025-09-01'),
        author: 'Ban Tổ chức',
        views: 4123,
        featured: false
      },
      {
        id: 6,
        title: 'NTT ký kết hợp tác chiến lược với FPT Software',
        excerpt: 'Thỏa thuận hợp tác đào tạo và tạo việc làm cho sinh viên ngành Công nghệ thông tin.',
        content: 'Chi tiết hợp tác...',
        image: 'https://via.placeholder.com/600x400/764ba2/ffffff?text=FPT+Partnership',
        category: 'announcement',
        date: new Date('2025-10-10'),
        author: 'Phòng Hợp tác',
        views: 2876,
        featured: false
      },
      {
        id: 7,
        title: 'Chương trình "Nhà khoa học trẻ" đạt giải Ba toàn quốc',
        excerpt: '3 sinh viên Khoa Khoa học tự nhiên nhận giải Ba với nghiên cứu về năng lượng tái tạo.',
        content: 'Nghiên cứu chi tiết...',
        image: 'https://via.placeholder.com/600x400/1ABC9C/ffffff?text=Young+Scientist',
        category: 'achievement',
        date: new Date('2025-09-15'),
        author: 'Khoa KHTN',
        views: 1654,
        featured: false
      },
      {
        id: 8,
        title: 'Ngày hội việc làm 2025: Kết nối 100+ doanh nghiệp',
        excerpt: 'Cơ hội tuyển dụng và thực tập cho sinh viên các ngành từ các công ty lớn như Samsung, Viettel, VNG.',
        content: 'Danh sách doanh nghiệp...',
        image: 'https://via.placeholder.com/600x400/3498db/ffffff?text=Job+Fair+2025',
        category: 'event',
        date: new Date('2025-11-05'),
        author: 'Trung tâm TVQL',
        views: 6543,
        featured: true
      },
      {
        id: 9,
        title: 'Sinh viên năm cuối chia sẻ kinh nghiệm học tập và làm việc',
        excerpt: 'Buổi giao lưu giữa sinh viên năm 4 và tân sinh viên về phương pháp học tập hiệu quả.',
        content: 'Nội dung chia sẻ...',
        image: 'https://via.placeholder.com/600x400/9b59b6/ffffff?text=Student+Sharing',
        category: 'story',
        date: new Date('2025-10-05'),
        author: 'CLB Sinh viên',
        views: 2341,
        featured: false
      },
      {
        id: 10,
        title: 'Thông báo: Học bổng khuyến khích học tập học kỳ 1',
        excerpt: 'Danh sách 200 sinh viên xuất sắc nhận học bổng từ 2-5 triệu đồng.',
        content: 'Danh sách chi tiết...',
        image: 'https://via.placeholder.com/600x400/e67e22/ffffff?text=Scholarship',
        category: 'announcement',
        date: new Date('2025-10-30'),
        author: 'Phòng CTSV',
        views: 7234,
        featured: false
      },
      {
        id: 11,
        title: 'Đội tuyển Robotics NTT vô địch giải Đông Nam Á',
        excerpt: 'Thắng lợi ấn tượng tại cuộc thi Robotics SEA Championship 2025 tại Singapore.',
        content: 'Báo cáo cuộc thi...',
        image: 'https://via.placeholder.com/600x400/2ecc71/ffffff?text=Robotics+Champion',
        category: 'achievement',
        date: new Date('2025-09-20'),
        author: 'Đội Robotics',
        views: 3421,
        featured: true
      },
      {
        id: 12,
        title: 'Workshop "Xây dựng Portfolio hiệu quả cho IT Developer"',
        excerpt: 'Buổi workshop với diễn giả từ TopDev và các Senior Developer hàng đầu.',
        content: 'Nội dung workshop...',
        image: 'https://via.placeholder.com/600x400/34495e/ffffff?text=Portfolio+Workshop',
        category: 'event',
        date: new Date('2025-11-15'),
        author: 'CLB Lập trình',
        views: 2123,
        featured: false
      }
    ];
  }

  loadFeaturedArticles(): void {
    this.featuredArticles = this.allArticles
      .filter(article => article.featured)
      .sort((a, b) => b.date.getTime() - a.date.getTime())
      .slice(0, 3);
  }

  filterArticles(): void {
    let filtered = this.selectedCategory === 'all' 
      ? this.allArticles 
      : this.allArticles.filter(article => article.category === this.selectedCategory);
    
    // Sort by date (newest first)
    filtered = filtered.sort((a, b) => b.date.getTime() - a.date.getTime());
    
    this.totalArticles = filtered.length;
    
    // Apply pagination
    const startIndex = this.pageIndex * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.displayedArticles = filtered.slice(startIndex, endIndex);
  }

  selectCategory(category: string): void {
    this.selectedCategory = category;
    this.pageIndex = 0; // Reset to first page
    this.filterArticles();
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.filterArticles();
    
    // Scroll to top of articles
    window.scrollTo({ top: 400, behavior: 'smooth' });
  }

  getCategoryInfo(category: string): NewsCategory {
    return this.categories.find(cat => cat.value === category) || this.categories[0];
  }

  formatDate(date: Date): string {
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(date);
  }

  formatViews(views: number): string {
    if (views >= 1000) {
      return (views / 1000).toFixed(1) + 'K';
    }
    return views.toString();
  }
}
