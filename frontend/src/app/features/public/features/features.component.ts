import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';

interface Feature {
  icon: string;
  title: string;
  description: string;
  benefits: string[];
  color: string;
}

interface Technology {
  name: string;
  icon: string;
  description: string;
  category: 'frontend' | 'backend' | 'ai' | 'infrastructure';
}

interface PlatformFeature {
  title: string;
  description: string;
  image: string;
  features: string[];
}

@Component({
  selector: 'app-features',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule
  ],
  templateUrl: './features.component.html',
  styleUrls: ['./features.component.scss']
})
export class FeaturesComponent implements OnInit {
  mainFeatures: Feature[] = [];
  technologies: Technology[] = [];
  platformFeatures: PlatformFeature[] = [];

  ngOnInit(): void {
    this.loadMainFeatures();
    this.loadTechnologies();
    this.loadPlatformFeatures();
  }

  loadMainFeatures(): void {
    this.mainFeatures = [
      {
        icon: 'smart_toy',
        title: 'Chatbot AI 24/7',
        description: 'Trợ lý ảo thông minh hỗ trợ sinh viên mọi lúc mọi nơi',
        benefits: [
          'Trả lời tức thì các câu hỏi về tuyển sinh, học tập',
          'Tư vấn chọn ngành và lộ trình học tập',
          'Hỗ trợ đa ngôn ngữ (Tiếng Việt, English)',
          'Tích hợp giọng nói (Text-to-Speech)'
        ],
        color: '#667eea'
      },
      {
        icon: 'school',
        title: 'Cổng thông tin sinh viên',
        description: 'Quản lý toàn bộ thông tin học tập và hoạt động',
        benefits: [
          'Xem lịch học, lịch thi theo thời gian thực',
          'Theo dõi điểm số và kết quả học tập',
          'Đăng ký môn học và rút môn online',
          'Quản lý học phí và công nợ'
        ],
        color: '#4A90E2'
      },
      {
        icon: 'assignment',
        title: 'Hệ thống quản lý chương trình',
        description: 'Tra cứu thông tin 20+ chương trình đào tạo',
        benefits: [
          'Chi tiết chương trình học từng ngành',
          'Điểm chuẩn và phương thức xét tuyển',
          'Cơ hội nghề nghiệp sau tốt nghiệp',
          'Học phí và học bổng'
        ],
        color: '#27AE60'
      },
      {
        icon: 'search',
        title: 'Tìm kiếm thông minh',
        description: 'Công nghệ tìm kiếm ngữ nghĩa với Pinecone Vector DB',
        benefits: [
          'Tìm kiếm theo ngữ cảnh, không chỉ từ khóa',
          'Gợi ý câu hỏi liên quan',
          'Tốc độ phản hồi dưới 1 giây',
          'Độ chính xác cao trên 95%'
        ],
        color: '#F39C12'
      },
      {
        icon: 'people',
        title: 'Cộng đồng sinh viên',
        description: 'Kết nối và chia sẻ kinh nghiệm học tập',
        benefits: [
          'Diễn đàn thảo luận theo môn học',
          'Chia sẻ tài liệu và bài giảng',
          'Tạo nhóm học tập',
          'Đánh giá giảng viên và môn học'
        ],
        color: '#E91E63'
      },
      {
        icon: 'notifications_active',
        title: 'Thông báo tức thời',
        description: 'Cập nhật tin tức và sự kiện quan trọng',
        benefits: [
          'Push notification qua email và SMS',
          'Thông báo deadline nộp bài, đóng học phí',
          'Cảnh báo điểm danh và vắng mặt',
          'Tin tức và sự kiện nhà trường'
        ],
        color: '#1ABC9C'
      }
    ];
  }

  loadTechnologies(): void {
    this.technologies = [
      {
        name: 'Angular 18+',
        icon: 'angular',
        description: 'Framework frontend hiện đại với standalone components',
        category: 'frontend'
      },
      {
        name: 'Material Design 3',
        icon: 'palette',
        description: 'Hệ thống thiết kế UI/UX từ Google',
        category: 'frontend'
      },
      {
        name: 'TypeScript',
        icon: 'code',
        description: 'Type-safe JavaScript cho codebase ổn định',
        category: 'frontend'
      },
      {
        name: 'Node.js + Express',
        icon: 'dns',
        description: 'Backend API RESTful hiệu năng cao',
        category: 'backend'
      },
      {
        name: 'MySQL 8.0',
        icon: 'storage',
        description: 'Cơ sở dữ liệu quan hệ đáng tin cậy',
        category: 'backend'
      },
      {
        name: 'Sequelize ORM',
        icon: 'category',
        description: 'ORM mạnh mẽ cho Node.js',
        category: 'backend'
      },
      {
        name: 'OpenAI GPT-4',
        icon: 'psychology',
        description: 'AI Language Model cho chatbot thông minh',
        category: 'ai'
      },
      {
        name: 'Pinecone Vector DB',
        icon: 'hub',
        description: 'Vector database cho semantic search',
        category: 'ai'
      },
      {
        name: 'Flask + Python',
        icon: 'terminal',
        description: 'Backend chatbot với Python',
        category: 'ai'
      },
      {
        name: 'Docker',
        icon: 'view_in_ar',
        description: 'Containerization cho deployment dễ dàng',
        category: 'infrastructure'
      },
      {
        name: 'GitHub Actions',
        icon: 'sync',
        description: 'CI/CD automation cho development',
        category: 'infrastructure'
      },
      {
        name: 'PM2',
        icon: 'settings',
        description: 'Process manager cho Node.js production',
        category: 'infrastructure'
      }
    ];
  }

  loadPlatformFeatures(): void {
    this.platformFeatures = [
      {
        title: 'Dashboard sinh viên',
        description: 'Giao diện tổng quan toàn bộ thông tin học tập',
        image: 'https://via.placeholder.com/800x500/667eea/ffffff?text=Student+Dashboard',
        features: [
          'Lịch học tuần với màu sắc phân loại',
          'Điểm số và GPA theo học kỳ',
          'Thông báo quan trọng',
          'Tiến độ hoàn thành chương trình'
        ]
      },
      {
        title: 'Chatbot tích hợp AI',
        description: 'Trợ lý ảo với khả năng hiểu ngữ cảnh và giọng nói',
        image: 'https://via.placeholder.com/800x500/4A90E2/ffffff?text=AI+Chatbot',
        features: [
          'Interface chat thân thiện',
          'Gợi ý câu hỏi nhanh',
          'Text-to-Speech cho câu trả lời',
          'Lịch sử hội thoại được lưu'
        ]
      },
      {
        title: 'Quản lý chương trình học',
        description: 'Xem chi tiết và đăng ký các môn học',
        image: 'https://via.placeholder.com/800x500/27AE60/ffffff?text=Course+Management',
        features: [
          'Danh sách môn học theo học kỳ',
          'Điều kiện tiên quyết',
          'Giảng viên và lịch dạy',
          'Đánh giá và nhận xét'
        ]
      },
      {
        title: 'Thư viện tài liệu',
        description: 'Kho tài liệu học tập phong phú',
        image: 'https://via.placeholder.com/800x500/F39C12/ffffff?text=Library+Resources',
        features: [
          'Tài liệu môn học theo ngành',
          'Video bài giảng',
          'Đề thi và đáp án các năm',
          'Tìm kiếm và filter thông minh'
        ]
      }
    ];
  }

  getTechnologiesByCategory(category: string): Technology[] {
    return this.technologies.filter(tech => tech.category === category);
  }
}

