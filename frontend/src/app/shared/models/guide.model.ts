/**
 * Guide & Content Models for Public Website
 */

export interface Guide {
  id: string;
  title: string;
  slug: string;
  section: GuideSection;
  category: string;
  contentType: ContentType;
  content: GuideContent;
  pdfUrl?: string;
  markdownUrl?: string;
  externalUrl?: string;
  order: number;
  metadata: GuideMeta;
  published: boolean;
}

export type GuideSection = 'enrollment' | 'academic' | 'procedures' | 'useful';

export enum ContentType {
  HTML = 'html',
  PDF = 'pdf',
  EXTERNAL_LINK = 'external',
  MARKDOWN = 'markdown'
}

export interface GuideContent {
  type: ContentType;
  html?: string;
  markdown?: string;
  pdfUrl?: string;
  externalUrl?: string;
}

export interface GuideMeta {
  breadcrumbs: string[];
  relatedGuides: { id: string; title: string; slug: string }[];
  tags: string[];
  lastUpdated: Date;
  views: number;
}

export type GuideCategory = 
  | 'huong-dan-nhap-hoc'
  | 'sinh-hoat-hoc-tap'
  | 'thu-tuc-quy-trinh'
  | 'thong-tin-huu-ich';

export interface MenuItem {
  id: string;
  title: string;
  slug: string;
  category: GuideCategory;
  icon?: string;
  route?: string;
  external_link?: boolean;
  children?: MenuItem[];
}

export interface SidebarMenu {
  category_title: string;
  category_slug: GuideCategory;
  icon: string;
  items: MenuItem[];
}

/**
 * Danh sách các menu sidebar
 */
export const SIDEBAR_MENUS: SidebarMenu[] = [
  {
    category_title: 'Hướng dẫn nhập học',
    category_slug: 'huong-dan-nhap-hoc',
    icon: 'school',
    items: [
      {
        id: 'hotline',
        title: 'Hotline hỗ trợ Tân sinh viên cần biết',
        slug: 'hotline-ho-tro',
        category: 'huong-dan-nhap-hoc',
        icon: 'phone',
        route: '/guides/huong-dan-nhap-hoc/hotline-ho-tro'
      },
      {
        id: 'thoi-gian-dia-diem',
        title: 'Thời gian và địa điểm nhập học',
        slug: 'thoi-gian-dia-diem-nhap-hoc',
        category: 'huong-dan-nhap-hoc',
        icon: 'schedule',
        route: '/guides/huong-dan-nhap-hoc/thoi-gian-dia-diem-nhap-hoc'
      },
      {
        id: 'tra-cuu-thong-tin',
        title: 'Tra cứu thông tin trúng tuyển',
        slug: 'tra-cuu-thong-tin-trung-tuyen',
        category: 'huong-dan-nhap-hoc',
        icon: 'search',
        external_link: true,
        route: 'https://tuyensinh.nttu.edu.vn/tra-cuu'
      },
      {
        id: 'huong-dan-nhap-hoc-2025',
        title: 'Hướng dẫn tân sinh viên nhập học 2025-2026',
        slug: 'huong-dan-tan-sinh-vien-nhap-hoc-2025-2026',
        category: 'huong-dan-nhap-hoc',
        icon: 'description',
        route: '/guides/huong-dan-nhap-hoc/huong-dan-tan-sinh-vien-nhap-hoc-2025-2026'
      },
      {
        id: 'xu-ly-sai-sot',
        title: 'Hướng dẫn xử lý sai sót thông tin hồ sơ',
        slug: 'xu-ly-sai-sot-thong-tin-ho-so',
        category: 'huong-dan-nhap-hoc',
        icon: 'error_outline',
        route: '/guides/huong-dan-nhap-hoc/xu-ly-sai-sot-thong-tin-ho-so'
      },
      {
        id: 'danh-muc-ho-so',
        title: 'Hướng dẫn danh mục các loại hồ sơ nhập học',
        slug: 'danh-muc-cac-loai-ho-so-nhap-hoc',
        category: 'huong-dan-nhap-hoc',
        icon: 'folder_open',
        route: '/guides/huong-dan-nhap-hoc/danh-muc-cac-loai-ho-so-nhap-hoc'
      },
      {
        id: 'so-tai-khoan',
        title: 'Số tài khoản đóng học phí',
        slug: 'so-tai-khoan-dong-hoc-phi',
        category: 'huong-dan-nhap-hoc',
        icon: 'account_balance',
        route: '/guides/huong-dan-nhap-hoc/so-tai-khoan-dong-hoc-phi'
      },
      {
        id: 'so-do-bo-tri',
        title: 'Sơ đồ bố trí khu vực nhập học',
        slug: 'so-do-bo-tri-khu-vuc-nhap-hoc',
        category: 'huong-dan-nhap-hoc',
        icon: 'map',
        route: '/guides/huong-dan-nhap-hoc/so-do-bo-tri-khu-vuc-nhap-hoc'
      }
    ]
  },
  {
    category_title: 'Sinh hoạt & Học tập',
    category_slug: 'sinh-hoat-hoc-tap',
    icon: 'auto_stories',
    items: [
      {
        id: 'cong-thong-tin-sv',
        title: 'Hướng dẫn sử dụng cổng thông tin SV',
        slug: 'huong-dan-su-dung-cong-thong-tin-sv',
        category: 'sinh-hoat-hoc-tap',
        icon: 'web',
        route: '/guides/sinh-hoat-hoc-tap/huong-dan-su-dung-cong-thong-tin-sv'
      },
      {
        id: 'cap-nhat-thong-tin',
        title: 'Hướng dẫn cập nhật thông tin sinh viên',
        slug: 'huong-dan-cap-nhat-thong-tin-sinh-vien',
        category: 'sinh-hoat-hoc-tap',
        icon: 'edit',
        route: '/guides/sinh-hoat-hoc-tap/huong-dan-cap-nhat-thong-tin-sinh-vien'
      },
      {
        id: 'hoc-tap-zoom',
        title: 'Hướng dẫn học tập trực tuyến với Zoom',
        slug: 'huong-dan-hoc-tap-truc-tuyen-voi-zoom',
        category: 'sinh-hoat-hoc-tap',
        icon: 'videocam',
        route: '/guides/sinh-hoat-hoc-tap/huong-dan-hoc-tap-truc-tuyen-voi-zoom'
      },
      {
        id: 'tai-khoan-mail',
        title: 'Hướng dẫn sử dụng tài khoản mail Hufi',
        slug: 'huong-dan-su-dung-tai-khoan-mail-hufi',
        category: 'sinh-hoat-hoc-tap',
        icon: 'email',
        route: '/guides/sinh-hoat-hoc-tap/huong-dan-su-dung-tai-khoan-mail-hufi'
      },
      {
        id: 'ms-teams',
        title: 'Hướng dẫn học tập trực tuyến với MS team',
        slug: 'huong-dan-hoc-tap-truc-tuyen-voi-ms-teams',
        category: 'sinh-hoat-hoc-tap',
        icon: 'groups',
        route: '/guides/sinh-hoat-hoc-tap/huong-dan-hoc-tap-truc-tuyen-voi-ms-teams'
      },
      {
        id: 'thu-vien',
        title: 'Hướng dẫn sử dụng thư viện',
        slug: 'huong-dan-su-dung-thu-vien',
        category: 'sinh-hoat-hoc-tap',
        icon: 'local_library',
        route: '/guides/sinh-hoat-hoc-tap/huong-dan-su-dung-thu-vien'
      },
      {
        id: 'ky-tuc-xa',
        title: 'Hướng dẫn đăng ký Ký túc xá',
        slug: 'huong-dan-dang-ky-ky-tuc-xa',
        category: 'sinh-hoat-hoc-tap',
        icon: 'hotel',
        route: '/guides/sinh-hoat-hoc-tap/huong-dan-dang-ky-ky-tuc-xa'
      },
      {
        id: 'tim-nha-tro',
        title: 'Hướng dẫn đăng ký tìm nhà trọ',
        slug: 'huong-dan-dang-ky-tim-nha-tro',
        category: 'sinh-hoat-hoc-tap',
        icon: 'home',
        route: '/guides/sinh-hoat-hoc-tap/huong-dan-dang-ky-tim-nha-tro'
      },
      {
        id: 'sinh-hoat-cdsv',
        title: 'Hướng dẫn tham gia sinh hoạt CDSV đầu khoá',
        slug: 'huong-dan-tham-gia-sinh-hoat-cdsv-dau-khoa',
        category: 'sinh-hoat-hoc-tap',
        icon: 'celebration',
        route: '/guides/sinh-hoat-hoc-tap/huong-dan-tham-gia-sinh-hoat-cdsv-dau-khoa'
      },
      {
        id: 'cap-lai-mat-khau',
        title: 'Hướng dẫn cấp lại mật khẩu tài khoản sinh viên',
        slug: 'huong-dan-cap-lai-mat-khau-tai-khoan-sinh-vien',
        category: 'sinh-hoat-hoc-tap',
        icon: 'lock_reset',
        route: '/guides/sinh-hoat-hoc-tap/huong-dan-cap-lai-mat-khau-tai-khoan-sinh-vien'
      },
      {
        id: 'bao-hiem-y-te',
        title: 'Hướng dẫn kê khai thông tin bảo hiểm y tế',
        slug: 'huong-dan-ke-khai-thong-tin-bao-hiem-y-te',
        category: 'sinh-hoat-hoc-tap',
        icon: 'medical_services',
        route: '/guides/sinh-hoat-hoc-tap/huong-dan-ke-khai-thong-tin-bao-hiem-y-te'
      }
    ]
  },
  {
    category_title: 'Thủ tục & Quy trình',
    category_slug: 'thu-tuc-quy-trinh',
    icon: 'assignment',
    items: [
      {
        id: 'chuyen-sinh-hoat-doan',
        title: 'Hướng dẫn thủ tục chuyển sinh hoạt đoàn',
        slug: 'huong-dan-thu-tuc-chuyen-sinh-hoat-doan',
        category: 'thu-tuc-quy-trinh',
        icon: 'transfer_within_a_station',
        route: '/guides/thu-tuc-quy-trinh/huong-dan-thu-tuc-chuyen-sinh-hoat-doan'
      },
      {
        id: 'chuyen-sinh-hoat-dang',
        title: 'Hướng dẫn thủ tục chuyển sinh hoạt đảng',
        slug: 'huong-dan-thu-tuc-chuyen-sinh-hoat-dang',
        category: 'thu-tuc-quy-trinh',
        icon: 'transfer_within_a_station',
        route: '/guides/thu-tuc-quy-trinh/huong-dan-thu-tuc-chuyen-sinh-hoat-dang'
      },
      {
        id: 'giay-xac-nhan-sv',
        title: 'Hướng dẫn đăng ký giấy xác nhận là SV',
        slug: 'huong-dan-dang-ky-giay-xac-nhan-la-sv',
        category: 'thu-tuc-quy-trinh',
        icon: 'verified',
        route: '/guides/thu-tuc-quy-trinh/huong-dan-dang-ky-giay-xac-nhan-la-sv'
      },
      {
        id: 'doi-tuong-chinh-sach',
        title: 'Hướng dẫn nộp hồ sơ đối tượng chính sách',
        slug: 'huong-dan-nop-ho-so-doi-tuong-chinh-sach',
        category: 'thu-tuc-quy-trinh',
        icon: 'policy',
        route: '/guides/thu-tuc-quy-trinh/huong-dan-nop-ho-so-doi-tuong-chinh-sach'
      },
      {
        id: 'tham-gia-clb',
        title: 'Hướng dẫn tham gia các CLB/Đội/Nhóm SV',
        slug: 'huong-dan-tham-gia-cac-clb-doi-nhom-sv',
        category: 'thu-tuc-quy-trinh',
        icon: 'groups',
        route: '/guides/thu-tuc-quy-trinh/huong-dan-tham-gia-cac-clb-doi-nhom-sv'
      },
      {
        id: 'dong-phuc',
        title: 'Hướng dẫn đăng ký đồng phục sinh viên',
        slug: 'huong-dan-dang-ky-dong-phuc-sinh-vien',
        category: 'thu-tuc-quy-trinh',
        icon: 'checkroom',
        route: '/guides/thu-tuc-quy-trinh/huong-dan-dang-ky-dong-phuc-sinh-vien'
      },
      {
        id: 'chup-hinh-the',
        title: 'Hướng dẫn chụp hình và làm thẻ sinh viên',
        slug: 'huong-dan-chup-hinh-va-lam-the-sinh-vien',
        category: 'thu-tuc-quy-trinh',
        icon: 'badge',
        route: '/guides/thu-tuc-quy-trinh/huong-dan-chup-hinh-va-lam-the-sinh-vien'
      }
    ]
  },
  {
    category_title: 'Một số thông tin hữu tích',
    category_slug: 'thong-tin-huu-ich',
    icon: 'info',
    items: [
      {
        id: 'dia-chi-phong-ban',
        title: 'Địa chỉ các phòng ban/Khoa/Trung tâm',
        slug: 'dia-chi-cac-phong-ban-khoa-trung-tam',
        category: 'thong-tin-huu-ich',
        icon: 'location_on',
        route: '/guides/thong-tin-huu-ich/dia-chi-cac-phong-ban-khoa-trung-tam'
      },
      {
        id: 'so-do-duong-di',
        title: 'Sơ đồ đường đi các cơ sở đào tạo',
        slug: 'so-do-duong-di-cac-co-so-dao-tao',
        category: 'thong-tin-huu-ich',
        icon: 'directions',
        external_link: true,
        route: 'https://maps.google.com/?q=140+Le+Trong+Tan'
      },
      {
        id: 'so-tay-sinh-vien',
        title: 'Sổ tay sinh viên',
        slug: 'so-tay-sinh-vien',
        category: 'thong-tin-huu-ich',
        icon: 'menu_book',
        external_link: true,
        route: 'https://nttu.edu.vn/so-tay-sinh-vien.pdf'
      },
      {
        id: 'thoi-gian-bieu',
        title: 'Thời gian biểu các tiết học trong ngày',
        slug: 'thoi-gian-bieu-cac-tiet-hoc-trong-ngay',
        category: 'thong-tin-huu-ich',
        icon: 'access_time',
        route: '/guides/thong-tin-huu-ich/thoi-gian-bieu-cac-tiet-hoc-trong-ngay'
      }
    ]
  }
];

/**
 * Hotline contact data
 */
export interface HotlineContact {
  stt: number;
  department: string;
  person_in_charge: string;
  phone: string;
  person_support: string;
}

export const HOTLINE_CONTACTS: HotlineContact[] = [
  {
    stt: 1,
    department: 'Thông tin tuyển sinh',
    person_in_charge: 'Trung tâm Tuyển sinh - Nơi Tuyển sinh',
    phone: '0983591197\n0909758778\n0902927557',
    person_support: 'Thầy Vinh\nCô Thoan\nCô Vân'
  },
  {
    stt: 2,
    department: 'Hỗ sơ xét tuyển',
    person_in_charge: '',
    phone: '0962 051 080 (Nhấn chọn 01)',
    person_support: 'Cô Hà'
  },
  {
    stt: 3,
    department: 'Giấy báo trúng tuyển',
    person_in_charge: '',
    phone: '0266 2760275\n0283 6167-3124',
    person_support: 'Hotline'
  },
  {
    stt: 4,
    department: 'Xử lý thông tin sai sót',
    person_in_charge: '',
    phone: '0962 051 080',
    person_support: ''
  },
  {
    stt: 5,
    department: 'Lệ phí nhập học',
    person_in_charge: 'Phòng Kế hoạch Tài chính',
    phone: '0393 879 064\n0336 265 315\n090 3921010',
    person_support: 'Cô Tường\nCô Bình\nCô Thanh'
  }
  // ... thêm các dòng khác
];
