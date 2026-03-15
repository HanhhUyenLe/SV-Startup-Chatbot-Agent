import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialogModule } from '@angular/material/dialog';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { ToastrService } from 'ngx-toastr';

/**
 * Interface cho Q&A pair
 */
interface QAPair {
  id: number;
  question: string;
  answer: string;
  category: string;
  keywords: string[];
  confidence?: number;
  usageCount: number;
  avgSatisfaction?: number;
  status: 'active' | 'inactive' | 'draft';
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Interface cho category
 */
interface Category {
  id: string;
  name: string;
  count: number;
  color: string;
}

/**
 * Interface cho test result
 */
interface TestResult {
  question: string;
  answer: string;
  confidence: number;
  matchedQAPairId?: number;
  timestamp: Date;
}

@Component({
  selector: 'app-knowledge-base',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatTableModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatChipsModule,
    MatTooltipModule,
    MatDialogModule,
    MatProgressBarModule,
    MatSlideToggleModule
  ],
  templateUrl: './knowledge-base.component.html',
  styleUrls: ['./knowledge-base.component.scss']
})
export class KnowledgeBaseComponent implements OnInit {
  // Signals for reactive state
  qaPairs = signal<QAPair[]>([]);
  filteredPairs = signal<QAPair[]>([]);
  categories = signal<Category[]>([]);
  isLoading = signal(false);
  
  // Dialog state
  showDialog = signal(false);
  showTestDialog = signal(false);
  dialogMode: 'add' | 'edit' = 'add';
  selectedPair = signal<QAPair | null>(null);

  // Search & Filter
  searchQuery = signal('');
  selectedCategory = signal('all');
  selectedStatus = signal('all');

  // Test state
  testQuery = signal('');
  testResult = signal<TestResult | null>(null);
  isTestingisLoading = signal(false);

  // Form
  qaForm: FormGroup;

  // Table configuration
  displayedColumns: string[] = ['id', 'question', 'category', 'keywords', 'usageCount', 'satisfaction', 'status', 'actions'];
  pageSize = 10;
  pageIndex = 0;

  // Computed values
  totalItems = computed(() => this.filteredPairs().length);
  paginatedPairs = computed(() => {
    const start = this.pageIndex * this.pageSize;
    const end = start + this.pageSize;
    return this.filteredPairs().slice(start, end);
  });

  constructor(
    private fb: FormBuilder,
    private toastr: ToastrService
  ) {
    this.qaForm = this.fb.group({
      question: ['', [Validators.required, Validators.minLength(10)]],
      answer: ['', [Validators.required, Validators.minLength(20)]],
      category: ['', Validators.required],
      keywords: [''],
      status: ['active', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadKnowledgeBase();
    this.loadCategories();
  }

  /**
   * Load all Q&A pairs
   */
  loadKnowledgeBase(): void {
    this.isLoading.set(true);

    // Simulate API call
    setTimeout(() => {
      const pairs: QAPair[] = [
        {
          id: 1,
          question: 'Học phí năm 2025 của trường là bao nhiêu?',
          answer: 'Học phí năm 2025 dao động từ 15-25 triệu đồng/năm tùy theo ngành học. Ngành CNTT: 22 triệu, Kinh tế: 18 triệu, QTKD: 20 triệu. Sinh viên có thể trả theo học kỳ hoặc theo năm.',
          category: 'Học phí',
          keywords: ['học phí', '2025', 'chi phí', 'giá'],
          usageCount: 245,
          avgSatisfaction: 4.8,
          status: 'active',
          createdBy: 'Admin',
          createdAt: new Date('2024-01-15'),
          updatedAt: new Date('2024-11-01')
        },
        {
          id: 2,
          question: 'Cách đăng ký môn học trên hệ thống như thế nào?',
          answer: 'Để đăng ký môn học: 1) Đăng nhập vào portal.ntt.edu.vn, 2) Chọn menu "Đăng ký học phần", 3) Chọn học kỳ, 4) Tìm và chọn môn học, 5) Kiểm tra lịch và nhấn "Lưu". Lưu ý: Đăng ký trước 7 ngày khai giảng.',
          category: 'Đăng ký học',
          keywords: ['đăng ký', 'môn học', 'học phần', 'portal'],
          usageCount: 198,
          avgSatisfaction: 4.6,
          status: 'active',
          createdBy: 'Admin',
          createdAt: new Date('2024-01-20'),
          updatedAt: new Date('2024-10-15')
        },
        {
          id: 3,
          question: 'Lịch thi học kỳ 2 năm 2025 khi nào?',
          answer: 'Lịch thi học kỳ 2 năm 2025: Thi giữa kỳ từ 15/03-20/03, thi cuối kỳ từ 15/06-30/06. Lịch chi tiết từng môn sẽ được công bố trên portal 2 tuần trước kỳ thi. Sinh viên kiểm tra thường xuyên.',
          category: 'Lịch học',
          keywords: ['lịch thi', 'học kỳ 2', 'thi cuối kỳ', 'thi giữa kỳ'],
          usageCount: 176,
          avgSatisfaction: 4.5,
          status: 'active',
          createdBy: 'Admin',
          createdAt: new Date('2024-02-01'),
          updatedAt: new Date('2024-11-05')
        },
        {
          id: 4,
          question: 'Điều kiện để được xét học bổng là gì?',
          answer: 'Điều kiện xét học bổng: GPA ≥ 3.2, không có môn thi lại, điểm rèn luyện ≥ 70, hoàn thành đủ tín chỉ theo kế hoạch. Học bổng gồm: Khuyến khích học tập (3-5 triệu), Toàn phần (100% học phí), Một phần (50% học phí).',
          category: 'Học bổng',
          keywords: ['học bổng', 'điều kiện', 'GPA', 'xét học bổng'],
          usageCount: 154,
          avgSatisfaction: 4.7,
          status: 'active',
          createdBy: 'Admin',
          createdAt: new Date('2024-02-10'),
          updatedAt: new Date('2024-10-20')
        },
        {
          id: 5,
          question: 'Thủ tục chuyển ngành học ra sao?',
          answer: 'Thủ tục chuyển ngành: 1) Nộp đơn xin chuyển ngành, 2) Có điểm trung bình ≥ 2.5, 3) Chưa học quá 2 năm, 4) Phỏng vấn với khoa, 5) Đóng phí chuyển ngành 2 triệu. Thời gian xét: đầu mỗi học kỳ. Liên hệ phòng Đào tạo để biết thêm chi tiết.',
          category: 'Thủ tục',
          keywords: ['chuyển ngành', 'thủ tục', 'xin chuyển'],
          usageCount: 132,
          avgSatisfaction: 4.4,
          status: 'active',
          createdBy: 'Admin',
          createdAt: new Date('2024-02-15'),
          updatedAt: new Date('2024-10-10')
        },
        {
          id: 6,
          question: 'Địa chỉ và giờ làm việc của phòng Đào tạo?',
          answer: 'Phòng Đào tạo: Tòa A, Tầng 2, Phòng 201. Giờ làm việc: Thứ 2-6: 7h30-11h30 và 13h30-17h00, Thứ 7: 7h30-11h30 (chỉ giải quyết công việc gấp). Hotline: 028.1234.5678. Email: daotao@ntt.edu.vn',
          category: 'Thông tin',
          keywords: ['phòng đào tạo', 'địa chỉ', 'giờ làm việc', 'liên hệ'],
          usageCount: 118,
          avgSatisfaction: 4.9,
          status: 'active',
          createdBy: 'Admin',
          createdAt: new Date('2024-03-01'),
          updatedAt: new Date('2024-11-01')
        },
        {
          id: 7,
          question: 'Làm thế nào để xin giấy xác nhận sinh viên?',
          answer: 'Để xin giấy xác nhận: 1) Điền đơn tại portal.ntt.edu.vn/don-tu, 2) Nộp phí 20,000đ tại phòng Kế toán, 3) Nhận giấy sau 3 ngày làm việc tại phòng Hành chính. Có thể nhận nhanh trong ngày (phí 50,000đ) nếu cần gấp.',
          category: 'Thủ tục',
          keywords: ['giấy xác nhận', 'xác nhận sinh viên', 'thủ tục'],
          usageCount: 105,
          avgSatisfaction: 4.6,
          status: 'active',
          createdBy: 'Admin',
          createdAt: new Date('2024-03-10'),
          updatedAt: new Date('2024-10-25')
        },
        {
          id: 8,
          question: 'Thư viện mở cửa lúc mấy giờ?',
          answer: 'Thư viện trường mở cửa: Thứ 2-6: 7h00-21h00, Thứ 7: 7h00-17h00, Chủ nhật: 8h00-12h00. Trong kỳ thi cuối kỳ, thư viện mở cửa đến 23h00. Sinh viên cần mang thẻ sinh viên để vào thư viện.',
          category: 'Thông tin',
          keywords: ['thư viện', 'giờ mở cửa', 'thời gian'],
          usageCount: 89,
          avgSatisfaction: 4.8,
          status: 'active',
          createdBy: 'Admin',
          createdAt: new Date('2024-03-15'),
          updatedAt: new Date('2024-11-02')
        },
        {
          id: 9,
          question: 'Quy định về bảo lưu kết quả học tập?',
          answer: 'Bảo lưu kết quả: Sinh viên có thể bảo lưu tối đa 2 năm. Điều kiện: Có lý do chính đáng (sức khỏe, hoàn cảnh), nộp đơn trước 1 tháng, đã hoàn thành ít nhất 1 năm học. Phí bảo lưu: 2 triệu/năm. Liên hệ phòng Đào tạo.',
          category: 'Quy định',
          keywords: ['bảo lưu', 'quy định', 'nghỉ học'],
          usageCount: 76,
          avgSatisfaction: 4.3,
          status: 'active',
          createdBy: 'Admin',
          createdAt: new Date('2024-03-20'),
          updatedAt: new Date('2024-10-18')
        },
        {
          id: 10,
          question: 'Làm sao liên hệ phòng Tài chính?',
          answer: 'Phòng Tài chính: Tòa A, Tầng 1, Phòng 105. Giờ làm việc: Thứ 2-6: 7h30-11h30 và 13h30-17h00. Hotline: 028.1234.5679. Email: taichinh@ntt.edu.vn. Thanh toán học phí qua: Chuyển khoản (VCB 123456789) hoặc trực tiếp tại phòng.',
          category: 'Thông tin',
          keywords: ['phòng tài chính', 'thanh toán', 'học phí', 'liên hệ'],
          usageCount: 63,
          avgSatisfaction: 4.7,
          status: 'active',
          createdBy: 'Admin',
          createdAt: new Date('2024-04-01'),
          updatedAt: new Date('2024-11-03')
        },
        {
          id: 11,
          question: 'Điều kiện tốt nghiệp là gì?',
          answer: 'Điều kiện tốt nghiệp: Hoàn thành đủ tín chỉ (120-140 tín chỉ tùy ngành), GPA ≥ 2.0, không nợ học phí, hoàn thành khóa luận/thực tập, có chứng chỉ ngoại ngữ B1 trở lên, điểm rèn luyện TB ≥ 50.',
          category: 'Quy định',
          keywords: ['tốt nghiệp', 'điều kiện', 'GPA', 'tín chỉ'],
          usageCount: 142,
          avgSatisfaction: 4.6,
          status: 'active',
          createdBy: 'Admin',
          createdAt: new Date('2024-04-05'),
          updatedAt: new Date('2024-11-04')
        },
        {
          id: 12,
          question: 'Làm thế nào để đăng ký ký túc xá?',
          answer: 'Đăng ký ký túc xá: 1) Điền đơn online tại portal, 2) Ưu tiên sinh viên xa nhà (>50km), 3) Phí: 500,000đ/tháng (phòng 6 người), 800,000đ/tháng (phòng 4 người). Đăng ký trong tháng 6-7 hàng năm. Liên hệ: ktx@ntt.edu.vn',
          category: 'Dịch vụ',
          keywords: ['ký túc xá', 'ktx', 'chỗ ở', 'đăng ký'],
          usageCount: 95,
          avgSatisfaction: 4.5,
          status: 'active',
          createdBy: 'Admin',
          createdAt: new Date('2024-04-10'),
          updatedAt: new Date('2024-10-28')
        },
        {
          id: 13,
          question: 'Quy trình xin hoãn thi vì ốm là gì?',
          answer: 'Xin hoãn thi vì ốm: 1) Có giấy chứng nhận của bệnh viện, 2) Nộp đơn xin hoãn thi trong vòng 3 ngày, 3) Được phòng Đào tạo phê duyệt, 4) Thi bù theo lịch (thường sau 1-2 tuần). Lưu ý: Phải thông báo trước nếu có thể.',
          category: 'Thủ tục',
          keywords: ['hoãn thi', 'xin nghỉ thi', 'ốm', 'thi bù'],
          usageCount: 58,
          avgSatisfaction: 4.4,
          status: 'draft',
          createdBy: 'Editor1',
          createdAt: new Date('2024-04-15'),
          updatedAt: new Date('2024-10-30')
        },
        {
          id: 14,
          question: 'Trường có chương trình trao đổi sinh viên quốc tế không?',
          answer: 'Có. Trường có chương trình trao đổi với các trường tại Nhật Bản, Hàn Quốc, Singapore. Điều kiện: GPA ≥ 3.0, IELTS ≥ 5.5, hoàn thành 2 năm đầu. Thời gian: 1 học kỳ hoặc 1 năm. Học phí: Miễn hoặc giảm 50%. Liên hệ: quocte@ntt.edu.vn',
          category: 'Chương trình',
          keywords: ['trao đổi', 'quốc tế', 'du học', 'exchange'],
          usageCount: 47,
          avgSatisfaction: 4.8,
          status: 'active',
          createdBy: 'Admin',
          createdAt: new Date('2024-04-20'),
          updatedAt: new Date('2024-11-06')
        },
        {
          id: 15,
          question: 'Làm sao để tham gia CLB khoa học?',
          answer: 'Tham gia CLB khoa học: 1) Đăng ký tại portal/clb, 2) Tham gia buổi orientation đầu học kỳ, 3) Chọn nhóm nghiên cứu phù hợp. Hoạt động: Seminar hàng tuần, dự án nghiên cứu, tham gia hội thảo. Liên hệ: clbkhoahoc@ntt.edu.vn',
          category: 'Hoạt động',
          keywords: ['CLB', 'khoa học', 'nghiên cứu', 'tham gia'],
          usageCount: 38,
          avgSatisfaction: 4.6,
          status: 'active',
          createdBy: 'Admin',
          createdAt: new Date('2024-04-25'),
          updatedAt: new Date('2024-11-05')
        },
        {
          id: 16,
          question: 'Quy trình xin nghỉ học dài hạn?',
          answer: 'Nghỉ học dài hạn (>1 tháng): 1) Có lý do chính đáng, 2) Nộp đơn xin nghỉ kèm giấy tờ chứng minh, 3) Được phòng Đào tạo phê duyệt, 4) Bảo lưu kết quả nếu cần. Lưu ý: Chỉ được nghỉ tối đa 2 năm trong toàn khóa học.',
          category: 'Quy định',
          keywords: ['nghỉ học', 'dài hạn', 'bảo lưu'],
          usageCount: 29,
          avgSatisfaction: 4.2,
          status: 'draft',
          createdBy: 'Editor2',
          createdAt: new Date('2024-05-01'),
          updatedAt: new Date('2024-11-01')
        },
        {
          id: 17,
          question: 'Cách đăng ký thực tập doanh nghiệp?',
          answer: 'Đăng ký thực tập: 1) Chọn doanh nghiệp từ danh sách hoặc tự tìm, 2) Điền đơn tại portal, 3) Nộp CV và đơn xin thực tập, 4) Được doanh nghiệp chấp nhận, 5) Ký hợp đồng 3 bên. Thời gian: Học kỳ 7-8, tối thiểu 2 tháng. Liên hệ: trungtamthuctap@ntt.edu.vn',
          category: 'Thực tập',
          keywords: ['thực tập', 'doanh nghiệp', 'internship'],
          usageCount: 112,
          avgSatisfaction: 4.7,
          status: 'active',
          createdBy: 'Admin',
          createdAt: new Date('2024-05-05'),
          updatedAt: new Date('2024-11-07')
        },
        {
          id: 18,
          question: 'Điều kiện để được vay vốn sinh viên?',
          answer: 'Vay vốn sinh viên: Hộ nghèo/cận nghèo, GPA ≥ 2.0, có giấy xác nhận của chính quyền địa phương. Mức vay: Tối đa 1 triệu/tháng, lãi suất 0%. Trả nợ sau tốt nghiệp 2 năm. Nộp hồ sơ tại phòng Công tác sinh viên đầu mỗi học kỳ.',
          category: 'Hỗ trợ',
          keywords: ['vay vốn', 'tài chính', 'hỗ trợ', 'sinh viên nghèo'],
          usageCount: 84,
          avgSatisfaction: 4.5,
          status: 'active',
          createdBy: 'Admin',
          createdAt: new Date('2024-05-10'),
          updatedAt: new Date('2024-11-02')
        },
        {
          id: 19,
          question: 'Làm sao để thi lại môn học?',
          answer: 'Thi lại môn học: 1) Đăng ký thi lại trên portal (phí 200,000đ/môn), 2) Thi vào đợt thi lại (thường sau 2 tuần thi chính), 3) Điểm thi lại tối đa là 5.0. Lưu ý: Được thi lại tối đa 3 lần/môn. Nếu không đạt, phải học lại.',
          category: 'Quy định',
          keywords: ['thi lại', 'học lại', 'điểm', 'đăng ký'],
          usageCount: 126,
          avgSatisfaction: 4.3,
          status: 'active',
          createdBy: 'Admin',
          createdAt: new Date('2024-05-15'),
          updatedAt: new Date('2024-11-04')
        },
        {
          id: 20,
          question: 'Trường có hỗ trợ tìm việc làm sau tốt nghiệp không?',
          answer: 'Có. Trung tâm Tư vấn nghề nghiệp hỗ trợ: CV writing, mock interview, job fair (2 lần/năm), kết nối doanh nghiệp, career talk. Tỷ lệ có việc sau 6 tháng tốt nghiệp: 85%. Đăng ký tư vấn: career@ntt.edu.vn hoặc đến phòng B201.',
          category: 'Hỗ trợ',
          keywords: ['việc làm', 'tuyển dụng', 'career', 'job'],
          usageCount: 97,
          avgSatisfaction: 4.6,
          status: 'active',
          createdBy: 'Admin',
          createdAt: new Date('2024-05-20'),
          updatedAt: new Date('2024-11-06')
        }
      ];

      this.qaPairs.set(pairs);
      this.applyFilters();
      this.isLoading.set(false);
    }, 800);
  }

  /**
   * Load categories
   */
  loadCategories(): void {
    const categories: Category[] = [
      { id: 'hoc-phi', name: 'Học phí', count: 1, color: '#667eea' },
      { id: 'dang-ky-hoc', name: 'Đăng ký học', count: 1, color: '#4facfe' },
      { id: 'lich-hoc', name: 'Lịch học', count: 1, color: '#43e97b' },
      { id: 'hoc-bong', name: 'Học bổng', count: 1, color: '#fa709a' },
      { id: 'thu-tuc', name: 'Thủ tục', count: 3, color: '#30cfd0' },
      { id: 'thong-tin', name: 'Thông tin', count: 3, color: '#a8edea' },
      { id: 'quy-dinh', name: 'Quy định', count: 4, color: '#f39c12' },
      { id: 'dich-vu', name: 'Dịch vụ', count: 1, color: '#e74c3c' },
      { id: 'chuong-trinh', name: 'Chương trình', count: 1, color: '#9b59b6' },
      { id: 'hoat-dong', name: 'Hoạt động', count: 1, color: '#3498db' },
      { id: 'thuc-tap', name: 'Thực tập', count: 1, color: '#2ecc71' },
      { id: 'ho-tro', name: 'Hỗ trợ', count: 2, color: '#e67e22' }
    ];

    this.categories.set(categories);
  }

  /**
   * Apply search and filters
   */
  applyFilters(): void {
    let filtered = this.qaPairs();

    // Search filter
    const query = this.searchQuery().toLowerCase();
    if (query) {
      filtered = filtered.filter(pair =>
        pair.question.toLowerCase().includes(query) ||
        pair.answer.toLowerCase().includes(query) ||
        pair.keywords.some(k => k.toLowerCase().includes(query))
      );
    }

    // Category filter
    if (this.selectedCategory() !== 'all') {
      filtered = filtered.filter(pair => pair.category === this.selectedCategory());
    }

    // Status filter
    if (this.selectedStatus() !== 'all') {
      filtered = filtered.filter(pair => pair.status === this.selectedStatus());
    }

    this.filteredPairs.set(filtered);
    this.pageIndex = 0; // Reset to first page
  }

  /**
   * Search handler
   */
  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchQuery.set(input.value);
    this.applyFilters();
  }

  /**
   * Category filter handler
   */
  onCategoryChange(category: string): void {
    this.selectedCategory.set(category);
    this.applyFilters();
  }

  /**
   * Status filter handler
   */
  onStatusChange(status: string): void {
    this.selectedStatus.set(status);
    this.applyFilters();
  }

  /**
   * Pagination handler
   */
  onPageChange(event: PageEvent): void {
    this.pageSize = event.pageSize;
    this.pageIndex = event.pageIndex;
  }

  /**
   * Open add dialog
   */
  openAddDialog(): void {
    this.dialogMode = 'add';
    this.selectedPair.set(null);
    this.qaForm.reset({
      status: 'active'
    });
    this.showDialog.set(true);
  }

  /**
   * Open edit dialog
   */
  openEditDialog(pair: QAPair): void {
    this.dialogMode = 'edit';
    this.selectedPair.set(pair);
    this.qaForm.patchValue({
      question: pair.question,
      answer: pair.answer,
      category: pair.category,
      keywords: pair.keywords.join(', '),
      status: pair.status
    });
    this.showDialog.set(true);
  }

  /**
   * Close dialog
   */
  closeDialog(): void {
    this.showDialog.set(false);
    this.qaForm.reset();
  }

  /**
   * Save Q&A pair
   */
  saveQAPair(): void {
    if (this.qaForm.invalid) {
      this.toastr.error('Vui lòng điền đầy đủ thông tin', 'Lỗi');
      return;
    }

    const formValue = this.qaForm.value;
    const keywords = formValue.keywords
      ? formValue.keywords.split(',').map((k: string) => k.trim()).filter((k: string) => k)
      : [];

    if (this.dialogMode === 'add') {
      // Create new
      const newPair: QAPair = {
        id: this.qaPairs().length + 1,
        question: formValue.question,
        answer: formValue.answer,
        category: formValue.category,
        keywords,
        usageCount: 0,
        status: formValue.status,
        createdBy: 'Admin',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      this.qaPairs.set([...this.qaPairs(), newPair]);
      this.toastr.success('Đã thêm cặp Q&A mới', 'Thành công');
    } else {
      // Update existing
      const updated = this.qaPairs().map(pair => {
        if (pair.id === this.selectedPair()?.id) {
          return {
            ...pair,
            question: formValue.question,
            answer: formValue.answer,
            category: formValue.category,
            keywords,
            status: formValue.status,
            updatedAt: new Date()
          };
        }
        return pair;
      });

      this.qaPairs.set(updated);
      this.toastr.success('Đã cập nhật cặp Q&A', 'Thành công');
    }

    this.applyFilters();
    this.closeDialog();
  }

  /**
   * Delete Q&A pair
   */
  deleteQAPair(pair: QAPair): void {
    if (confirm(`Bạn có chắc muốn xóa câu hỏi "${pair.question}"?`)) {
      const filtered = this.qaPairs().filter(p => p.id !== pair.id);
      this.qaPairs.set(filtered);
      this.applyFilters();
      this.toastr.success('Đã xóa cặp Q&A', 'Thành công');
    }
  }

  /**
   * Toggle status
   */
  toggleStatus(pair: QAPair): void {
    const newStatus: 'active' | 'inactive' = pair.status === 'active' ? 'inactive' : 'active';
    const updated = this.qaPairs().map(p => {
      if (p.id === pair.id) {
        return { ...p, status: newStatus };
      }
      return p;
    });

    this.qaPairs.set(updated);
    this.applyFilters();
    this.toastr.success(`Đã ${newStatus === 'active' ? 'kích hoạt' : 'vô hiệu hóa'} cặp Q&A`, 'Thành công');
  }

  /**
   * Open test dialog
   */
  openTestDialog(): void {
    this.testQuery.set('');
    this.testResult.set(null);
    this.showTestDialog.set(true);
  }

  /**
   * Close test dialog
   */
  closeTestDialog(): void {
    this.showTestDialog.set(false);
  }

  /**
   * Test chatbot with question
   */
  testChatbot(): void {
    const query = this.testQuery().toLowerCase();
    if (!query) {
      this.toastr.warning('Vui lòng nhập câu hỏi', 'Cảnh báo');
      return;
    }

    this.isTestingisLoading.set(true);

    // Simulate chatbot API call
    setTimeout(() => {
      // Simple keyword matching
      let bestMatch: QAPair | null = null;
      let bestScore = 0;

      this.qaPairs().forEach(pair => {
        if (pair.status !== 'active') return;

        let score = 0;
        
        // Check question similarity
        if (pair.question.toLowerCase().includes(query)) {
          score += 50;
        }

        // Check keywords
        pair.keywords.forEach(keyword => {
          if (query.includes(keyword.toLowerCase())) {
            score += 20;
          }
        });

        if (score > bestScore) {
          bestScore = score;
          bestMatch = pair;
        }
      });

      if (bestMatch && bestScore > 30) {
        this.testResult.set({
          question: query,
          answer: (bestMatch as QAPair).answer,
          confidence: Math.min(bestScore / 100, 0.98),
          matchedQAPairId: (bestMatch as QAPair).id,
          timestamp: new Date()
        });
      } else {
        this.testResult.set({
          question: query,
          answer: 'Xin lỗi, tôi chưa tìm thấy câu trả lời phù hợp cho câu hỏi này. Vui lòng thử lại với cách diễn đạt khác hoặc liên hệ bộ phận hỗ trợ.',
          confidence: 0.1,
          timestamp: new Date()
        });
      }

      this.isTestingisLoading.set(false);
    }, 1500);
  }

  /**
   * Import Q&A from Excel
   */
  importFromExcel(): void {
    console.log('Import from Excel');
    this.toastr.info('Tính năng đang phát triển', 'Thông báo');
    // TODO: Implement Excel import
  }

  /**
   * Export Q&A to Excel
   */
  exportToExcel(): void {
    console.log('Export to Excel');
    this.toastr.info('Tính năng đang phát triển', 'Thông báo');
    // TODO: Implement Excel export
  }

  /**
   * Get status class
   */
  getStatusClass(status: string): string {
    const classes: { [key: string]: string } = {
      'active': 'status-active',
      'inactive': 'status-inactive',
      'draft': 'status-draft'
    };
    return classes[status] || '';
  }

  /**
   * Get status label
   */
  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'active': 'Hoạt động',
      'inactive': 'Đình chỉ',
      'draft': 'Nháp'
    };
    return labels[status] || status;
  }

  /**
   * Get confidence color
   */
  getConfidenceColor(confidence: number): string {
    if (confidence >= 0.8) return 'success';
    if (confidence >= 0.5) return 'warning';
    return 'danger';
  }

  /**
   * Get stats
   */
  getTotalActive(): number {
    return this.qaPairs().filter(p => p.status === 'active').length;
  }

  getTotalDraft(): number {
    return this.qaPairs().filter(p => p.status === 'draft').length;
  }

  getTotalUsage(): number {
    return this.qaPairs().reduce((sum, p) => sum + p.usageCount, 0);
  }

  getAvgSatisfaction(): number {
    const withSatisfaction = this.qaPairs().filter(p => p.avgSatisfaction);
    if (withSatisfaction.length === 0) return 0;
    const sum = withSatisfaction.reduce((s, p) => s + (p.avgSatisfaction || 0), 0);
    return sum / withSatisfaction.length;
  }
}
