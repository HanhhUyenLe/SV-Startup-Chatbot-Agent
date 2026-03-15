/**
 * ========================================
 * STUDENT PORTAL - PUBLIC MARKETING PAGE
 * ========================================
 * Purpose: Attract & inform prospective/new students
 * Security: Auto-redirect authenticated users to /student/home
 * Content: Feature showcase, chatbot demo, testimonials, CTAs
 */

import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '@core/services/auth.service';
import { PublicChatbotComponent } from '../public-chatbot/public-chatbot.component';

interface PortalFeature {
  icon: string;
  title: string;
  description: string;
  benefits: string[];
  color: string;
}

interface Testimonial {
  name: string;
  major: string;
  year: number;
  quote: string;
  rating: number;
}

@Component({
  selector: 'app-student-portal',
  standalone: true,
  imports: [
    CommonModule, 
    RouterModule, 
    MatCardModule, 
    MatButtonModule, 
    MatIconModule,
    PublicChatbotComponent
  ],
  templateUrl: './student-portal.component.html',
  styleUrls: ['./student-portal.component.scss']
})
export class StudentPortalComponent implements OnInit {
  
  // Inject services
  private authService = inject(AuthService);
  private router = inject(Router);
  
  features: PortalFeature[] = [
    {
      icon: 'calendar_today',
      title: 'Quản lý thời khóa biểu',
      description: 'Xem lịch học theo tuần, theo môn, theo giảng viên. Nhận thông báo tự động khi có thay đổi.',
      benefits: [
        'Xem lịch học theo thời gian thực',
        'Tìm kiếm phòng học và giảng viên',
        'Đồng bộ với Google Calendar',
        'Thông báo tự động khi có thay đổi'
      ],
      color: '#3B82F6'
    },
    {
      icon: 'assessment',
      title: 'Theo dõi kết quả học tập',
      description: 'Xem điểm số, GPA, bảng điểm chi tiết theo kỳ. Phân tích xu hướng học tập.',
      benefits: [
        'Xem điểm số và GPA theo kỳ',
        'Thống kê điểm theo môn học',
        'Biểu đồ xu hướng học tập',
        'So sánh với điểm trung bình khóa'
      ],
      color: '#10B981'
    },
    {
      icon: 'payments',
      title: 'Thanh toán học phí online',
      description: 'Tra cứu công nợ, thanh toán học phí qua VNPay/MoMo. Xem lịch sử giao dịch.',
      benefits: [
        'Tra cứu học phí theo kỳ',
        'Thanh toán online 24/7',
        'Hỗ trợ VNPay, MoMo, chuyển khoản',
        'Lịch sử giao dịch chi tiết'
      ],
      color: '#F59E0B'
    },
    {
      icon: 'chat',
      title: 'Chatbot AI hỗ trợ 24/7',
      description: 'Chatbot thông minh trả lời mọi thắc mắc về chương trình đào tạo, học phí, đăng ký môn học.',
      benefits: [
        'Hỗ trợ 24/7 bằng tiếng Việt',
        'Tra cứu chương trình đào tạo',
        'Tư vấn chọn ngành, chọn môn',
        'Giải đáp thắc mắc học phí'
      ],
      color: '#8B5CF6'
    },
    {
      icon: 'library_books',
      title: 'Thư viện tài liệu số',
      description: 'Truy cập tài liệu giảng dạy, bài giảng, đề thi mẫu từ thư viện số NTT.',
      benefits: [
        'Tài liệu giảng dạy đầy đủ',
        'Đề thi mẫu các kỳ trước',
        'Video bài giảng',
        'Tài liệu tham khảo từ giảng viên'
      ],
      color: '#EF4444'
    },
    {
      icon: 'notifications_active',
      title: 'Thông báo thông minh',
      description: 'Nhận thông báo tự động về học phí, lịch thi, kết quả học tập, sự kiện.',
      benefits: [
        'Thông báo học phí sắp đến hạn',
        'Nhắc lịch thi và deadline',
        'Thông báo kết quả học tập',
        'Cập nhật sự kiện từ trường'
      ],
      color: '#06B6D4'
    }
  ];

  testimonials: Testimonial[] = [
    {
      name: 'Nguyễn Văn A',
      major: 'Công nghệ thông tin',
      year: 21,
      quote: 'Portal giúp mình quản lý thời khóa biểu rất tiện lợi. Chatbot AI trả lời nhanh và chính xác, không cần chờ phòng đào tạo.',
      rating: 5
    },
    {
      name: 'Trần Thị B',
      major: 'Kinh tế',
      year: 22,
      quote: 'Thanh toán học phí online rất nhanh chóng, không phải xếp hàng ở quầy. Tính năng xem điểm cũng rất trực quan.',
      rating: 5
    },
    {
      name: 'Lê Văn C',
      major: 'Y khoa',
      year: 20,
      quote: 'Thông báo tự động giúp mình không bỏ lỡ deadline nào. Giao diện đơn giản, dễ sử dụng ngay cả với người ít am hiểu công nghệ.',
      rating: 4
    }
  ];

  constructor() {}

  ngOnInit(): void {
    // ✅ SECURITY: Auto-redirect logged-in users to their dashboard
    if (this.authService.isAuthenticated()) {
      console.log('🔒 User already authenticated - redirecting to Student Home');
      this.router.navigate(['/student/home']);
      return;
    }
    
    console.log('👁️ Public Student Portal - Marketing mode');
  }

  scrollToFeatures(): void {
    const featuresSection = document.getElementById('features');
    if (featuresSection) {
      featuresSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  scrollToChatbot(): void {
    const chatbotSection = document.getElementById('chatbot-demo');
    if (chatbotSection) {
      chatbotSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}