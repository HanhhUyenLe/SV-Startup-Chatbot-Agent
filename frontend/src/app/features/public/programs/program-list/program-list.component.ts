import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FormsModule } from '@angular/forms';
import { MajorService } from '../../../../core/services/major.service';
import { Major } from '../../../../shared/models/major.model';

@Component({
  selector: 'app-program-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    FormsModule
  ],
  templateUrl: './program-list.component.html',
  styleUrls: ['./program-list.component.scss']
})
export class ProgramListComponent implements OnInit {
  searchQuery: string = '';
  selectedCategory: string = 'all';
  
  allPrograms = signal<Major[]>([]);
  isLoading = signal<boolean>(false);
  error = signal<string | null>(null);

  // Các khối ngành (nhóm ngành) để lọc theo "khối" hơn là theo từng khoa
  categories = [
    { id: 'all', name: 'Tất cả' },
    { id: 'suc-khoe', name: 'Khối Sức khỏe' },
    { id: 'cong-nghe', name: 'Khối Công nghệ & Kỹ thuật' },
    { id: 'kinh-te', name: 'Khối Kinh tế & Quản trị' },
    { id: 'nghe-thuat', name: 'Khối Nghệ thuật' },
    { id: 'xa-hoi', name: 'Khối Khoa học xã hội' },
    { id: 'giao-duc', name: 'Khối Giáo dục' },
    { id: 'luat', name: 'Khối Luật' },
    { id: 'ngoai-ngu', name: 'Khối Ngoại ngữ' }
  ];

  constructor(private majorService: MajorService) {}

  ngOnInit(): void {
    this.loadPrograms();
  }

  /**
   * Load all programs from API
   */
  loadPrograms(): void {
    this.isLoading.set(true);
    this.error.set(null);

    this.majorService.getAllMajors().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.allPrograms.set(response.data);
          console.log('✅ Loaded', response.data.length, 'majors from database');
        }
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('❌ Error loading majors:', err);
        this.error.set('Không thể tải danh sách ngành học. Vui lòng thử lại sau.');
        this.isLoading.set(false);
      }
    });
  }

  /**
   * Get filtered programs based on search and category
   */
  get filteredPrograms(): Major[] {
    let results = this.allPrograms();

    // Filter by category (using major code mapped to khối ngành)
    if (this.selectedCategory !== 'all') {
      results = results.filter(p => {
        const groupId = this.getFacultyGroup(p);
        return groupId === this.selectedCategory;
      });
    }

    // Filter by search query
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase();
      results = results.filter(p =>
        p.name.toLowerCase().includes(query) ||
        p.code.toLowerCase().includes(query) ||
        (p.description && p.description.toLowerCase().includes(query))
      );
    }

    return results;
  }

  /**
   * Get faculty name by ID (temporary mapping - should come from API)
   */
  /**
   * Map major code -> khối ngành group id
   * Based on actual major codes from NTT data:
   * - Khối Sức khỏe: 772xxxx (Y khoa, Dược, Răng-Hàm-Mặt, Điều dưỡng, Xét nghiệm, Phục hồi chức năng, Y cổ truyền), 764xxxx (Thú y)
   * - Khối Kinh tế: 734xxxx (Quản trị, Marketing, Tài chính, Kế toán), 731xxxx (Kinh tế số)
   * - Khối Luật: 738xxxx (Luật)
   * - Khối Công nghệ: 742xxxx (Sinh học, Y sinh), 748xxxx (CNTT, Mạng, Phần mềm, AI), 746xxxx (Khoa học dữ liệu), 
   *                    751xxxx (Điện-Điện tử, Tự động hóa, Cơ điện tử, Ô tô, Logistics công nghệ), 
   *                    754xxxx (Công nghệ thực phẩm, Hóa học), 752xxxx (Y sinh, Vật lý y khoa),
   *                    758xxxx (Kiến trúc, Nội thất, Xây dựng), 785xxxx (Môi trường), 444xxxx (Vật liệu)
   * - Khối Xã hội: 722xxxx (Ngôn ngữ Anh, Trung), 731xxxx (Tâm lý, Đông phương), 732xxxx (Truyền thông, PR),
   *                781xxxx (Du lịch, Khách sạn, Nhà hàng)
   * - Khối Giáo dục: 714xxxx (Công nghệ giáo dục)
   * - Khối Nghệ thuật: 721xxxx (Thanh nhạc, Piano, Diễn viên, Thiết kế đồ họa, Thời trang, Múa)
   */
  getFacultyGroup(major?: Major): string {
    if (!major?.code) return 'other';
    
    const code = major.code.toUpperCase();
    
    // Khối Sức khỏe (772xxxx, 764xxxx)
    if (code.startsWith('772') || code.startsWith('764')) {
      return 'suc-khoe';
    }
    
    // Khối Kinh tế (734xxxx, 731xxxx - nhưng không phải 7310608 Đông phương học)
    if (code.startsWith('734') || 
        (code.startsWith('731') && !code.startsWith('73106') && !code.startsWith('73104'))) {
      return 'kinh-te';
    }
    
    // Khối Luật (738xxxx)
    if (code.startsWith('738')) {
      return 'luat';
    }
    
    // Khối Công nghệ (742, 748, 746, 751, 754, 752, 758, 785, 444)
    if (code.startsWith('742') || code.startsWith('748') || code.startsWith('746') ||
        code.startsWith('751') || code.startsWith('754') || code.startsWith('752') ||
        code.startsWith('758') || code.startsWith('785') || code.startsWith('444')) {
      return 'cong-nghe';
    }
    
    // Khối Xã hội (722xxxx Ngôn ngữ, 7310608 Đông phương, 7310401 Tâm lý, 732xxxx Truyền thông, 781xxxx Du lịch)
    if (code.startsWith('722') || code.startsWith('73106') || code.startsWith('73104') ||
        code.startsWith('732') || code.startsWith('781')) {
      return 'xa-hoi';
    }
    
    // Khối Giáo dục (714xxxx)
    if (code.startsWith('714')) {
      return 'giao-duc';
    }
    
    // Khối Nghệ thuật (721xxxx)
    if (code.startsWith('721')) {
      return 'nghe-thuat';
    }
    
    return 'other';
  }

  selectCategory(categoryId: string): void {
    this.selectedCategory = categoryId;
  }

  openChatbot(): void {
    console.log('Opening chatbot for program consultation...');
    // TODO: Integrate with actual chatbot widget
  }
}
