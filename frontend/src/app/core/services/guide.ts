import { Injectable, signal } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { Guide, ContentType } from '../../shared/models/guide.model';

@Injectable({
  providedIn: 'root'
})
export class GuideService {
  // Dữ liệu mẫu đầy đủ 40+ hướng dẫn
  private guides: Guide[] = [
    // ========================================
    // Section 1: HƯỚNG DẪN NHẬP HỌC (10 items)
    // ========================================
    {
      id: '1',
      title: 'Hotline hỗ trợ Tân sinh viên cần biết',
      slug: 'hotline-ho-tro',
      section: 'enrollment',
      category: 'Hướng dẫn nhập học',
      contentType: ContentType.HTML,
      content: {
        type: ContentType.HTML,
        html: `
          <div class="intro-text">
            <p>Trường Đại học Nguyễn Tất Thành luôn sẵn sàng hỗ trợ các bạn sinh viên mới trong quá trình nhập học. 
            <em>Vui lòng liên hệ các hotline dưới đây để được hỗ trợ nhanh nhất.</em></p>
          </div>
          
          <table class="hotline-table">
            <thead>
              <tr>
                <th class="text-center">STT</th>
                <th>Phòng/Ban</th>
                <th>Số điện thoại</th>
                <th>Nội dung hỗ trợ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="text-center">1</td>
                <td>Phòng Đào tạo</td>
                <td>
                  <div class="phone-list">
                    <a href="tel:0283803850" class="phone-link">028 3803 8850</a>
                    <a href="tel:0283803851" class="phone-link">028 3803 8851</a>
                  </div>
                </td>
                <td>
                  <div class="support-list">
                    <div>- Hỏi về chương trình đào tạo</div>
                    <div>- Xếp lớp học phần</div>
                    <div>- Đăng ký học phần</div>
                  </div>
                </td>
              </tr>
              <tr>
                <td class="text-center">2</td>
                <td>Phòng Tài vụ</td>
                <td>
                  <div class="phone-list">
                    <a href="tel:0283803852" class="phone-link">028 3803 8852</a>
                  </div>
                </td>
                <td>
                  <div class="support-list">
                    <div>- Hỏi về học phí</div>
                    <div>- Xác nhận nộp tiền</div>
                    <div>- Học bổng</div>
                  </div>
                </td>
              </tr>
              <tr>
                <td class="text-center">3</td>
                <td>Phòng Công tác sinh viên</td>
                <td>
                  <div class="phone-list">
                    <a href="tel:0283803853" class="phone-link">028 3803 8853</a>
                  </div>
                </td>
                <td>
                  <div class="support-list">
                    <div>- Hỏi về ký túc xá</div>
                    <div>- Hoạt động sinh viên</div>
                    <div>- Tư vấn hỗ trợ</div>
                  </div>
                </td>
              </tr>
              <tr>
                <td class="text-center">4</td>
                <td>Phòng Tuyển sinh</td>
                <td>
                  <div class="phone-list">
                    <a href="tel:0283803854" class="phone-link">028 3803 8854</a>
                    <a href="tel:1900545411" class="phone-link">1900 545 411</a>
                  </div>
                </td>
                <td>
                  <div class="support-list">
                    <div>- Hỏi về hồ sơ nhập học</div>
                    <div>- Xác nhận trúng tuyển</div>
                    <div>- Giấy tờ thiếu</div>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        `
      },
      order: 1,
      metadata: {
        breadcrumbs: ['Trang chủ', 'Hướng dẫn nhập học', 'Hotline hỗ trợ'],
        relatedGuides: [],
        tags: ['hotline', 'liên hệ', 'hỗ trợ', 'tư vấn'],
        lastUpdated: new Date('2025-01-15'),
        views: 1250
      },
      published: true
    },
    {
      id: '1b',
      title: 'Thời gian và địa điểm nhập học',
      slug: 'thoi-gian-va-dia-diem-nhap-hoc',
      section: 'enrollment',
      category: 'Hướng dẫn nhập học',
      contentType: ContentType.HTML,
      content: {
        type: ContentType.HTML,
        html: `
          <h3>Lịch nhập học Khóa 16 - Năm học 2025-2026</h3>
          <div class="schedule-info">
            <p><strong>Thời gian:</strong> 15-17/09/2025 (8:00 - 16:00)</p>
            <p><strong>Địa điểm:</strong> 140 Lê Trọng Tấn, Phường Tây Thạnh, Quận Tân Phú, TP.HCM</p>
            <p><strong>Lưu ý:</strong> Sinh viên cần mang đầy đủ hồ sơ và đến đúng thời gian</p>
          </div>
        `
      },
      order: 2,
      metadata: {
        breadcrumbs: ['Trang chủ', 'Hướng dẫn nhập học', 'Thời gian và địa điểm'],
        relatedGuides: [],
        tags: ['thời gian', 'địa điểm', 'lịch nhập học'],
        lastUpdated: new Date('2025-01-15'),
        views: 2100
      },
      published: true
    },
    {
      id: '2',
      title: 'Tra cứu thông tin trúng tuyển',
      slug: 'tra-cuu-thong-tin-trung-tuyen',
      section: 'enrollment',
      category: 'Hướng dẫn nhập học',
      contentType: ContentType.EXTERNAL_LINK,
      content: {
        type: ContentType.EXTERNAL_LINK,
        externalUrl: 'https://tuyensinh.ntt.edu.vn/tra-cuu-trung-tuyen'
      },
      order: 3,
      metadata: {
        breadcrumbs: ['Trang chủ', 'Hướng dẫn nhập học', 'Tra cứu trúng tuyển'],
        relatedGuides: [],
        tags: ['tra cứu', 'trúng tuyển', 'tuyển sinh'],
        lastUpdated: new Date('2025-01-10'),
        views: 3500
      },
      published: true
    },
    {
      id: '2b',
      title: 'Hướng dẫn tân sinh viên nhập học 2025-2026',
      slug: 'huong-dan-tan-sinh-vien-nhap-hoc-2025-2026',
      section: 'enrollment',
      category: 'Hướng dẫn nhập học',
      contentType: ContentType.PDF,
      content: {
        type: ContentType.PDF,
        pdfUrl: '/assets/documents/huong-dan-nhap-hoc-2025.pdf'
      },
      pdfUrl: '/assets/documents/huong-dan-nhap-hoc-2025.pdf',
      order: 4,
      metadata: {
        breadcrumbs: ['Trang chủ', 'Hướng dẫn nhập học', 'Hướng dẫn TSV nhập học'],
        relatedGuides: [],
        tags: ['nhập học', 'tân sinh viên', '2025', 'hướng dẫn'],
        lastUpdated: new Date('2025-01-10'),
        views: 4500
      },
      published: true
    },
    {
      id: '2c',
      title: 'Hướng dẫn xử lý sai sót thông tin hồ sơ',
      slug: 'huong-dan-xu-ly-sai-sot-thong-tin-ho-so',
      section: 'enrollment',
      category: 'Hướng dẫn nhập học',
      contentType: ContentType.HTML,
      content: {
        type: ContentType.HTML,
        html: `
          <h3>Xử lý sai sót thông tin hồ sơ</h3>
          <p>Nếu phát hiện thông tin trong hồ sơ bị sai, vui lòng liên hệ ngay:</p>
          <ul>
            <li>Phòng Đào tạo: 028 3803 8850</li>
            <li>Email: daotao@ntt.edu.vn</li>
            <li>Mang theo hồ sơ chính xác để chỉnh sửa</li>
          </ul>
        `
      },
      order: 5,
      metadata: {
        breadcrumbs: ['Trang chủ', 'Hướng dẫn nhập học', 'Xử lý sai sót'],
        relatedGuides: [],
        tags: ['sai sót', 'chỉnh sửa', 'hồ sơ'],
        lastUpdated: new Date('2025-01-12'),
        views: 850
      },
      published: true
    },
    {
      id: '2d',
      title: 'Hướng dẫn danh mục các loại hồ sơ nhập học',
      slug: 'huong-dan-danh-muc-cac-loai-ho-so-nhap-hoc',
      section: 'enrollment',
      category: 'Hướng dẫn nhập học',
      contentType: ContentType.HTML,
      content: {
        type: ContentType.HTML,
        html: `
          <h3>Danh mục hồ sơ nhập học</h3>
          <ol>
            <li>Bằng tốt nghiệp THPT (bản chính)</li>
            <li>Học bạ THPT (bản chính)</li>
            <li>Giấy báo trúng tuyển</li>
            <li>CMND/CCCD (photo công chứng 2 bản)</li>
            <li>Ảnh 3x4 (4 ảnh)</li>
            <li>Giấy khám sức khỏe</li>
            <li>Hộ khẩu (photo công chứng)</li>
          </ol>
        `
      },
      order: 6,
      metadata: {
        breadcrumbs: ['Trang chủ', 'Hướng dẫn nhập học', 'Danh mục hồ sơ'],
        relatedGuides: [],
        tags: ['hồ sơ', 'danh mục', 'giấy tờ'],
        lastUpdated: new Date('2025-01-10'),
        views: 3200
      },
      published: true
    },
    {
      id: '2e',
      title: 'Số tài khoản đóng học phí',
      slug: 'so-tai-khoan-dong-hoc-phi',
      section: 'enrollment',
      category: 'Hướng dẫn nhập học',
      contentType: ContentType.HTML,
      content: {
        type: ContentType.HTML,
        html: `
          <h3>Thông tin chuyển khoản học phí</h3>
          <p><strong>Ngân hàng:</strong> Vietcombank</p>
          <p><strong>Số tài khoản:</strong> 0011234567890</p>
          <p><strong>Chủ tài khoản:</strong> Trường ĐH Nguyễn Tất Thành</p>
          <p><strong>Nội dung:</strong> [Mã SV] - [Họ tên] - Học phí</p>
        `
      },
      order: 7,
      metadata: {
        breadcrumbs: ['Trang chủ', 'Hướng dẫn nhập học', 'Số tài khoản học phí'],
        relatedGuides: [],
        tags: ['học phí', 'tài khoản', 'chuyển khoản'],
        lastUpdated: new Date('2025-01-10'),
        views: 5200
      },
      published: true
    },
    {
      id: '2f',
      title: 'Sơ đồ bố trí khu vực nhập học',
      slug: 'so-do-bo-tri-khu-vuc-nhap-hoc',
      section: 'enrollment',
      category: 'Hướng dẫn nhập học',
      contentType: ContentType.PDF,
      content: {
        type: ContentType.PDF,
        pdfUrl: '/assets/documents/so-do-nhap-hoc.pdf'
      },
      pdfUrl: '/assets/documents/so-do-nhap-hoc.pdf',
      order: 8,
      metadata: {
        breadcrumbs: ['Trang chủ', 'Hướng dẫn nhập học', 'Sơ đồ khu vực'],
        relatedGuides: [],
        tags: ['sơ đồ', 'khu vực', 'nhập học', 'bản đồ'],
        lastUpdated: new Date('2025-01-12'),
        views: 1800
      },
      published: true
    },

    // ========================================
    // Section 2: SINH HOẠT & HỌC TẬP (13 items)
    // ========================================
    {
      id: '3',
      title: 'Hướng dẫn sử dụng cổng thông tin SV',
      slug: 'huong-dan-su-dung-cong-thong-tin-sinh-vien',
      section: 'academic',
      category: 'Sinh hoạt & Học tập',
      contentType: ContentType.PDF,
      content: {
        type: ContentType.PDF,
        pdfUrl: '/assets/documents/huong-dan-cong-thong-tin-sv.pdf'
      },
      pdfUrl: '/assets/documents/huong-dan-cong-thong-tin-sv.pdf',
      order: 1,
      metadata: {
        breadcrumbs: ['Trang chủ', 'Sinh hoạt & Học tập', 'Hướng dẫn cổng thông tin SV'],
        relatedGuides: [],
        tags: ['cổng thông tin', 'hướng dẫn', 'đăng nhập', 'tài khoản'],
        lastUpdated: new Date('2024-12-20'),
        views: 2800
      },
      published: true
    },
    {
      id: '3b',
      title: 'Hướng dẫn cập nhật thông tin sinh viên',
      slug: 'huong-dan-cap-nhat-thong-tin-sinh-vien',
      section: 'academic',
      category: 'Sinh hoạt & Học tập',
      contentType: ContentType.HTML,
      content: {
        type: ContentType.HTML,
        html: `
          <h3>Cập nhật thông tin cá nhân</h3>
          <p>Đăng nhập vào cổng thông tin sinh viên và chọn "Thông tin cá nhân" để cập nhật.</p>
          <p>Các thông tin có thể cập nhật: Địa chỉ, SĐT, Email, ảnh đại diện.</p>
        `
      },
      order: 2,
      metadata: {
        breadcrumbs: ['Trang chủ', 'Sinh hoạt & Học tập', 'Cập nhật thông tin'],
        relatedGuides: [],
        tags: ['cập nhật', 'thông tin', 'hồ sơ'],
        lastUpdated: new Date('2025-01-10'),
        views: 1200
      },
      published: true
    },
    {
      id: '4',
      title: 'Hướng dẫn học tập trực tuyến với Zoom',
      slug: 'huong-dan-hoc-tap-truc-tuyen-zoom',
      section: 'academic',
      category: 'Sinh hoạt & Học tập',
      contentType: ContentType.PDF,
      content: {
        type: ContentType.PDF,
        pdfUrl: '/assets/documents/zoom-hdsd-sinh-vien-update.pdf'
      },
      pdfUrl: '/assets/documents/zoom-hdsd-sinh-vien-update.pdf',
      order: 3,
      metadata: {
        breadcrumbs: ['Trang chủ', 'Sinh hoạt & Học tập', 'Học tập Zoom'],
        relatedGuides: [],
        tags: ['zoom', 'online', 'học trực tuyến', 'video call'],
        lastUpdated: new Date('2024-11-30'),
        views: 4200
      },
      published: true
    },
    {
      id: '4b',
      title: 'Hướng dẫn sử dụng tài khoản mail Hufi',
      slug: 'huong-dan-su-dung-tai-khoan-mail-hufi',
      section: 'academic',
      category: 'Sinh hoạt & Học tập',
      contentType: ContentType.HTML,
      content: {
        type: ContentType.HTML,
        html: `
          <h3>Tài khoản Email sinh viên</h3>
          <p><strong>Định dạng:</strong> masv@st.hufi.edu.vn</p>
          <p><strong>Mật khẩu mặc định:</strong> Ngày tháng năm sinh (ddmmyyyy)</p>
          <p><strong>Đăng nhập tại:</strong> mail.google.com</p>
        `
      },
      order: 4,
      metadata: {
        breadcrumbs: ['Trang chủ', 'Sinh hoạt & Học tập', 'Email Hufi'],
        relatedGuides: [],
        tags: ['email', 'hufi', 'tài khoản', 'gmail'],
        lastUpdated: new Date('2025-01-08'),
        views: 1800
      },
      published: true
    },
    {
      id: '4c',
      title: 'Hướng dẫn học tập trực tuyến với MS Team',
      slug: 'huong-dan-hoc-tap-truc-tuyen-ms-team',
      section: 'academic',
      category: 'Sinh hoạt & Học tập',
      contentType: ContentType.PDF,
      content: {
        type: ContentType.PDF,
        pdfUrl: '/assets/documents/ms-teams-guide.pdf'
      },
      pdfUrl: '/assets/documents/ms-teams-guide.pdf',
      order: 5,
      metadata: {
        breadcrumbs: ['Trang chủ', 'Sinh hoạt & Học tập', 'MS Team'],
        relatedGuides: [],
        tags: ['teams', 'microsoft', 'online', 'học trực tuyến'],
        lastUpdated: new Date('2024-12-15'),
        views: 2100
      },
      published: true
    },
    {
      id: '4d',
      title: 'Hướng dẫn sử dụng thư viện',
      slug: 'huong-dan-su-dung-thu-vien',
      section: 'academic',
      category: 'Sinh hoạt & Học tập',
      contentType: ContentType.HTML,
      content: {
        type: ContentType.HTML,
        html: `
          <h3>Thư viện trường</h3>
          <p>Địa chỉ: Tầng 5, Tòa nhà A</p>
          <p>Giờ mở cửa: 7:00 - 21:00 (Thứ 2 - Thứ 7)</p>
          <p>Sinh viên dùng thẻ sinh viên để mượn/trả sách.</p>
        `
      },
      order: 6,
      metadata: {
        breadcrumbs: ['Trang chủ', 'Sinh hoạt & Học tập', 'Thư viện'],
        relatedGuides: [],
        tags: ['thư viện', 'sách', 'học tập'],
        lastUpdated: new Date('2025-01-05'),
        views: 950
      },
      published: true
    },
    {
      id: '4e',
      title: 'Hướng dẫn đăng ký Ký túc xá',
      slug: 'huong-dan-dang-ky-ky-tuc-xa',
      section: 'academic',
      category: 'Sinh hoạt & Học tập',
      contentType: ContentType.HTML,
      content: {
        type: ContentType.HTML,
        html: `
          <h3>Đăng ký KTX</h3>
          <p>Liên hệ: Phòng Công tác Sinh viên - 028 3803 8853</p>
          <p>Giá phòng: 500.000đ - 1.200.000đ/tháng</p>
          <p>Hồ sơ: Đơn đăng ký, CMND, ảnh 3x4</p>
        `
      },
      order: 7,
      metadata: {
        breadcrumbs: ['Trang chủ', 'Sinh hoạt & Học tập', 'KTX'],
        relatedGuides: [],
        tags: ['ktx', 'ký túc xá', 'chỗ ở'],
        lastUpdated: new Date('2025-01-10'),
        views: 2500
      },
      published: true
    },
    {
      id: '4f',
      title: 'Hướng dẫn đăng ký tìm nhà trọ',
      slug: 'huong-dan-dang-ky-tim-nha-tro',
      section: 'academic',
      category: 'Sinh hoạt & Học tập',
      contentType: ContentType.EXTERNAL_LINK,
      content: {
        type: ContentType.EXTERNAL_LINK,
        externalUrl: 'https://ntt.edu.vn/nha-tro-sinh-vien'
      },
      order: 8,
      metadata: {
        breadcrumbs: ['Trang chủ', 'Sinh hoạt & Học tập', 'Nhà trọ'],
        relatedGuides: [],
        tags: ['nhà trọ', 'phòng trọ', 'chỗ ở'],
        lastUpdated: new Date('2025-01-08'),
        views: 1700
      },
      published: true
    },
    {
      id: '4g',
      title: 'Hướng dẫn tham gia sinh hoạt CDSV đầu khóa',
      slug: 'huong-dan-tham-gia-sinh-hoat-cdsv-dau-khoa',
      section: 'academic',
      category: 'Sinh hoạt & Học tập',
      contentType: ContentType.HTML,
      content: {
        type: ContentType.HTML,
        html: `
          <h3>Chào đón sinh viên đầu khóa</h3>
          <p>Thời gian: Tuần đầu tiên nhập học</p>
          <p>Nội dung: Làm quen môi trường, giao lưu, team building</p>
          <p>Bắt buộc tham gia cho tân sinh viên</p>
        `
      },
      order: 9,
      metadata: {
        breadcrumbs: ['Trang chủ', 'Sinh hoạt & Học tập', 'CDSV'],
        relatedGuides: [],
        tags: ['cdsv', 'sinh hoạt', 'đầu khóa'],
        lastUpdated: new Date('2025-01-12'),
        views: 1400
      },
      published: true
    },
    {
      id: '4h',
      title: 'Hướng dẫn cấp lại mật khẩu tài khoản sinh viên',
      slug: 'huong-dan-cap-lai-mat-khau-tai-khoan-sinh-vien',
      section: 'academic',
      category: 'Sinh hoạt & Học tập',
      contentType: ContentType.HTML,
      content: {
        type: ContentType.HTML,
        html: `
          <h3>Quên mật khẩu?</h3>
          <p>Liên hệ: Phòng Đào tạo - 028 3803 8850</p>
          <p>Cần: CMND, thẻ sinh viên</p>
          <p>Hoặc dùng chức năng "Quên mật khẩu" trên cổng SV</p>
        `
      },
      order: 10,
      metadata: {
        breadcrumbs: ['Trang chủ', 'Sinh hoạt & Học tập', 'Cấp lại mật khẩu'],
        relatedGuides: [],
        tags: ['mật khẩu', 'reset', 'tài khoản'],
        lastUpdated: new Date('2025-01-10'),
        views: 2800
      },
      published: true
    },
    {
      id: '4i',
      title: 'Hướng dẫn kê khai thông tin bảo hiểm y tế',
      slug: 'huong-dan-ke-khai-thong-tin-bao-hiem-y-te',
      section: 'academic',
      category: 'Sinh hoạt & Học tập',
      contentType: ContentType.HTML,
      content: {
        type: ContentType.HTML,
        html: `
          <h3>Bảo hiểm y tế sinh viên</h3>
          <p>Kê khai online tại cổng thông tin SV</p>
          <p>Mức đóng: 600.000đ/năm</p>
          <p>Hạn nộp: Trước 30/09/2025</p>
        `
      },
      order: 11,
      metadata: {
        breadcrumbs: ['Trang chủ', 'Sinh hoạt & Học tập', 'BHYT'],
        relatedGuides: [],
        tags: ['bhyt', 'bảo hiểm', 'y tế'],
        lastUpdated: new Date('2025-01-10'),
        views: 3100
      },
      published: true
    },

    // ========================================
    // Section 3: THỦ TỤC & QUY TRÌNH (8 items)
    // ========================================
    {
      id: '5a',
      title: 'Hướng dẫn thủ tục chuyển sinh hoạt đoàn',
      slug: 'huong-dan-thu-tuc-chuyen-sinh-hoat-doan',
      section: 'procedures',
      category: 'Thủ tục & Quy trình',
      contentType: ContentType.HTML,
      content: {
        type: ContentType.HTML,
        html: `
          <h3>Chuyển sinh hoạt Đoàn</h3>
          <p>Nộp hồ sơ tại: Đoàn trường</p>
          <p>Giấy tờ cần: Giấy giới thiệu Đoàn từ trường cũ</p>
        `
      },
      order: 1,
      metadata: {
        breadcrumbs: ['Trang chủ', 'Thủ tục & Quy trình', 'Chuyển Đoàn'],
        relatedGuides: [],
        tags: ['đoàn', 'chuyển', 'thủ tục'],
        lastUpdated: new Date('2025-01-10'),
        views: 650
      },
      published: true
    },
    {
      id: '5b',
      title: 'Hướng dẫn thủ tục chuyển sinh hoạt đảng',
      slug: 'huong-dan-thu-tuc-chuyen-sinh-hoat-dang',
      section: 'procedures',
      category: 'Thủ tục & Quy trình',
      contentType: ContentType.HTML,
      content: {
        type: ContentType.HTML,
        html: `
          <h3>Chuyển sinh hoạt Đảng</h3>
          <p>Nộp hồ sơ tại: Đảng ủy trường</p>
          <p>Giấy tờ cần: Giấy giới thiệu Đảng</p>
        `
      },
      order: 2,
      metadata: {
        breadcrumbs: ['Trang chủ', 'Thủ tục & Quy trình', 'Chuyển Đảng'],
        relatedGuides: [],
        tags: ['đảng', 'chuyển', 'thủ tục'],
        lastUpdated: new Date('2025-01-10'),
        views: 420
      },
      published: true
    },
    {
      id: '5c',
      title: 'Hướng dẫn đăng ký giấy xác nhận là SV',
      slug: 'huong-dan-dang-ky-giay-xac-nhan-la-sv',
      section: 'procedures',
      category: 'Thủ tục & Quy trình',
      contentType: ContentType.HTML,
      content: {
        type: ContentType.HTML,
        html: `
          <h3>Giấy xác nhận sinh viên</h3>
          <p>Đăng ký online tại cổng SV hoặc nộp đơn tại Phòng Đào tạo</p>
          <p>Thời gian nhận: 3-5 ngày làm việc</p>
        `
      },
      order: 3,
      metadata: {
        breadcrumbs: ['Trang chủ', 'Thủ tục & Quy trình', 'Giấy xác nhận'],
        relatedGuides: [],
        tags: ['xác nhận', 'giấy tờ', 'sinh viên'],
        lastUpdated: new Date('2025-01-10'),
        views: 1800
      },
      published: true
    },
    {
      id: '5d',
      title: 'Hướng dẫn nộp hồ sơ đối tượng chính sách',
      slug: 'huong-dan-nop-ho-so-doi-tuong-chinh-sach',
      section: 'procedures',
      category: 'Thủ tục & Quy trình',
      contentType: ContentType.HTML,
      content: {
        type: ContentType.HTML,
        html: `
          <h3>Đối tượng chính sách</h3>
          <p>Nộp hồ sơ tại: Phòng Công tác Sinh viên</p>
          <p>Giấy tờ: Giấy chứng nhận ưu tiên từ địa phương</p>
        `
      },
      order: 4,
      metadata: {
        breadcrumbs: ['Trang chủ', 'Thủ tục & Quy trình', 'Chính sách'],
        relatedGuides: [],
        tags: ['chính sách', 'ưu tiên', 'hồ sơ'],
        lastUpdated: new Date('2025-01-10'),
        views: 920
      },
      published: true
    },
    {
      id: '5e',
      title: 'Hướng dẫn tham gia các CLB/Đội/Nhóm SV',
      slug: 'huong-dan-tham-gia-cac-clb-doi-nhom-sv',
      section: 'procedures',
      category: 'Thủ tục & Quy trình',
      contentType: ContentType.HTML,
      content: {
        type: ContentType.HTML,
        html: `
          <h3>Câu lạc bộ sinh viên</h3>
          <p>Liên hệ Đoàn trường để đăng ký tham gia</p>
          <p>Các CLB: Âm nhạc, Thể thao, Tiếng Anh, Tình nguyện...</p>
        `
      },
      order: 5,
      metadata: {
        breadcrumbs: ['Trang chủ', 'Thủ tục & Quy trình', 'CLB'],
        relatedGuides: [],
        tags: ['clb', 'câu lạc bộ', 'hoạt động'],
        lastUpdated: new Date('2025-01-10'),
        views: 1500
      },
      published: true
    },
    {
      id: '5f',
      title: 'Hướng dẫn đăng ký đồng phục sinh viên',
      slug: 'huong-dan-dang-ky-dong-phuc-sinh-vien',
      section: 'procedures',
      category: 'Thủ tục & Quy trình',
      contentType: ContentType.HTML,
      content: {
        type: ContentType.HTML,
        html: `
          <h3>Đồng phục sinh viên</h3>
          <p>Đăng ký tại Phòng Công tác SV trong tuần đầu nhập học</p>
          <p>Giá: 250.000đ/bộ</p>
        `
      },
      order: 6,
      metadata: {
        breadcrumbs: ['Trang chủ', 'Thủ tục & Quy trình', 'Đồng phục'],
        relatedGuides: [],
        tags: ['đồng phục', 'áo', 'sinh viên'],
        lastUpdated: new Date('2025-01-10'),
        views: 2100
      },
      published: true
    },
    {
      id: '5g',
      title: 'Hướng dẫn chụp hình và làm thẻ sinh viên',
      slug: 'huong-dan-chup-hinh-va-lam-the-sinh-vien',
      section: 'procedures',
      category: 'Thủ tục & Quy trình',
      contentType: ContentType.HTML,
      content: {
        type: ContentType.HTML,
        html: `
          <h3>Thẻ sinh viên</h3>
          <p>Chụp hình tại khu vực nhập học</p>
          <p>Nhận thẻ sau 2 tuần tại Phòng Đào tạo</p>
          <p>Phí: 50.000đ</p>
        `
      },
      order: 7,
      metadata: {
        breadcrumbs: ['Trang chủ', 'Thủ tục & Quy trình', 'Thẻ SV'],
        relatedGuides: [],
        tags: ['thẻ', 'chụp hình', 'sinh viên'],
        lastUpdated: new Date('2025-01-10'),
        views: 3800
      },
      published: true
    },

    // ========================================
    // Section 4: THÔNG TIN HỮU ÍCH (4 items)
    // ========================================
    {
      id: '6a',
      title: 'Địa chỉ các phòng ban/Khoa/Trung tâm',
      slug: 'dia-chi-cac-phong-ban-khoa-trung-tam',
      section: 'useful',
      category: 'Thông tin hữu ích',
      contentType: ContentType.HTML,
      content: {
        type: ContentType.HTML,
        html: `
          <h3>Danh sách phòng ban</h3>
          <ul>
            <li>Phòng Đào tạo: Tầng 2, Tòa A</li>
            <li>Phòng Tài vụ: Tầng 1, Tòa A</li>
            <li>Phòng CTSV: Tầng 3, Tòa B</li>
            <li>Thư viện: Tầng 5, Tòa A</li>
          </ul>
        `
      },
      order: 1,
      metadata: {
        breadcrumbs: ['Trang chủ', 'Thông tin hữu ích', 'Địa chỉ phòng ban'],
        relatedGuides: [],
        tags: ['địa chỉ', 'phòng ban', 'khoa'],
        lastUpdated: new Date('2025-01-10'),
        views: 1100
      },
      published: true
    },
    {
      id: '6',
      title: 'Sơ đồ đường đi các cơ sở đào tạo',
      slug: 'so-do-duong-di-cac-co-so',
      section: 'useful',
      category: 'Thông tin hữu ích',
      contentType: ContentType.EXTERNAL_LINK,
      content: {
        type: ContentType.EXTERNAL_LINK,
        externalUrl: 'https://maps.google.com/?q=Nguyen+Tat+Thanh+University'
      },
      order: 2,
      metadata: {
        breadcrumbs: ['Trang chủ', 'Thông tin hữu ích', 'Sơ đồ đường đi'],
        relatedGuides: [],
        tags: ['bản đồ', 'địa chỉ', 'đường đi', 'cơ sở'],
        lastUpdated: new Date('2024-08-15'),
        views: 980
      },
      published: true
    },
    {
      id: '5',
      title: 'Sổ tay sinh viên',
      slug: 'so-tay-sinh-vien',
      section: 'useful',
      category: 'Thông tin hữu ích',
      contentType: ContentType.EXTERNAL_LINK,
      content: {
        type: ContentType.EXTERNAL_LINK,
        externalUrl: 'https://ntt.edu.vn/so-tay-sinh-vien.html'
      },
      order: 3,
      metadata: {
        breadcrumbs: ['Trang chủ', 'Thông tin hữu ích', 'Sổ tay sinh viên'],
        relatedGuides: [],
        tags: ['sổ tay', 'quy định', 'hướng dẫn', 'sinh viên'],
        lastUpdated: new Date('2024-09-01'),
        views: 1800
      },
      published: true
    },
    {
      id: '6b',
      title: 'Thời gian biểu các tiết học trong ngày',
      slug: 'thoi-gian-bieu-cac-tiet-hoc-trong-ngay',
      section: 'useful',
      category: 'Thông tin hữu ích',
      contentType: ContentType.HTML,
      content: {
        type: ContentType.HTML,
        html: `
          <h3>Lịch giờ học</h3>
          <ul>
            <li>Tiết 1: 7:00 - 7:50</li>
            <li>Tiết 2: 8:00 - 8:50</li>
            <li>Tiết 3: 9:00 - 9:50</li>
            <li>Tiết 4: 10:00 - 10:50</li>
            <li>Tiết 5: 11:00 - 11:50</li>
            <li>Tiết 6: 13:00 - 13:50</li>
            <li>Tiết 7: 14:00 - 14:50</li>
            <li>Tiết 8: 15:00 - 15:50</li>
            <li>Tiết 9: 16:00 - 16:50</li>
            <li>Tiết 10: 17:00 - 17:50</li>
          </ul>
        `
      },
      order: 4,
      metadata: {
        breadcrumbs: ['Trang chủ', 'Thông tin hữu ích', 'Thời gian biểu'],
        relatedGuides: [],
        tags: ['thời gian biểu', 'lịch học', 'tiết học'],
        lastUpdated: new Date('2025-01-10'),
        views: 2500
      },
      published: true
    },
    
    // ========================================
    // MARKDOWN EXAMPLES (2 items)
    // ========================================
    {
      id: '7a',
      title: 'Hướng dẫn học tập hiệu quả (Markdown)',
      slug: 'huong-dan-hoc-tap-hieu-qua',
      section: 'academic',
      category: 'Sinh hoạt & Học tập',
      contentType: ContentType.MARKDOWN,
      content: {
        type: ContentType.MARKDOWN,
        markdown: `# Hướng dẫn học tập hiệu quả cho sinh viên năm nhất

## 1. Lập kế hoạch học tập

### Tại sao cần lập kế hoạch?
- **Quản lý thời gian**: Giúp bạn sắp xếp thời gian hợp lý giữa học tập, sinh hoạt và giải trí
- **Tránh deadline**: Không bị quá tải công việc vào cuối kỳ
- **Đạt mục tiêu**: Có lộ trình rõ ràng để đạt được kết quả mong muốn

### Các bước lập kế hoạch:

1. **Xác định mục tiêu học kỳ**
   - GPA mong muốn
   - Kỹ năng cần phát triển
   - Chứng chỉ cần đạt được

2. **Chia nhỏ mục tiêu**
   - Mục tiêu theo tháng
   - Mục tiêu theo tuần
   - Mục tiêu hàng ngày

3. **Lập thời gian biểu**
   - Thời gian học trên lớp
   - Thời gian tự học
   - Thời gian hoạt động ngoại khóa

## 2. Phương pháp học tập hiệu quả

### Phương pháp Pomodoro
> Kỹ thuật quản lý thời gian giúp tăng hiệu suất làm việc

**Cách thực hiện:**
- Học tập tập trung trong **25 phút**
- Nghỉ ngắn **5 phút**
- Sau 4 chu kỳ, nghỉ dài **15-30 phút**

### Ghi chú Cornell
Chia trang ghi chú thành 3 phần:
1. **Cột chính**: Ghi nội dung bài giảng
2. **Cột bên**: Ghi từ khóa, câu hỏi
3. **Dòng tóm tắt**: Tóm tắt nội dung cuối trang

### Mind Mapping (Sơ đồ tư duy)
- Giúp hệ thống hóa kiến thức
- Dễ nhớ và ôn tập
- Phát triển tư duy logic

## 3. Quản lý thời gian

### Ma trận Eisenhower

| | Khẩn cấp | Không khẩn cấp |
|---|---|---|
| **Quan trọng** | Làm ngay | Lập kế hoạch |
| **Không quan trọng** | Ủy quyền | Loại bỏ |

### Nguyên tắc 80/20 (Pareto)
- 80% kết quả đến từ 20% nỗ lực quan trọng nhất
- Tập trung vào những điểm then chốt
- Ưu tiên những môn khó, điểm số cao

## 4. Kỹ năng học tập

### Đọc hiểu
\`\`\`
1. Đọc lướt (Skimming) - Nắm ý chính
2. Đọc kỹ (Scanning) - Tìm thông tin cụ thể  
3. Đọc phân tích - Hiểu sâu nội dung
4. Ghi chú - Ghi lại điểm quan trọng
5. Tóm tắt - Viết lại bằng từ ngữ của mình
\`\`\`

### Học nhóm hiệu quả
✅ **Nên:**
- Chuẩn bị trước khi học nhóm
- Phân công nhiệm vụ rõ ràng
- Đặt deadline cụ thể
- Trao đổi, thảo luận tích cực

❌ **Không nên:**
- Nói chuyện phiếm, lạc đề
- Dựa dẫm vào người khác
- Học nhóm quá đông (>5 người)

## 5. Sử dụng công nghệ hỗ trợ học tập

### Ứng dụng hữu ích

#### Quản lý thời gian
- **Notion**: Ghi chú, quản lý dự án
- **Google Calendar**: Lập lịch, nhắc nhở
- **Forest**: Tập trung học tập

#### Học tập
- **Quizlet**: Học từ vựng, flashcards
- **Anki**: Ôn tập theo chu kỳ
- **Khan Academy**: Học miễn phí nhiều môn

#### Cộng tác nhóm
- **Google Docs**: Soạn thảo văn bản cùng lúc
- **Trello**: Quản lý dự án nhóm
- **Slack**: Giao tiếp nhóm

## 6. Chăm sóc sức khỏe

### Ngủ đủ giấc
- Ngủ 7-8 tiếng/ngày
- Tránh begadget trước khi ngủ 30 phút
- Giữ thời gian ngủ đều đặn

### Ăn uống lành mạnh
> "Você é o que você come" - Bạn là những gì bạn ăn

**Thực phẩm tốt cho não bộ:**
- Cá hồi (Omega-3)
- Quả óc chó
- Trứng
- Rau xanh
- Chocolate đen

### Tập thể dục
- Tối thiểu 30 phút/ngày
- Yoga giúp giảm stress
- Chạy bộ tăng tuần hoàn máu

## 7. Cân bằng cuộc sống

### Công thức 8-8-8
- **8 giờ** học tập/làm việc
- **8 giờ** nghỉ ngơi/ngủ
- **8 giờ** sinh hoạt cá nhân/giải trí

### Hoạt động ngoại khóa
- Tham gia CLB theo sở thích
- Tình nguyện xã hội
- Thể thao, văn nghệ
- Phát triển kỹ năng mềm

## 8. Tài nguyên học tập

### Thư viện trường
- **Địa điểm**: Tầng 5, Tòa A
- **Giờ mở cửa**: 7:00 - 21:00
- **Dịch vụ**: Mượn sách, phòng tự học, Wi-Fi miễn phí

### Học trực tuyến
- [Coursera](https://coursera.org) - Khóa học đại học
- [edX](https://edx.org) - Khóa học MIT, Harvard
- [Udemy](https://udemy.com) - Kỹ năng thực hành

### Hỗ trợ học tập
📞 **Hotline**: 028 3803 8850  
📧 **Email**: daotao@ntt.edu.vn  
🏫 **Văn phòng**: Phòng Đào tạo, Tầng 2, Tòa A

---

## Lời kết

> "Thành công không phải là chìa khóa của hạnh phúc. Hạnh phúc mới là chìa khóa của thành công. Nếu bạn yêu thích công việc mình đang làm, bạn sẽ thành công." - Albert Schweitzer

**Nhớ rằng:**
- ✨ Học tập là hành trình, không phải đích đến
- 🎯 Mỗi người có cách học riêng, hãy tìm phương pháp phù hợp
- 💪 Kiên trì và không ngừng cải thiện
- 🤝 Đừng ngại hỏi thầy cô và bạn bè khi cần giúp đỡ

**Chúc các bạn học tập thật hiệu quả và đạt kết quả cao! 🎓📚**
`
      },
      order: 12,
      metadata: {
        breadcrumbs: ['Trang chủ', 'Sinh hoạt & Học tập', 'Học tập hiệu quả'],
        relatedGuides: [],
        tags: ['học tập', 'hiệu quả', 'kỹ năng', 'phương pháp', 'markdown'],
        lastUpdated: new Date('2025-01-15'),
        views: 850
      },
      published: true
    },
    {
      id: '7b',
      title: 'Quy trình làm đồ án tốt nghiệp (Markdown)',
      slug: 'quy-trinh-lam-do-an-tot-nghiep',
      section: 'procedures',
      category: 'Thủ tục & Quy trình',
      contentType: ContentType.MARKDOWN,
      content: {
        type: ContentType.MARKDOWN,
        markdown: `# Quy trình làm đồ án tốt nghiệp

## Tổng quan

Đồ án tốt nghiệp (ĐATN) là yêu cầu bắt buộc để hoàn thành chương trình đại học. Đây là cơ hội để sinh viên áp dụng kiến thức đã học vào giải quyết vấn đề thực tế.

## Timeline (Lộ trình)

\`\`\`mermaid
gantt
    title Lịch trình ĐATN
    dateFormat  YYYY-MM-DD
    section Chuẩn bị
    Đăng ký đề tài       :2025-01-15, 14d
    Chọn giảng viên HD   :2025-01-20, 10d
    section Thực hiện
    Viết outline         :2025-02-01, 14d
    Nghiên cứu lý thuyết :2025-02-15, 30d
    Triển khai thực hành :2025-03-15, 45d
    section Hoàn thiện
    Viết báo cáo         :2025-04-30, 21d
    Review và chỉnh sửa  :2025-05-21, 10d
    Nộp báo cáo          :2025-06-01, 3d
    Bảo vệ               :2025-06-10, 5d
\`\`\`

## Bước 1: Đăng ký đề tài

### Thời gian
- Đợt 1: Tháng 1 (Học kỳ 2)
- Đợt 2: Tháng 6 (Học kỳ hè)

### Yêu cầu
1. Đã hoàn thành ≥ 110 tín chỉ
2. Điểm GPA ≥ 2.0
3. Không nợ học phí

### Các loại đề tài

| Loại | Mô tả | Độ khó |
|------|-------|--------|
| **Nghiên cứu** | Tìm hiểu lý thuyết, phân tích dữ liệu | ⭐⭐⭐ |
| **Ứng dụng** | Xây dựng phần mềm, hệ thống | ⭐⭐⭐⭐ |
| **Khảo sát** | Thu thập, phân tích khảo sát | ⭐⭐ |
| **Tổng quan** | Nghiên cứu tổng quan tài liệu | ⭐⭐ |

## Bước 2: Chọn giảng viên hướng dẫn

### Tiêu chí chọn GVHD
✅ Chuyên môn phù hợp với đề tài  
✅ Có thời gian hướng dẫn  
✅ Phong cách làm việc phù hợp  
✅ Có kinh nghiệm thực tế

### Cách liên hệ
1. Gửi email giới thiệu bản thân
2. Trình bày đề tài muốn làm
3. Hỏi về khả năng nhận hướng dẫn
4. Hẹn gặp trực tiếp

**Email mẫu:**
\`\`\`
Subject: Đăng ký làm ĐATN dưới sự hướng dẫn của Thầy/Cô

Kính gửi Thầy/Cô [Tên],

Em là [Họ tên], MSSV: [Mã SV], sinh viên ngành [Ngành học].
Em rất quan tâm đến lĩnh vực [Lĩnh vực] và muốn thực hiện ĐATN 
về đề tài "[Tên đề tài]".

Em đã tìm hiểu và biết Thầy/Cô có nhiều kinh nghiệm trong lĩnh vực này.
Em mong muốn được Thầy/Cô hướng dẫn. Em có thể hẹn Thầy/Cô gặp mặt 
để trao đổi thêm không ạ?

Trân trọng,
[Họ tên]
[SĐT]
\`\`\`

## Bước 3: Viết đề cương (Outline)

### Cấu trúc đề cương

#### 1. Trang bìa
- Tên trường, khoa
- Tên đề tài
- Họ tên sinh viên, MSSV
- Họ tên GVHD
- Thời gian

#### 2. Giới thiệu (1-2 trang)
- Bối cảnh vấn đề
- Lý do chọn đề tài
- Mục tiêu nghiên cứu
- Phạm vi nghiên cứu

#### 3. Tổng quan (2-3 trang)
- Các công trình liên quan
- Phân tích ưu/nhược điểm
- Hướng giải quyết đề xuất

#### 4. Phương pháp (1-2 trang)
- Công nghệ sử dụng
- Quy trình thực hiện
- Dữ liệu sử dụng

#### 5. Kế hoạch (1 trang)
- Timeline chi tiết
- Phân bổ công việc
- Sản phẩm dự kiến

## Bước 4: Thực hiện nghiên cứu

### Nghiên cứu lý thuyết
📚 **Nguồn tài liệu:**
- Thư viện trường
- Google Scholar
- IEEE Xplore
- ScienceDirect
- arXiv

### Triển khai thực hành

**Đối với đề tài ứng dụng:**
\`\`\`python
# Ví dụ: Quy trình phát triển phần mềm
1. Phân tích yêu cầu
2. Thiết kế hệ thống
   - Use case diagram
   - Class diagram
   - Database schema
3. Lập trình
   - Setup môi trường
   - Coding
   - Unit testing
4. Kiểm thử
   - Integration testing
   - User acceptance testing
5. Deployment
\`\`\`

## Bước 5: Viết báo cáo

### Cấu trúc báo cáo (60-100 trang)

1. **Trang bìa** (1 trang)
2. **Lời cảm ơn** (1 trang)
3. **Tóm tắt** (1 trang)
   - Tiếng Việt
   - Tiếng Anh
4. **Mục lục** (2-3 trang)
5. **Danh sách hình, bảng** (1-2 trang)
6. **CHƯƠNG 1: GIỚI THIỆU** (5-7 trang)
   - 1.1. Đặt vấn đề
   - 1.2. Mục tiêu
   - 1.3. Phạm vi
   - 1.4. Cấu trúc luận văn
7. **CHƯƠNG 2: CƠ SỞ LÝ THUYẾT** (15-20 trang)
   - 2.1. Tổng quan
   - 2.2. Công nghệ sử dụng
   - 2.3. Các nghiên cứu liên quan
8. **CHƯƠNG 3: PHÂN TÍCH & THIẾT KẾ** (15-20 trang)
   - 3.1. Phân tích yêu cầu
   - 3.2. Thiết kế hệ thống
   - 3.3. Thiết kế chi tiết
9. **CHƯƠNG 4: TRIỂN KHAI** (15-20 trang)
   - 4.1. Môi trường triển khai
   - 4.2. Cài đặt hệ thống
   - 4.3. Kết quả thực hiện
10. **CHƯƠNG 5: ĐÁNH GIÁ** (10-12 trang)
    - 5.1. Kiểm thử
    - 5.2. Đánh giá kết quả
    - 5.3. Hạn chế
11. **CHƯƠNG 6: KẾT LUẬN** (3-5 trang)
    - 6.1. Tổng kết
    - 6.2. Hướng phát triển
12. **TÀI LIỆU THAM KHẢO** (2-4 trang)
13. **PHỤ LỤC** (5-10 trang)

### Format chuẩn

**Microsoft Word:**
\`\`\`
Font: Times New Roman
Size: 13pt (nội dung), 14pt (tiêu đề cấp 1)
Line spacing: 1.5
Margin: Top=3cm, Bottom=2cm, Left=3cm, Right=2cm
Page number: Bottom center, bắt đầu từ trang Mục lục
\`\`\`

## Bước 6: Nộp báo cáo

### Hồ sơ cần nộp
- [ ] Báo cáo in 2 cuốn (bìa cứng, đóng gáy)
- [ ] File PDF báo cáo
- [ ] Source code (nếu có)
- [ ] Video demo (nếu là đề tài ứng dụng)
- [ ] Đơn xin bảo vệ
- [ ] Biên bản họp hội đồng (do GVHD ký)

### Thời hạn
- Nộp trước deadline **2 tuần**
- Phản biện nhận xét trong **1 tuần**
- Chỉnh sửa theo ý kiến phản biện

## Bước 7: Bảo vệ đồ án

### Chuẩn bị slide thuyết trình

**Cấu trúc slide (15-20 slides):**

1. Slide bìa
2. Nội dung trình bày (Outline)
3. Giới thiệu (2-3 slides)
4. Cơ sở lý thuyết (2-3 slides)
5. Phân tích & Thiết kế (3-4 slides)
6. Triển khai (4-5 slides)
7. Đánh giá kết quả (2-3 slides)
8. Demo (video/ảnh chụp màn hình)
9. Kết luận & Hướng phát triển (1 slide)
10. Slide cảm ơn

### Tips thuyết trình

✅ **Nên:**
- Tập trình bày trước ít nhất 3 lần
- Chuẩn bị sẵn câu trả lời cho các câu hỏi dự kiến
- Mặc trang phục lịch sự (áo sơ mi, quần tây)
- Đến sớm 15 phút để test thiết bị
- Mang USB dự phòng
- Tự tin, nói rõ ràng, không đọc thuộc

❌ **Không nên:**
- Slide quá nhiều chữ
- Đọc nguyên văn slide
- Nói quá nhanh hoặc quá chậm
- Tranh cãi với hội đồng
- Nói "Em không biết" khi bị hỏi

### Câu hỏi thường gặp

1. **"Em có gặp khó khăn gì trong quá trình làm ĐATN?"**
2. **"Tại sao em chọn công nghệ X thay vì Y?"**
3. **"Hệ thống của em khác gì so với các nghiên cứu trước?"**
4. **"Em đánh giá hiệu quả của hệ thống như thế nào?"**
5. **"Hướng phát triển tiếp theo của đề tài là gì?"**

## Tiêu chí đánh giá

| Tiêu chí | Tỷ trọng | Mô tả |
|----------|----------|-------|
| Nội dung | 40% | Tính mới, độ khó, khối lượng |
| Trình bày báo cáo | 20% | Cấu trúc, format, ngôn ngữ |
| Kết quả | 20% | Sản phẩm, đánh giá hiệu quả |
| Thuyết trình | 20% | Kỹ năng trình bày, trả lời hỏi |

### Thang điểm
- **8.5 - 10**: Xuất sắc
- **7.0 - 8.4**: Giỏi
- **5.5 - 6.9**: Khá
- **4.0 - 5.4**: Trung bình
- **< 4.0**: Kém (không đạt)

## Liên hệ hỗ trợ

📍 **Phòng Đào tạo**  
📞 **Hotline**: 028 3803 8850  
📧 **Email**: daotao@ntt.edu.vn  
🕐 **Giờ làm việc**: 7:30 - 16:30 (T2-T6)

---

**Chúc các bạn thực hiện ĐATN thành công! 🎓✨**
`
      },
      order: 8,
      metadata: {
        breadcrumbs: ['Trang chủ', 'Thủ tục & Quy trình', 'ĐATN'],
        relatedGuides: [],
        tags: ['đồ án', 'tốt nghiệp', 'quy trình', 'hướng dẫn', 'markdown'],
        lastUpdated: new Date('2025-01-18'),
        views: 1520
      },
      published: true
    }
  ];

  constructor() {}

  /**
   * Lấy tất cả hướng dẫn
   */
  getGuides(): Observable<Guide[]> {
    return of(this.guides).pipe(delay(500)); // Giả lập API delay
  }

  /**
   * Lấy hướng dẫn theo slug
   */
  getGuideBySlug(slug: string): Observable<Guide | null> {
    const guide = this.guides.find(g => g.slug === slug);
    return of(guide || null).pipe(delay(500));
  }

  /**
   * Lấy hướng dẫn theo section
   */
  getGuidesBySection(section: string): Observable<Guide[]> {
    const filtered = this.guides.filter(g => g.section === section);
    return of(filtered).pipe(delay(300));
  }

  /**
   * Lấy các hướng dẫn liên quan
   */
  getRelatedGuides(currentGuideId: string, limit: number = 5): Observable<Guide[]> {
    const currentGuide = this.guides.find(g => g.id === currentGuideId);
    if (!currentGuide) return of([]);

    const related = this.guides
      .filter(g => 
        g.id !== currentGuideId && 
        g.section === currentGuide.section &&
        g.published
      )
      .slice(0, limit);

    return of(related).pipe(delay(300));
  }

  /**
   * Tăng số lượt xem
   */
  incrementViews(guideId: string): void {
    const guide = this.guides.find(g => g.id === guideId);
    if (guide) {
      guide.metadata.views++;
    }
  }
}
