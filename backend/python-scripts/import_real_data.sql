-- ====================================================
-- IMPORT REAL DATA FROM NTT WEBSITE
-- Generated: 2025-11-09 22:51:00
-- ====================================================

USE ntt_student_support;

-- Clear existing data
DELETE FROM admission_scores;
DELETE FROM admission_timeline;
DELETE FROM admission_methods;
DELETE FROM majors;

-- ====================================================
-- ADMISSION METHODS (Phương thức tuyển sinh)
-- ====================================================

INSERT INTO admission_methods (method_name, icon, description, requirements, display_order, status, created_at, updated_at) 
VALUES ('Xét tuyển kết quả thi THPT Quốc gia 2025', 'school', 'Xét điểm cộng các môn thi theo tổ hợp môn xét tuyển. Áp dụng ngưỡng đảm bảo chất lượng đầu vào theo quy định của Bộ GD&ĐT.', NULL, 1, 'active', NOW(), NOW());
INSERT INTO admission_methods (method_name, icon, description, requirements, display_order, status, created_at, updated_at) 
VALUES ('Xét tuyển kết quả học bạ THPT', 'assignment', 'Xét ĐTB cả năm lớp 12 hoặc kết hợp với điểm thi THPT/ĐGNL. Dự kiến chia làm 10 đợt xét tuyển.', NULL, 2, 'active', NOW(), NOW());
INSERT INTO admission_methods (method_name, icon, description, requirements, display_order, status, created_at, updated_at) 
VALUES ('Xét tuyển kết quả Đánh giá năng lực', 'psychology', 'Xét kết quả bài thi ĐGNL của ĐHQG-HCM (≥550đ) hoặc ĐHQG-HN (≥70đ). Dự kiến 3 đợt xét tuyển.', NULL, 3, 'active', NOW(), NOW());
INSERT INTO admission_methods (method_name, icon, description, requirements, display_order, status, created_at, updated_at) 
VALUES ('Xét tuyển thẳng và ưu tiên', 'emoji_events', 'Tuyển thẳng theo quy định BGDĐT hoặc có chứng chỉ quốc tế (IELTS, SAT, ACT...). Ưu tiên xét cho thí sinh có chứng chỉ tiếng Anh.', NULL, 4, 'active', NOW(), NOW());

-- Inserted 4 admission methods

-- ====================================================
-- ADMISSION TIMELINE (Lịch trình tuyển sinh 2025)
-- ====================================================

INSERT INTO admission_timeline (year, month, event_name, description, start_date, end_date, status, display_order, created_at, updated_at) 
VALUES (2025, 2, 'Nhận hồ sơ xét tuyển (Đợt 1)', 'Từ ngày thông báo - 01/02/2025', '2025-01-15', '2025-02-01', 'completed', 1, NOW(), NOW());
INSERT INTO admission_timeline (year, month, event_name, description, start_date, end_date, status, display_order, created_at, updated_at) 
VALUES (2025, 2, 'Nhận hồ sơ xét tuyển (Đợt 2)', '02/02/2025 - 03/03/2025', '2025-02-02', '2025-03-03', 'completed', 2, NOW(), NOW());
INSERT INTO admission_timeline (year, month, event_name, description, start_date, end_date, status, display_order, created_at, updated_at) 
VALUES (2025, 3, 'Nhận hồ sơ xét tuyển (Đợt 3)', '04/03/2025 - 31/03/2025', '2025-03-04', '2025-03-31', 'completed', 3, NOW(), NOW());
INSERT INTO admission_timeline (year, month, event_name, description, start_date, end_date, status, display_order, created_at, updated_at) 
VALUES (2025, 4, 'Nhận hồ sơ xét tuyển (Đợt 4)', '01/04/2025 - 30/04/2025. Thi năng khiếu tháng 4/2025', '2025-04-01', '2025-04-30', 'completed', 4, NOW(), NOW());
INSERT INTO admission_timeline (year, month, event_name, description, start_date, end_date, status, display_order, created_at, updated_at) 
VALUES (2025, 5, 'Nhận hồ sơ xét tuyển (Đợt 5)', '01/05/2025 - 02/06/2025', '2025-05-01', '2025-06-02', 'upcoming', 5, NOW(), NOW());
INSERT INTO admission_timeline (year, month, event_name, description, start_date, end_date, status, display_order, created_at, updated_at) 
VALUES (2025, 6, 'Nhận hồ sơ xét tuyển (Đợt 6)', '03/06/2025 - 09/06/2025', '2025-06-03', '2025-06-09', 'upcoming', 6, NOW(), NOW());
INSERT INTO admission_timeline (year, month, event_name, description, start_date, end_date, status, display_order, created_at, updated_at) 
VALUES (2025, 6, 'Nhận hồ sơ xét tuyển (Đợt 7)', '10/06/2025 - 16/06/2025', '2025-06-10', '2025-06-16', 'upcoming', 7, NOW(), NOW());
INSERT INTO admission_timeline (year, month, event_name, description, start_date, end_date, status, display_order, created_at, updated_at) 
VALUES (2025, 6, 'Nhận hồ sơ xét tuyển (Đợt 8)', '17/06/2025 - 23/06/2025', '2025-06-17', '2025-06-23', 'upcoming', 8, NOW(), NOW());
INSERT INTO admission_timeline (year, month, event_name, description, start_date, end_date, status, display_order, created_at, updated_at) 
VALUES (2025, 6, 'Nhận hồ sơ xét tuyển (Đợt 9)', '24/06/2025 - 30/06/2025', '2025-06-24', '2025-06-30', 'upcoming', 9, NOW(), NOW());
INSERT INTO admission_timeline (year, month, event_name, description, start_date, end_date, status, display_order, created_at, updated_at) 
VALUES (2025, 7, 'Nhận hồ sơ xét tuyển (Đợt 10)', '01/07/2025 - 14/07/2025. Thi năng khiếu tháng 7/2025', '2025-07-01', '2025-07-14', 'upcoming', 10, NOW(), NOW());
INSERT INTO admission_timeline (year, month, event_name, description, start_date, end_date, status, display_order, created_at, updated_at) 
VALUES (2025, 7, 'Xét tuyển ĐGNL (Đợt 11)', '15/07/2025 - 28/07/2025', '2025-07-15', '2025-07-28', 'upcoming', 11, NOW(), NOW());
INSERT INTO admission_timeline (year, month, event_name, description, start_date, end_date, status, display_order, created_at, updated_at) 
VALUES (2025, 8, 'Công bố kết quả xét tuyển', 'Theo lịch BGDĐT. Tháng 08/2025. Thi năng khiếu tháng 8/2025', '2025-08-01', '2025-08-15', 'upcoming', 12, NOW(), NOW());

-- Inserted 12 timeline events

-- ====================================================
-- MAJORS (Ngành học từ dữ liệu thực tế)
-- ====================================================


-- Inserted 0 majors

-- ====================================================
-- ADMISSION SCORES (Điểm chuẩn 2023-2024)
-- ====================================================

INSERT INTO admission_scores (major_name, major_code, year, combination, score, notes, created_at, updated_at) 
VALUES ('Y khoa', '7720101', 2024, 'B00', 23.0, 'Ngưỡng ĐBCL đầu vào', NOW(), NOW());
INSERT INTO admission_scores (major_name, major_code, year, combination, score, notes, created_at, updated_at) 
VALUES ('Y khoa', '7720101', 2024, 'D07', 23.5, NULL, NOW(), NOW());
INSERT INTO admission_scores (major_name, major_code, year, combination, score, notes, created_at, updated_at) 
VALUES ('Răng - Hàm - Mặt', '7720501', 2024, 'A00', 22.5, 'Ngưỡng ĐBCL đầu vào', NOW(), NOW());
INSERT INTO admission_scores (major_name, major_code, year, combination, score, notes, created_at, updated_at) 
VALUES ('Răng - Hàm - Mặt', '7720501', 2024, 'B00', 23.0, NULL, NOW(), NOW());
INSERT INTO admission_scores (major_name, major_code, year, combination, score, notes, created_at, updated_at) 
VALUES ('Dược học', '7720201', 2024, 'A00', 21.0, 'Ngưỡng ĐBCL đầu vào', NOW(), NOW());
INSERT INTO admission_scores (major_name, major_code, year, combination, score, notes, created_at, updated_at) 
VALUES ('Dược học', '7720201', 2024, 'A01', 21.5, NULL, NOW(), NOW());
INSERT INTO admission_scores (major_name, major_code, year, combination, score, notes, created_at, updated_at) 
VALUES ('Dược học', '7720201', 2024, 'B00', 21.5, NULL, NOW(), NOW());
INSERT INTO admission_scores (major_name, major_code, year, combination, score, notes, created_at, updated_at) 
VALUES ('Điều dưỡng', '772030101', 2024, 'A00', 19.0, 'Ngưỡng ĐBCL đầu vào', NOW(), NOW());
INSERT INTO admission_scores (major_name, major_code, year, combination, score, notes, created_at, updated_at) 
VALUES ('Điều dưỡng', '772030101', 2024, 'B00', 19.5, NULL, NOW(), NOW());
INSERT INTO admission_scores (major_name, major_code, year, combination, score, notes, created_at, updated_at) 
VALUES ('Kỹ thuật xét nghiệm y học', '7720601', 2024, 'A00', 19.0, 'Ngưỡng ĐBCL đầu vào', NOW(), NOW());
INSERT INTO admission_scores (major_name, major_code, year, combination, score, notes, created_at, updated_at) 
VALUES ('Kỹ thuật xét nghiệm y học', '7720601', 2024, 'B00', 19.5, NULL, NOW(), NOW());
INSERT INTO admission_scores (major_name, major_code, year, combination, score, notes, created_at, updated_at) 
VALUES ('Công nghệ Thông tin', '7480201', 2024, 'A00', 22.5, 'Ngành hot', NOW(), NOW());
INSERT INTO admission_scores (major_name, major_code, year, combination, score, notes, created_at, updated_at) 
VALUES ('Công nghệ Thông tin', '7480201', 2024, 'A01', 23.0, 'Tổ hợp có Anh', NOW(), NOW());
INSERT INTO admission_scores (major_name, major_code, year, combination, score, notes, created_at, updated_at) 
VALUES ('Công nghệ Thông tin', '7480201', 2023, 'A00', 22.0, NULL, NOW(), NOW());
INSERT INTO admission_scores (major_name, major_code, year, combination, score, notes, created_at, updated_at) 
VALUES ('Công nghệ Thông tin', '7480201', 2023, 'A01', 22.5, NULL, NOW(), NOW());
INSERT INTO admission_scores (major_name, major_code, year, combination, score, notes, created_at, updated_at) 
VALUES ('Quản trị Kinh doanh', '7340101', 2024, 'D01', 20.5, 'Ngành hot', NOW(), NOW());
INSERT INTO admission_scores (major_name, major_code, year, combination, score, notes, created_at, updated_at) 
VALUES ('Quản trị Kinh doanh', '7340101', 2024, 'A01', 21.0, NULL, NOW(), NOW());
INSERT INTO admission_scores (major_name, major_code, year, combination, score, notes, created_at, updated_at) 
VALUES ('Quản trị Kinh doanh', '7340101', 2023, 'D01', 19.5, NULL, NOW(), NOW());
INSERT INTO admission_scores (major_name, major_code, year, combination, score, notes, created_at, updated_at) 
VALUES ('Quản trị Kinh doanh', '7340101', 2023, 'A01', 20.0, NULL, NOW(), NOW());

-- Inserted 19 admission scores

-- ====================================================
-- IMPORT COMPLETED
-- ====================================================
