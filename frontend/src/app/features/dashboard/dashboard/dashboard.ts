import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { AuthService } from '@core/services/auth.service';
import { Student, User } from '@shared/models';

@Component({
  selector: 'app-dashboard',
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatChipsModule,
    MatDividerModule,
    MatProgressBarModule,
    MatTooltipModule,
    MatMenuModule
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  
  // State signals
  currentUser = signal<User | null>(null);
  studentData = signal<Student | null>(null);
  isLoading = signal(true);
  
  // Quick links
  quickLinks = [
    {
      title: 'Chatbot Hỗ trợ',
      description: 'Hỏi đáp với AI về thông tin trường',
      icon: 'smart_toy',
      route: '/chatbot',
      color: 'primary'
    },
    {
      title: 'Lịch học',
      description: 'Xem lịch học trong tuần',
      icon: 'calendar_today',
      route: '/schedule',
      color: 'accent'
    },
    {
      title: 'Điểm số',
      description: 'Tra cứu điểm các môn học',
      icon: 'grade',
      route: '/grades',
      color: 'warn'
    },
    {
      title: 'Tài liệu',
      description: 'Tài liệu học tập và tham khảo',
      icon: 'menu_book',
      route: '/documents',
      color: 'primary'
    },
    {
      title: 'Thông báo',
      description: 'Xem thông báo từ nhà trường',
      icon: 'notifications',
      route: '/notifications',
      color: 'accent'
    },
    {
      title: 'Hồ sơ',
      description: 'Quản lý thông tin cá nhân',
      icon: 'person',
      route: '/profile',
      color: 'warn'
    }
  ];

  // Announcements (mock data)
  announcements = [
    {
      id: 1,
      title: 'Thông báo lịch nghỉ Tết Nguyên Đán 2025',
      date: new Date('2025-01-15'),
      type: 'important',
      excerpt: 'Nhà trường thông báo lịch nghỉ Tết Nguyên Đán từ ngày 25/1/2025...'
    },
    {
      id: 2,
      title: 'Đăng ký môn học kỳ 2 năm học 2024-2025',
      date: new Date('2025-01-10'),
      type: 'deadline',
      excerpt: 'Sinh viên đăng ký môn học trước ngày 20/1/2025...'
    },
    {
      id: 3,
      title: 'Hội thảo "Kỹ năng mềm cho sinh viên"',
      date: new Date('2025-01-08'),
      type: 'event',
      excerpt: 'Tham gia hội thảo miễn phí vào thứ 7 tuần này...'
    }
  ];

  ngOnInit(): void {
    this.loadUserData();
  }

  private loadUserData(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser.set(user);
      // Wrap in setTimeout to avoid ExpressionChangedAfterItHasBeenCheckedError
      setTimeout(() => {
        this.isLoading.set(false);
      });
      
      // In real app, load student data from API
      // For now, create mock student data
      if (user) {
        this.studentData.set({
          id: 1,
          user_id: user.id,
          student_code: 'NTT2024001',
          major_id: 1,
          phone: '0901234567',
          address: 'TP. Hồ Chí Minh',
          date_of_birth: new Date('2002-05-15'),
          gender: 'male',
          status: 'active',
          gpa: 3.45,
          enrollment_year: 2024,
          photo_url: undefined,
          created_at: new Date(),
          updated_at: new Date()
        } as Student);
      }
    });
  }

  // Get greeting based on time
  getGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Chào buổi sáng';
    if (hour < 18) return 'Chào buổi chiều';
    return 'Chào buổi tối';
  }

  // Get status label
  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      'active': 'Đang học',
      'inactive': 'Tạm dừng',
      'graduated': 'Đã tốt nghiệp',
      'suspended': 'Bị đình chỉ'
    };
    return labels[status] || status;
  }

  // Get status color
  getStatusColor(status: string): string {
    const colors: Record<string, string> = {
      'active': 'primary',
      'inactive': 'warn',
      'graduated': 'accent',
      'suspended': 'warn'
    };
    return colors[status] || '';
  }

  // Get GPA color
  getGpaColor(gpa: number | undefined): string {
    if (!gpa) return 'warn';
    if (gpa >= 3.6) return 'primary';
    if (gpa >= 3.0) return 'accent';
    if (gpa >= 2.0) return 'warn';
    return 'warn';
  }

  // Get GPA percentage
  getGpaPercentage(gpa: number | undefined): number {
    return ((gpa || 0) / 4.0) * 100;
  }

  // Get current year
  getCurrentYear(): number {
    return new Date().getFullYear();
  }

  // Get student year
  getStudentYear(): number {
    const enrollmentYear = this.studentData()?.enrollment_year || this.getCurrentYear();
    return this.getCurrentYear() - enrollmentYear + 1;
  }

  // Get announcement type icon
  getAnnouncementIcon(type: string): string {
    const icons: Record<string, string> = {
      'important': 'priority_high',
      'deadline': 'event',
      'event': 'celebration',
      'general': 'info'
    };
    return icons[type] || 'announcement';
  }

  // Get announcement type color
  getAnnouncementColor(type: string): string {
    const colors: Record<string, string> = {
      'important': 'warn',
      'deadline': 'accent',
      'event': 'primary',
      'general': ''
    };
    return colors[type] || '';
  }

  // Format date
  formatDate(date: Date): string {
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(date);
  }

  // Get user initials
  getUserInitials(): string {
    const fullName = this.currentUser()?.full_name || '';
    return fullName
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  }

  // Logout
  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }
}
