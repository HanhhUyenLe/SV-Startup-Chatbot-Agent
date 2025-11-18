-- Seed Programs Data for NTT Student Support Platform
-- Chương trình đào tạo của từng khoa

-- Programs thuộc Khoa Công nghệ Thông tin (faculty_id=1)
INSERT INTO programs (code, name, faculty_id, level, duration_years, total_credits, description, status, created_at, updated_at) VALUES
('CNTT01', 'Công nghệ Thông tin', 1, 'bachelor', 4, 120, 'Chương trình đào tạo kỹ sư Công nghệ Thông tin', 'active', NOW(), NOW()),
('KTPM', 'Kỹ thuật Phần mềm', 1, 'bachelor', 4, 120, 'Chương trình đào tạo kỹ sư Phần mềm', 'active', NOW(), NOW()),
('HTTT', 'Hệ thống Thông tin', 1, 'bachelor', 4, 120, 'Quản trị và phát triển hệ thống thông tin', 'active', NOW(), NOW()),
('KHMT', 'Khoa học Máy tính', 1, 'bachelor', 4, 120, 'Nghiên cứu và ứng dụng máy tính', 'active', NOW(), NOW()),
('MMT', 'An toàn Mạng và Thông tin', 1, 'bachelor', 4, 120, 'Bảo mật và an toàn thông tin', 'active', NOW(), NOW());

-- Programs thuộc Khoa Kinh tế (faculty_id=2)
INSERT INTO programs (code, name, faculty_id, level, duration_years, total_credits, description, status, created_at, updated_at) VALUES
('QTKD', 'Quản trị Kinh doanh', 2, 'bachelor', 4, 120, 'Đào tạo chuyên gia quản trị doanh nghiệp', 'active', NOW(), NOW()),
('KT', 'Kinh tế', 2, 'bachelor', 4, 120, 'Kinh tế học và phân tích kinh tế', 'active', NOW(), NOW()),
('TCNH', 'Tài chính - Ngân hàng', 2, 'bachelor', 4, 120, 'Chuyên viên tài chính và ngân hàng', 'active', NOW(), NOW()),
('KT-TM', 'Kinh tế Thương mại', 2, 'bachelor', 4, 120, 'Thương mại quốc tế và marketing', 'active', NOW(), NOW()),
('KTDL', 'Kinh tế Du lịch', 2, 'bachelor', 4, 120, 'Quản trị du lịch và khách sạn', 'active', NOW(), NOW());

-- Programs thuộc Khoa Quản trị Kinh doanh (faculty_id=3)
INSERT INTO programs (code, name, faculty_id, level, duration_years, total_credits, description, status, created_at, updated_at) VALUES
('QTKD-DL', 'Quản trị Du lịch & Khách sạn', 3, 'bachelor', 4, 120, 'Chuyên gia quản trị trong lĩnh vực du lịch', 'active', NOW(), NOW()),
('QTKD-NN', 'Quản trị Nhà hàng', 3, 'bachelor', 4, 120, 'Quản lý và điều hành nhà hàng', 'active', NOW(), NOW()),
('QTKD-SK', 'Quản trị Sự kiện', 3, 'bachelor', 4, 120, 'Tổ chức và quản lý sự kiện', 'active', NOW(), NOW()),
('MARKETING', 'Marketing', 3, 'bachelor', 4, 120, 'Chiến lược marketing và thương hiệu', 'active', NOW(), NOW());

-- Programs thuộc Khoa Ngoại ngữ (faculty_id=4)
INSERT INTO programs (code, name, faculty_id, level, duration_years, total_credits, description, status, created_at, updated_at) VALUES
('NNTA', 'Ngôn ngữ Anh', 4, 'bachelor', 4, 120, 'Đào tạo giáo viên và chuyên viên tiếng Anh', 'active', NOW(), NOW()),
('NNTA-TMQT', 'Tiếng Anh Thương mại Quốc tế', 4, 'bachelor', 4, 120, 'Tiếng Anh trong kinh doanh quốc tế', 'active', NOW(), NOW()),
('NNTA-DL', 'Tiếng Anh Du lịch', 4, 'bachelor', 4, 120, 'Tiếng Anh chuyên ngành du lịch', 'active', NOW(), NOW()),
('NNNH', 'Ngôn ngữ Nhật', 4, 'bachelor', 4, 120, 'Đào tạo chuyên viên tiếng Nhật', 'active', NOW(), NOW()),
('NNTRUNG', 'Ngôn ngữ Trung Quốc', 4, 'bachelor', 4, 120, 'Đào tạo chuyên viên tiếng Trung', 'active', NOW(), NOW());

-- Programs thuộc Khoa Kỹ thuật - Hóa học (faculty_id=5)
INSERT INTO programs (code, name, faculty_id, level, duration_years, total_credits, description, status, created_at, updated_at) VALUES
('KTHH', 'Kỹ thuật Hóa học', 5, 'bachelor', 4, 135, 'Kỹ sư hóa học công nghiệp', 'active', NOW(), NOW()),
('KHMT-MT', 'Khoa học Môi trường', 5, 'bachelor', 4, 120, 'Quản lý và bảo vệ môi trường', 'active', NOW(), NOW()),
('CNSH', 'Công nghệ Sinh học', 5, 'bachelor', 4, 135, 'Ứng dụng công nghệ sinh học', 'active', NOW(), NOW()),
('CNTP', 'Công nghệ Thực phẩm', 5, 'bachelor', 4, 135, 'Chế biến và kiểm định thực phẩm', 'active', NOW(), NOW());

-- Programs thuộc Khoa Luật (faculty_id=6)
INSERT INTO programs (code, name, faculty_id, level, duration_years, total_credits, description, status, created_at, updated_at) VALUES
('LUAT', 'Luật', 6, 'bachelor', 4, 135, 'Đào tạo cử nhân luật', 'active', NOW(), NOW()),
('LUATKT', 'Luật Kinh tế', 6, 'bachelor', 4, 135, 'Luật thương mại và kinh doanh', 'active', NOW(), NOW()),
('LUATHC', 'Luật Hành chính', 6, 'bachelor', 4, 135, 'Luật hành chính và công quyền', 'active', NOW(), NOW());

-- Programs thuộc Khoa Điện - Điện tử & Khoa học Tự nhiên (faculty_id=8)
INSERT INTO programs (code, name, faculty_id, level, duration_years, total_credits, description, status, created_at, updated_at) VALUES
('DTVT', 'Điện tử Viễn thông', 8, 'bachelor', 4, 135, 'Kỹ sư điện tử và viễn thông', 'active', NOW(), NOW()),
('TDHT', 'Tự động hóa', 8, 'bachelor', 4, 135, 'Hệ thống tự động hóa công nghiệp', 'active', NOW(), NOW()),
('DKTDD', 'Điều khiển Tự động', 8, 'bachelor', 4, 135, 'Thiết kế hệ thống điều khiển', 'active', NOW(), NOW()),
('CNTT-DT', 'Công nghệ Thông tin - Điện tử', 8, 'bachelor', 4, 135, 'Kết hợp CNTT và Điện tử', 'active', NOW(), NOW());

-- Master Programs (Thạc sĩ) - Một số chương trình tiêu biểu
INSERT INTO programs (code, name, faculty_id, level, duration_years, total_credits, description, status, created_at, updated_at) VALUES
('MSIT', 'Thạc sĩ Công nghệ Thông tin', 1, 'master', 2, 60, 'Chương trình thạc sĩ CNTT', 'active', NOW(), NOW()),
('MSBA', 'Thạc sĩ Quản trị Kinh doanh', 2, 'master', 2, 60, 'MBA - Master of Business Administration', 'active', NOW(), NOW()),
('MSFIN', 'Thạc sĩ Tài chính', 2, 'master', 2, 60, 'Chuyên gia tài chính doanh nghiệp', 'active', NOW(), NOW()),
('MSLAW', 'Thạc sĩ Luật', 6, 'master', 2, 60, 'Thạc sĩ Luật học', 'active', NOW(), NOW());

-- PhD Programs (Tiến sĩ) - Một số chương trình nghiên cứu
INSERT INTO programs (code, name, faculty_id, level, duration_years, total_credits, description, status, created_at, updated_at) VALUES
('PHDCS', 'Tiến sĩ Khoa học Máy tính', 1, 'phd', 4, 90, 'Nghiên cứu chuyên sâu về máy tính', 'active', NOW(), NOW()),
('PHDECON', 'Tiến sĩ Kinh tế', 2, 'phd', 4, 90, 'Nghiên cứu kinh tế học', 'active', NOW(), NOW());

SELECT 'Programs seeded successfully!' AS message;
SELECT COUNT(*) AS total_programs FROM programs;
