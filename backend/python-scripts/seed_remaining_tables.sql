-- =====================================================
-- SEED DATA FOR REMAINING TABLES
-- Generated: 2025-11-09
-- Tables: admission_methods, admission_timeline, admission_scores
-- Using ACTUAL database schema
-- =====================================================

SET FOREIGN_KEY_CHECKS = 0;

-- ===== ADMISSION METHODS =====
-- Schema: id, title, icon, description, requirements, subjects, display_order, status, created_at, updated_at
DELETE FROM admission_methods WHERE id > 0;

INSERT INTO admission_methods (id, title, icon, description, requirements, subjects, display_order, status, created_at, updated_at)
VALUES (
    1, 
    'Xét tuyển kết quả thi THPT', 
    'school',
    'Xét tuyển kết quả thi tốt nghiệp THPT 2025 theo tổ hợp môn',
    JSON_ARRAY(
        'Xét điểm cộng các môn thi theo tổ hợp môn xét tuyển đạt ngưỡng tối thiểu',
        'Các ngành Y khoa: từ 23 điểm trở lên',
        'Ngành Răng-Hàm-Mặt: từ 22.5 điểm trở lên',
        'Y học cổ truyền, Dược học: từ 21 điểm trở lên',
        'Y học dự phòng, Xét nghiệm, Điều dưỡng, PHCN: từ 19 điểm trở lên',
        'Các ngành khác: từ 15 điểm trở lên'
    ),
    JSON_ARRAY(
        'A00: Toán - Lý - Hóa',
        'A01: Toán - Lý - Anh',
        'B00: Toán - Hóa - Sinh',
        'C00: Văn - Sử - Địa',
        'D01: Toán - Văn - Anh'
    ),
    1,
    'active',
    NOW(),
    NOW()
);

INSERT INTO admission_methods (id, title, icon, description, requirements, subjects, display_order, status, created_at, updated_at)
VALUES (
    2,
    'Xét tuyển kết quả học bạ',
    'book',
    'Xét tuyển theo điểm học bạ THPT với 10 đợt xét tuyển trong năm',
    JSON_ARRAY(
        'Xét điểm cả năm lớp 12: Tổng ĐTB môn học cả năm lớp 12 theo tổ hợp môn đạt từ 18 điểm trở lên',
        'Xét kết hợp: Tổng ĐTB môn học cả năm lớp 12 kết hợp điểm thi THPT/ĐGNL đạt từ 18 điểm trở lên',
        'Điểm xét tốt nghiệp: ĐTB cả năm lớp 12 (tất cả các môn) từ 6.0 trở lên',
        'Các ngành Y khoa, RHM, Y học cổ truyền, Dược: học lực Tốt (≥8.0)',
        'Y học dự phòng, Xét nghiệm, Điều dưỡng, PHCN: học lực Khá (≥6.5)'
    ),
    JSON_ARRAY(
        'A00: Toán - Lý - Hóa',
        'A01: Toán - Lý - Anh',
        'B00: Toán - Hóa - Sinh',
        'C00: Văn - Sử - Địa',
        'D01: Toán - Văn - Anh'
    ),
    2,
    'active',
    NOW(),
    NOW()
);

INSERT INTO admission_methods (id, title, icon, description, requirements, subjects, display_order, status, created_at, updated_at)
VALUES (
    3,
    'Xét tuyển kết quả đánh giá năng lực',
    'analytics',
    'Xét tuyển kết quả bài thi kiểm tra đánh giá năng lực của ĐHQG TPHCM, ĐHQG Hà Nội, V-SAT, ĐHSP TPHCM',
    JSON_ARRAY(
        'Xét kết quả bài thi từ: ĐHQG TP.HCM, ĐHQG Hà Nội, V-SAT, ĐHSP TP.HCM',
        'Có thể kết hợp với điểm thi tốt nghiệp THPT',
        'Dự kiến 3 đợt xét tuyển: Tháng 6, 7, 8/2025',
        'Lệ phí xét tuyển: 30,000 đồng/hồ sơ'
    ),
    JSON_ARRAY(
        'Điểm ĐGNL theo quy định của từng trường',
        'Có thể kết hợp điểm thi THPT'
    ),
    3,
    'active',
    NOW(),
    NOW()
);

INSERT INTO admission_methods (id, title, icon, description, requirements, subjects, display_order, status, created_at, updated_at)
VALUES (
    4,
    'Xét tuyển thẳng và ưu tiên',
    'star',
    'Xét tuyển thẳng, ưu tiên xét tuyển thí sinh đạt giải quốc gia, quốc tế',
    JSON_ARRAY(
        'Học sinh giỏi quốc gia các môn văn hóa',
        'Cuộc thi Khoa học kỹ thuật quốc gia',
        'Kỳ thi tay nghề Asean và quốc tế',
        'Thí sinh người nước ngoài đủ điều kiện học tập',
        'Theo diện cử tuyển của các tổ chức quốc tế',
        'Đối tượng ưu tiên theo Quy chế của Bộ GD&ĐT'
    ),
    JSON_ARRAY(
        'Giấy chứng nhận đạt giải',
        'Hồ sơ theo quy định'
    ),
    4,
    'active',
    NOW(),
    NOW()
);

-- ===== ADMISSION TIMELINE =====
-- Schema: id, year, month, title, description, status, event_order, created_at, updated_at
DELETE FROM admission_timeline WHERE id > 0;

INSERT INTO admission_timeline (id, year, month, title, description, status, event_order, created_at, updated_at)
VALUES (1, 2025, 'Tháng 2', 'Đợt xét học bạ 1-2', 'Nhận hồ sơ đăng ký xét tuyển học bạ đợt 1 và 2. Thời gian: 01/02 - 01/03. Xét điểm học bạ cả năm lớp 12.', 'completed', 1, NOW(), NOW());

INSERT INTO admission_timeline (id, year, month, title, description, status, event_order, created_at, updated_at)
VALUES (2, 2025, 'Tháng 3', 'Đợt xét học bạ 3 & Thi năng khiếu đợt 1', 'Xét tuyển học bạ đợt 3 (02/03 - 20/03). Thi năng khiếu đợt 1 cho các ngành Kiến trúc, Thiết kế, Nghệ thuật (15-16/03). Lệ phí: 100,000đ/môn.', 'completed', 2, NOW(), NOW());

INSERT INTO admission_timeline (id, year, month, title, description, status, event_order, created_at, updated_at)
VALUES (3, 2025, 'Tháng 4', 'Đợt xét học bạ 4 & Thi năng khiếu đợt 2', 'Xét tuyển học bạ đợt 4 (21/03 - 10/04). Thi năng khiếu đợt 2 cho các ngành Thiết kế đồ họa, Nội thất, Mỹ thuật (12-13/04).', 'completed', 3, NOW(), NOW());

INSERT INTO admission_timeline (id, year, month, title, description, status, event_order, created_at, updated_at)
VALUES (4, 2025, 'Tháng 5', 'Đợt xét học bạ 5-6 & Thi năng khiếu đợt 3', 'Xét tuyển học bạ đợt 5 và 6 (11/04 - 20/05). Thi năng khiếu đợt 3 - Đợt cuối cùng (10-11/05).', 'completed', 4, NOW(), NOW());

INSERT INTO admission_timeline (id, year, month, title, description, status, event_order, created_at, updated_at)
VALUES (5, 2025, 'Tháng 6', 'Xét học bạ 7-8 & ĐGNL đợt 1 & Thi THPT', 'Xét học bạ đợt 7-8 (21/05 - 20/06). Xét ĐGNL đợt 1 (01/06 - 15/06). Kỳ thi tốt nghiệp THPT quốc gia (26-28/06).', 'active', 5, NOW(), NOW());

INSERT INTO admission_timeline (id, year, month, title, description, status, event_order, created_at, updated_at)
VALUES (6, 2025, 'Tháng 7', 'Công bố điểm & Xét ĐGNL đợt 2', 'Bộ GD&ĐT công bố điểm thi THPT (10/07). Xét tuyển kết quả THPT (15/07 - 05/08). Xét ĐGNL đợt 2 (01/07 - 15/08).', 'upcoming', 6, NOW(), NOW());

INSERT INTO admission_timeline (id, year, month, title, description, status, event_order, created_at, updated_at)
VALUES (7, 2025, 'Tháng 8', 'Xét học bạ 9-10 & ĐGNL đợt 3 & Nhập học', 'Xét học bạ đợt 9-10 bổ sung (21/06 - 10/08). Xét ĐGNL đợt 3 (01/07 - 15/08). Thí sinh trúng tuyển hoàn thiện hồ sơ nhập học (20-31/08).', 'upcoming', 7, NOW(), NOW());

-- ===== ADMISSION SCORES =====
-- Schema: id, major_id, year, min_score, combination_code, notes, created_at, updated_at
DELETE FROM admission_scores WHERE id > 0;

-- Điểm chuẩn khối Y khoa (2024)
INSERT INTO admission_scores (id, major_id, year, min_score, combination_code, notes, created_at, updated_at)
VALUES (1, 1, 2024, 23.00, 'B00', 'Điểm chuẩn Y khoa năm 2024 - Tổ hợp Toán-Hóa-Sinh', NOW(), NOW());

INSERT INTO admission_scores (id, major_id, year, min_score, combination_code, notes, created_at, updated_at)
VALUES (2, 1, 2024, 22.50, 'D07', 'Điểm chuẩn Y khoa năm 2024 - Tổ hợp Toán-Hóa-Anh', NOW(), NOW());

INSERT INTO admission_scores (id, major_id, year, min_score, combination_code, notes, created_at, updated_at)
VALUES (3, 3, 2024, 22.50, 'B00', 'Điểm chuẩn Răng-Hàm-Mặt năm 2024 - Tổ hợp Toán-Hóa-Sinh', NOW(), NOW());

INSERT INTO admission_scores (id, major_id, year, min_score, combination_code, notes, created_at, updated_at)
VALUES (4, 3, 2024, 22.00, 'A00', 'Điểm chuẩn Răng-Hàm-Mặt năm 2024 - Tổ hợp Toán-Lý-Hóa', NOW(), NOW());

INSERT INTO admission_scores (id, major_id, year, min_score, combination_code, notes, created_at, updated_at)
VALUES (5, 4, 2024, 21.00, 'B00', 'Điểm chuẩn Dược học năm 2024 - Tổ hợp Toán-Hóa-Sinh', NOW(), NOW());

INSERT INTO admission_scores (id, major_id, year, min_score, combination_code, notes, created_at, updated_at)
VALUES (6, 4, 2024, 20.50, 'A00', 'Điểm chuẩn Dược học năm 2024 - Tổ hợp Toán-Lý-Hóa', NOW(), NOW());

INSERT INTO admission_scores (id, major_id, year, min_score, combination_code, notes, created_at, updated_at)
VALUES (7, 9, 2024, 21.00, 'B00', 'Điểm chuẩn Y học cổ truyền năm 2024 - Tổ hợp Toán-Hóa-Sinh', NOW(), NOW());

INSERT INTO admission_scores (id, major_id, year, min_score, combination_code, notes, created_at, updated_at)
VALUES (8, 2, 2024, 19.00, 'B00', 'Điểm chuẩn Y học dự phòng năm 2024 - Tổ hợp Toán-Hóa-Sinh', NOW(), NOW());

INSERT INTO admission_scores (id, major_id, year, min_score, combination_code, notes, created_at, updated_at)
VALUES (9, 5, 2024, 19.00, 'B00', 'Điểm chuẩn Điều dưỡng năm 2024 - Tổ hợp Toán-Hóa-Sinh', NOW(), NOW());

INSERT INTO admission_scores (id, major_id, year, min_score, combination_code, notes, created_at, updated_at)
VALUES (10, 6, 2024, 19.00, 'B00', 'Điểm chuẩn Kỹ thuật xét nghiệm y học năm 2024 - Tổ hợp Toán-Hóa-Sinh', NOW(), NOW());

INSERT INTO admission_scores (id, major_id, year, min_score, combination_code, notes, created_at, updated_at)
VALUES (11, 8, 2024, 19.00, 'B00', 'Điểm chuẩn Kỹ thuật phục hồi chức năng năm 2024 - Tổ hợp Toán-Hóa-Sinh', NOW(), NOW());

-- Điểm chuẩn khối Kinh tế (2024)
INSERT INTO admission_scores (id, major_id, year, min_score, combination_code, notes, created_at, updated_at)
VALUES (12, 11, 2024, 17.00, 'D01', 'Điểm chuẩn Quản trị kinh doanh năm 2024 - Tổ hợp Toán-Văn-Anh', NOW(), NOW());

INSERT INTO admission_scores (id, major_id, year, min_score, combination_code, notes, created_at, updated_at)
VALUES (13, 11, 2024, 16.50, 'C01', 'Điểm chuẩn Quản trị kinh doanh năm 2024 - Tổ hợp Toán-Lý-Anh', NOW(), NOW());

INSERT INTO admission_scores (id, major_id, year, min_score, combination_code, notes, created_at, updated_at)
VALUES (14, 17, 2024, 16.80, 'D01', 'Điểm chuẩn Marketing năm 2024 - Tổ hợp Toán-Văn-Anh', NOW(), NOW());

INSERT INTO admission_scores (id, major_id, year, min_score, combination_code, notes, created_at, updated_at)
VALUES (15, 23, 2024, 17.50, 'D01', 'Điểm chuẩn Kế toán năm 2024 - Tổ hợp Toán-Văn-Anh', NOW(), NOW());

INSERT INTO admission_scores (id, major_id, year, min_score, combination_code, notes, created_at, updated_at)
VALUES (16, 23, 2024, 17.00, 'A00', 'Điểm chuẩn Kế toán năm 2024 - Tổ hợp Toán-Lý-Hóa', NOW(), NOW());

INSERT INTO admission_scores (id, major_id, year, min_score, combination_code, notes, created_at, updated_at)
VALUES (17, 22, 2024, 17.20, 'D01', 'Điểm chuẩn Tài chính-Ngân hàng năm 2024 - Tổ hợp Toán-Văn-Anh', NOW(), NOW());

INSERT INTO admission_scores (id, major_id, year, min_score, combination_code, notes, created_at, updated_at)
VALUES (18, 25, 2024, 18.00, 'C00', 'Điểm chuẩn Luật năm 2024 - Tổ hợp Văn-Sử-Địa', NOW(), NOW());

INSERT INTO admission_scores (id, major_id, year, min_score, combination_code, notes, created_at, updated_at)
VALUES (19, 26, 2024, 18.00, 'C00', 'Điểm chuẩn Luật kinh tế năm 2024 - Tổ hợp Văn-Sử-Địa', NOW(), NOW());

INSERT INTO admission_scores (id, major_id, year, min_score, combination_code, notes, created_at, updated_at)
VALUES (20, 26, 2024, 17.50, 'D01', 'Điểm chuẩn Luật kinh tế năm 2024 - Tổ hợp Toán-Văn-Anh', NOW(), NOW());

-- Điểm chuẩn khối Công nghệ (2024)
INSERT INTO admission_scores (id, major_id, year, min_score, combination_code, notes, created_at, updated_at)
VALUES (21, 33, 2024, 18.50, 'A00', 'Điểm chuẩn Công nghệ thông tin năm 2024 - Tổ hợp Toán-Lý-Hóa', NOW(), NOW());

INSERT INTO admission_scores (id, major_id, year, min_score, combination_code, notes, created_at, updated_at)
VALUES (22, 33, 2024, 18.00, 'A01', 'Điểm chuẩn Công nghệ thông tin năm 2024 - Tổ hợp Toán-Lý-Anh', NOW(), NOW());

INSERT INTO admission_scores (id, major_id, year, min_score, combination_code, notes, created_at, updated_at)
VALUES (23, 33, 2024, 17.50, 'D01', 'Điểm chuẩn Công nghệ thông tin năm 2024 - Tổ hợp Toán-Văn-Anh', NOW(), NOW());

INSERT INTO admission_scores (id, major_id, year, min_score, combination_code, notes, created_at, updated_at)
VALUES (24, 32, 2024, 18.00, 'A00', 'Điểm chuẩn Kỹ thuật phần mềm năm 2024 - Tổ hợp Toán-Lý-Hóa', NOW(), NOW());

INSERT INTO admission_scores (id, major_id, year, min_score, combination_code, notes, created_at, updated_at)
VALUES (25, 31, 2024, 17.50, 'A00', 'Điểm chuẩn Mạng máy tính năm 2024 - Tổ hợp Toán-Lý-Hóa', NOW(), NOW());

-- Điểm chuẩn 2025 (dự kiến)
INSERT INTO admission_scores (id, major_id, year, min_score, combination_code, notes, created_at, updated_at)
VALUES (26, 1, 2025, 23.00, 'B00', 'Điểm chuẩn dự kiến Y khoa năm 2025 - Tổ hợp Toán-Hóa-Sinh', NOW(), NOW());

INSERT INTO admission_scores (id, major_id, year, min_score, combination_code, notes, created_at, updated_at)
VALUES (27, 3, 2025, 22.50, 'B00', 'Điểm chuẩn dự kiến Răng-Hàm-Mặt năm 2025 - Tổ hợp Toán-Hóa-Sinh', NOW(), NOW());

INSERT INTO admission_scores (id, major_id, year, min_score, combination_code, notes, created_at, updated_at)
VALUES (28, 4, 2025, 21.00, 'B00', 'Điểm chuẩn dự kiến Dược học năm 2025 - Tổ hợp Toán-Hóa-Sinh', NOW(), NOW());

INSERT INTO admission_scores (id, major_id, year, min_score, combination_code, notes, created_at, updated_at)
VALUES (29, 33, 2025, 18.50, 'A00', 'Điểm chuẩn dự kiến Công nghệ thông tin năm 2025 - Tổ hợp Toán-Lý-Hóa', NOW(), NOW());

INSERT INTO admission_scores (id, major_id, year, min_score, combination_code, notes, created_at, updated_at)
VALUES (30, 11, 2025, 17.00, 'D01', 'Điểm chuẩn dự kiến Quản trị kinh doanh năm 2025 - Tổ hợp Toán-Văn-Anh', NOW(), NOW());

SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================
-- SUMMARY
-- =====================================================
-- admission_methods: 4 records
-- admission_timeline: 7 records  
-- admission_scores: 30 records
-- =====================================================
