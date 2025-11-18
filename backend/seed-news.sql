-- Seed News Data for NTT Student Support Platform
-- Sample news articles for testing

-- Get admin user ID (should be user_id = 5)
SET @admin_id = 5;

-- Announcements (Thông báo)
INSERT INTO news (title, slug, summary, content, category, author_id, image_url, status, published_at, views, created_at, updated_at) VALUES
(
  'Thông báo lịch nghỉ Tết Nguyên đán 2025',
  'thong-bao-lich-nghi-tet-nguyen-dan-2025',
  'Trường Đại học Nguyễn Tất Thành thông báo lịch nghỉ Tết Nguyên đán Ất Tỵ 2025 và thời gian trở lại học tập.',
  '<h2>Kính gửi: Toàn thể sinh viên, giảng viên và cán bộ nhân viên</h2>
<p>Nhà trường thông báo lịch nghỉ Tết Nguyên đán Ất Tỵ 2025 như sau:</p>
<ul>
<li><strong>Thời gian nghỉ:</strong> Từ 25/01/2025 đến 02/02/2025</li>
<li><strong>Ngày trở lại học tập:</strong> 03/02/2025</li>
</ul>
<p>Mọi hoạt động học tập và công tác sẽ trở lại bình thường từ ngày 03/02/2025.</p>
<p><em>Ban Giám hiệu kính chúc toàn thể cán bộ, giảng viên và sinh viên một năm mới an khang, thịnh vượng!</em></p>',
  'announcement',
  @admin_id,
  'https://images.unsplash.com/photo-1548438294-1ad5d5f4f063?w=800',
  'published',
  '2025-01-10 10:00:00',
  234,
  NOW(),
  NOW()
),
(
  'Lịch thi cuối kỳ học kỳ I năm học 2024-2025',
  'lich-thi-cuoi-ky-hoc-ky-i-nam-hoc-2024-2025',
  'Phòng Đào tạo công bố lịch thi cuối kỳ học kỳ I năm học 2024-2025. Sinh viên vui lòng xem chi tiết và chuẩn bị.',
  '<h2>Lịch thi cuối kỳ học kỳ I - 2024/2025</h2>
<p><strong>Thời gian:</strong> Từ 15/01/2025 đến 25/01/2025</p>
<h3>Lưu ý quan trọng:</h3>
<ol>
<li>Sinh viên phải có mặt trước giờ thi 30 phút</li>
<li>Mang theo thẻ sinh viên và CMND/CCCD</li>
<li>Không mang tài liệu, điện thoại vào phòng thi</li>
<li>Xem lịch thi chi tiết trên Portal sinh viên</li>
</ol>
<p>Mọi thắc mắc liên hệ: <strong>Phòng Đào tạo - Email: daotao@ntt.edu.vn</strong></p>',
  'announcement',
  @admin_id,
  'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800',
  'published',
  '2025-01-05 09:00:00',
  567,
  NOW(),
  NOW()
),
(
  'Thông báo tuyển sinh Thạc sĩ năm 2025',
  'thong-bao-tuyen-sinh-thac-si-nam-2025',
  'Trường Đại học Nguyễn Tất Thành triển khai tuyển sinh chương trình Thạc sĩ năm 2025. Hạn chót nộp hồ sơ: 30/03/2025.',
  '<h2>Tuyển sinh Thạc sĩ 2025</h2>
<p>Nhà trường thông báo tuyển sinh các chương trình Thạc sĩ:</p>
<ul>
<li>Thạc sĩ Quản trị Kinh doanh (MBA)</li>
<li>Thạc sĩ Công nghệ Thông tin</li>
<li>Thạc sĩ Tài chính</li>
<li>Thạc sĩ Luật học</li>
</ul>
<h3>Điều kiện dự tuyển:</h3>
<ul>
<li>Tốt nghiệp Đại học (bằng cử nhân hoặc tương đương)</li>
<li>IELTS 5.5 hoặc TOEIC 650 (nếu có)</li>
<li>Có kinh nghiệm làm việc (ưu tiên)</li>
</ul>
<p><strong>Hạn nộp hồ sơ:</strong> 30/03/2025</p>
<p>Chi tiết: <a href="https://ntt.edu.vn/tuyen-sinh">ntt.edu.vn/tuyen-sinh</a></p>',
  'admission',
  @admin_id,
  'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800',
  'published',
  '2025-01-08 14:00:00',
  892,
  NOW(),
  NOW()
);

-- Events (Sự kiện)
INSERT INTO news (title, slug, summary, content, category, author_id, image_url, status, published_at, views, created_at, updated_at) VALUES
(
  'Hội thảo Khoa học "AI và Tương lai Giáo dục"',
  'hoi-thao-khoa-hoc-ai-va-tuong-lai-giao-duc',
  'Khoa Công nghệ Thông tin tổ chức hội thảo về ứng dụng AI trong giáo dục. Thời gian: 20/01/2025 tại Hội trường A.',
  '<h2>Hội thảo Khoa học: AI và Tương lai Giáo dục</h2>
<p><strong>Thời gian:</strong> 8h00 - 12h00, Thứ Sáu 20/01/2025</p>
<p><strong>Địa điểm:</strong> Hội trường A - Cơ sở Điện Biên Phủ</p>
<h3>Nội dung chính:</h3>
<ul>
<li>Tổng quan về AI trong giáo dục</li>
<li>Chatbot AI hỗ trợ sinh viên</li>
<li>Machine Learning trong đánh giá học tập</li>
<li>Demo sản phẩm từ sinh viên</li>
</ul>
<p><strong>Diễn giả:</strong></p>
<ul>
<li>TS. Nguyễn Văn A - Trưởng khoa CNTT</li>
<li>ThS. Trần Thị B - Chuyên gia AI</li>
</ul>
<p>Đăng ký tham dự: <a href="mailto:cntt@ntt.edu.vn">cntt@ntt.edu.vn</a></p>',
  'event',
  @admin_id,
  'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
  'published',
  '2025-01-15 10:00:00',
  445,
  NOW(),
  NOW()
),
(
  'Ngày hội Việc làm 2025',
  'ngay-hoi-viec-lam-2025',
  'Trường Đại học Nguyễn Tất Thành tổ chức Ngày hội Việc làm với sự tham gia của 50+ doanh nghiệp. Ngày 25/01/2025.',
  '<h2>Ngày hội Việc làm 2025 - Kết nối Sinh viên & Doanh nghiệp</h2>
<p><strong>Thời gian:</strong> 8h00 - 17h00, Thứ Bảy 25/01/2025</p>
<p><strong>Địa điểm:</strong> Sân vận động Trường ĐH NTT</p>
<h3>Các doanh nghiệp tham gia:</h3>
<ul>
<li>FPT Software, Viettel, VNPT</li>
<li>Sacombank, Vietcombank, BIDV</li>
<li>Unilever, P&G, Coca-Cola</li>
<li>Và 40+ doanh nghiệp khác</li>
</ul>
<h3>Hoạt động:</h3>
<ul>
<li>Phỏng vấn trực tiếp</li>
<li>Tư vấn nghề nghiệp</li>
<li>Workshop kỹ năng</li>
<li>Networking</li>
</ul>
<p><strong>Miễn phí tham gia!</strong> Mang theo CV và hồ sơ xin việc.</p>',
  'event',
  @admin_id,
  'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=800',
  'published',
  '2025-01-12 09:00:00',
  678,
  NOW(),
  NOW()
),
(
  'Giải bóng đá sinh viên NTT Cup 2025',
  'giai-bong-da-sinh-vien-ntt-cup-2025',
  'Khởi tranh giải bóng đá sinh viên NTT Cup 2025 với 16 đội tham gia. Thời gian: Từ 01/02 đến 15/02/2025.',
  '<h2>Giải bóng đá NTT Cup 2025</h2>
<p>Sau thành công của các mùa giải trước, NTT Cup 2025 chính thức khởi tranh!</p>
<h3>Thông tin giải đấu:</h3>
<ul>
<li><strong>Thời gian:</strong> 01/02 - 15/02/2025</li>
<li><strong>Số đội:</strong> 16 đội đại diện các khoa</li>
<li><strong>Hình thức:</strong> Đá vòng tròn + Knockout</li>
<li><strong>Địa điểm:</strong> Sân bóng Trường ĐH NTT</li>
</ul>
<h3>Giải thưởng:</h3>
<ul>
<li>🥇 Vô địch: 10 triệu VNĐ + Cup vàng</li>
<li>🥈 Á quân: 5 triệu VNĐ</li>
<li>🥉 Hạng Ba: 3 triệu VNĐ</li>
<li>Cầu thủ xuất sắc nhất, Vua phá lưới</li>
</ul>
<p>Đăng ký đội: Liên hệ Đoàn trường - 028.1234.5678</p>',
  'event',
  @admin_id,
  'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800',
  'published',
  '2025-01-18 15:00:00',
  321,
  NOW(),
  NOW()
);

-- Academic (Học thuật)
INSERT INTO news (title, slug, summary, content, category, author_id, image_url, status, published_at, views, created_at, updated_at) VALUES
(
  'Sinh viên NTT đạt giải Nhất cuộc thi Lập trình ACM ICPC 2024',
  'sinh-vien-ntt-dat-giai-nhat-acm-icpc-2024',
  'Đội tuyển Khoa CNTT xuất sắc giành giải Nhất cuộc thi Lập trình ACM ICPC khu vực miền Nam 2024.',
  '<h2>Thành tích xuất sắc của sinh viên NTT tại ACM ICPC 2024</h2>
<p>Ngày 15/12/2024, đội tuyển "NTT Coders" gồm 3 sinh viên Khoa Công nghệ Thông tin đã xuất sắc giành <strong>Giải Nhất</strong> cuộc thi Lập trình ACM ICPC khu vực miền Nam.</p>
<h3>Thành viên đội tuyển:</h3>
<ul>
<li>Nguyễn Văn A - K19 CNTT</li>
<li>Trần Thị B - K19 CNTT</li>
<li>Lê Văn C - K20 CNTT</li>
</ul>
<h3>Giải pháp nổi bật:</h3>
<p>Đội đã giải quyết 8/10 bài toán trong thời gian 5 giờ, với điểm số cao nhất trong 45 đội tham gia. Đặc biệt, bài toán khó nhất về Dynamic Programming được đội giải quyết chỉ trong 45 phút.</p>
<p><em>"Thành công này là kết quả của sự nỗ lực không ngừng nghỉ và sự hỗ trợ tận tình từ thầy cô Khoa CNTT"</em> - Nguyễn Văn A chia sẻ.</p>
<p>Nhà trường chúc mừng các em và hy vọng các em sẽ tiếp tục phát huy trong các cuộc thi quốc tế sắp tới.</p>',
  'academic',
  @admin_id,
  'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800',
  'published',
  '2024-12-16 11:00:00',
  1234,
  NOW(),
  NOW()
),
(
  'Hợp tác đào tạo với ĐH Tokyo - Nhật Bản',
  'hop-tac-dao-tao-voi-dh-tokyo-nhat-ban',
  'Trường ĐH NTT ký kết hợp tác với Đại học Tokyo trong đào tạo và nghiên cứu. Mở ra cơ hội học bổng cho sinh viên.',
  '<h2>Ký kết hợp tác chiến lược với Đại học Tokyo</h2>
<p>Ngày 10/01/2025, Trường Đại học Nguyễn Tất Thành đã chính thức ký kết Biên bản ghi nhớ (MoU) với Đại học Tokyo - Nhật Bản.</p>
<h3>Nội dung hợp tác:</h3>
<ul>
<li>Trao đổi sinh viên và giảng viên</li>
<li>Nghiên cứu khoa học chung</li>
<li>Chuyển giao công nghệ</li>
<li>Học bổng du học ngắn hạn</li>
</ul>
<h3>Cơ hội cho sinh viên NTT:</h3>
<ul>
<li>10 suất học bổng toàn phần/năm</li>
<li>20 suất học bổng ngắn hạn (3-6 tháng)</li>
<li>Tham gia dự án nghiên cứu</li>
<li>Thực tập tại các công ty Nhật Bản</li>
</ul>
<p><strong>Điều kiện:</strong> GPA ≥ 3.0, JLPT N3 hoặc tương đương</p>
<p>Chi tiết: Phòng Hợp tác Quốc tế - Email: international@ntt.edu.vn</p>',
  'academic',
  @admin_id,
  'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800',
  'published',
  '2025-01-11 13:00:00',
  987,
  NOW(),
  NOW()
);

-- Admission (Tuyển sinh)
INSERT INTO news (title, slug, summary, content, category, author_id, image_url, status, published_at, views, created_at, updated_at) VALUES
(
  'Tuyển sinh Đại học 2025 - Nhiều ưu đãi hấp dẫn',
  'tuyen-sinh-dai-hoc-2025-nhieu-uu-dai-hap-dan',
  'Nhà trường công bố chính sách tuyển sinh Đại học 2025 với nhiều ưu đãi học bổng và miễn giảm học phí.',
  '<h2>Tuyển sinh Đại học 2025</h2>
<p>Trường Đại học Nguyễn Tất Thành thông báo tuyển sinh năm 2025 với <strong>3000 chỉ tiêu</strong> cho 30+ ngành học.</p>
<h3>Phương thức xét tuyển:</h3>
<ol>
<li><strong>Xét điểm thi THPT:</strong> Tổ hợp A, A1, B, D1...</li>
<li><strong>Xét học bạ:</strong> Điểm trung bình 3 năm THPT</li>
<li><strong>Xét kết quả ĐGNL:</strong> ĐGNL ĐHQG, TP.HCM</li>
<li><strong>Tuyển thẳng:</strong> Học sinh giỏi, HSG cấp tỉnh trở lên</li>
</ol>
<h3>Chính sách học bổng:</h3>
<ul>
<li>🏆 Học bổng 100% (điểm ≥ 27/30)</li>
<li>🥇 Học bổng 75% (điểm 25-27/30)</li>
<li>🥈 Học bổng 50% (điểm 23-25/30)</li>
<li>💰 Miễn giảm học phí cho hộ nghèo, cận nghèo</li>
</ul>
<p><strong>Hạn nộp hồ sơ:</strong> 30/07/2025</p>
<p>Hotline tư vấn: <strong>1900.1234</strong></p>',
  'admission',
  @admin_id,
  'https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?w=800',
  'published',
  '2025-01-07 08:00:00',
  1567,
  NOW(),
  NOW()
);

-- Draft news (not published yet)
INSERT INTO news (title, slug, summary, content, category, author_id, status, created_at, updated_at) VALUES
(
  'Kế hoạch nâng cấp thư viện số',
  'ke-hoach-nang-cap-thu-vien-so',
  'Trường dự kiến nâng cấp hệ thống thư viện số với 100,000+ tài liệu điện tử.',
  '<p>Dự thảo kế hoạch...</p>',
  'announcement',
  @admin_id,
  'draft',
  NOW(),
  NOW()
);

SELECT 'News seeded successfully!' AS message;
SELECT COUNT(*) AS total_news FROM news;
SELECT category, COUNT(*) AS count FROM news GROUP BY category;
