-- =====================================================
-- IMPORT TẤT CẢ DỮ LIỆU THẬT CHO NTT STUDENT SUPPORT
-- Generated: 2025-11-09 23:16:16
-- Source: Dữ liệu từ website ntt.edu.vn
-- =====================================================

SET FOREIGN_KEY_CHECKS = 0;

-- ===== ADMISSION METHODS (Phương thức tuyển sinh) =====
DELETE FROM admission_methods WHERE id > 0;

INSERT INTO admission_methods (id, name, description, requirements, created_at, updated_at)
VALUES (1, 'Xét tuyển kết quả thi THPT', 
'Xét tuyển kết quả thi tốt nghiệp THPT 2025 theo tổ hợp môn',
'Xét điểm cộng các môn thi theo tổ hợp môn xét tuyển đạt ngưỡng tối thiểu. Các ngành Y khoa yêu cầu điểm từ 23 trở lên. Ngành Răng-Hàm-Mặt từ 22.5 điểm. Y học cổ truyền, Dược học từ 21 điểm. Các ngành khác từ 19 điểm.',
NOW(), NOW());
INSERT INTO admission_methods (id, name, description, requirements, created_at, updated_at)
VALUES (2, 'Xét tuyển kết quả học bạ', 
'Xét tuyển theo điểm học bạ THPT với 10 đợt xét tuyển',
'Xét điểm cả năm lớp 12: tổng ĐTB môn học cả năm lớp 12 theo tổ hợp môn đạt từ 18 trở lên. HOẶC Xét kết hợp: tổng ĐTB môn học cả năm lớp 12 kết hợp điểm thi tốt nghiệp THPT/ĐGNL đạt từ 18 trở lên. Điểm xét tốt nghiệp từ 6.0 trở lên.',
NOW(), NOW());
INSERT INTO admission_methods (id, name, description, requirements, created_at, updated_at)
VALUES (3, 'Xét tuyển kết quả ĐGNL', 
'Xét tuyển kết quả bài thi kiểm tra đánh giá năng lực của ĐHQG TPHCM, ĐHQG Hà Nội, V-SAT, ĐHSP TPHCM',
'Xét kết quả bài thi đánh giá năng lực từ các đại học quốc gia (có thể kết hợp điểm thi tốt nghiệp THPT). Dự kiến 3 đợt xét tuyển trong năm.',
NOW(), NOW());
INSERT INTO admission_methods (id, name, description, requirements, created_at, updated_at)
VALUES (4, 'Xét tuyển thẳng và ưu tiên', 
'Xét tuyển thẳng, ưu tiên xét tuyển thí sinh đạt giải quốc gia',
'Xét tuyển thẳng thí sinh đạt giải học sinh giỏi quốc gia, cuộc thi Khoa học kỹ thuật quốc gia, Kỳ thi tay nghề Asean và quốc tế. Xét tuyển thí sinh người nước ngoài đủ điều kiện học tập hoặc theo diện cử tuyển.',
NOW(), NOW());

-- ===== ADMISSION TIMELINE (Lịch trình tuyển sinh 2025) =====
DELETE FROM admission_timeline WHERE id > 0;

INSERT INTO admission_timeline (id, event_name, event_date, end_date, description, created_at, updated_at)
VALUES (1, 'Đợt xét học bạ 1', '2025-02-01', '2025-02-15', 'Xét tuyển học bạ đợt 1 - Nhận hồ sơ đăng ký xét tuyển học bạ lớp 12', NOW(), NOW());
INSERT INTO admission_timeline (id, event_name, event_date, end_date, description, created_at, updated_at)
VALUES (2, 'Đợt xét học bạ 2', '2025-02-16', '2025-03-01', 'Xét tuyển học bạ đợt 2 - Tiếp tục nhận hồ sơ ĐKXT', NOW(), NOW());
INSERT INTO admission_timeline (id, event_name, event_date, end_date, description, created_at, updated_at)
VALUES (3, 'Đợt xét học bạ 3', '2025-03-02', '2025-03-20', 'Xét tuyển học bạ đợt 3', NOW(), NOW());
INSERT INTO admission_timeline (id, event_name, event_date, end_date, description, created_at, updated_at)
VALUES (4, 'Thi năng khiếu đợt 1', '2025-03-15', '2025-03-16', 'Thi năng khiếu cho các ngành Kiến trúc, Thiết kế, Nghệ thuật - Đợt 1. Hình thức: Thi tập trung hoặc nộp bài dự thi kết hợp phỏng vấn trực tuyến. Lệ phí: 100.000đ/môn thi.', NOW(), NOW());
INSERT INTO admission_timeline (id, event_name, event_date, end_date, description, created_at, updated_at)
VALUES (5, 'Đợt xét học bạ 4', '2025-03-21', '2025-04-10', 'Xét tuyển học bạ đợt 4', NOW(), NOW());
INSERT INTO admission_timeline (id, event_name, event_date, end_date, description, created_at, updated_at)
VALUES (6, 'Thi năng khiếu đợt 2', '2025-04-12', '2025-04-13', 'Thi năng khiếu đợt 2 - Các ngành Kiến trúc, Thiết kế đồ họa, Nội thất, Mỹ thuật', NOW(), NOW());
INSERT INTO admission_timeline (id, event_name, event_date, end_date, description, created_at, updated_at)
VALUES (7, 'Đợt xét học bạ 5-6', '2025-04-11', '2025-05-20', 'Xét tuyển học bạ đợt 5 và 6', NOW(), NOW());
INSERT INTO admission_timeline (id, event_name, event_date, end_date, description, created_at, updated_at)
VALUES (8, 'Thi năng khiếu đợt 3', '2025-05-10', '2025-05-11', 'Thi năng khiếu đợt 3 - Đợt cuối cùng', NOW(), NOW());
INSERT INTO admission_timeline (id, event_name, event_date, end_date, description, created_at, updated_at)
VALUES (9, 'Đợt xét học bạ 7-8', '2025-05-21', '2025-06-20', 'Xét tuyển học bạ đợt 7 và 8', NOW(), NOW());
INSERT INTO admission_timeline (id, event_name, event_date, end_date, description, created_at, updated_at)
VALUES (10, 'Xét tuyển ĐGNL đợt 1', '2025-06-01', '2025-06-15', 'Xét tuyển kết quả đánh giá năng lực ĐHQG TPHCM, ĐHQG Hà Nội - Đợt 1', NOW(), NOW());
INSERT INTO admission_timeline (id, event_name, event_date, end_date, description, created_at, updated_at)
VALUES (11, 'Thi tốt nghiệp THPT 2025', '2025-06-26', '2025-06-28', 'Kỳ thi tốt nghiệp THPT quốc gia năm 2025', NOW(), NOW());
INSERT INTO admission_timeline (id, event_name, event_date, end_date, description, created_at, updated_at)
VALUES (12, 'Công bố điểm thi THPT', '2025-07-10', '2025-07-10', 'Bộ GD&ĐT công bố điểm thi tốt nghiệp THPT 2025', NOW(), NOW());
INSERT INTO admission_timeline (id, event_name, event_date, end_date, description, created_at, updated_at)
VALUES (13, 'Xét tuyển kết quả THPT', '2025-07-15', '2025-08-05', 'Xét tuyển theo kết quả thi tốt nghiệp THPT 2025 - Theo lịch của Bộ GD&ĐT', NOW(), NOW());
INSERT INTO admission_timeline (id, event_name, event_date, end_date, description, created_at, updated_at)
VALUES (14, 'Đợt xét học bạ 9-10', '2025-06-21', '2025-08-10', 'Xét tuyển học bạ đợt 9 và 10 - Đợt bổ sung cuối cùng', NOW(), NOW());
INSERT INTO admission_timeline (id, event_name, event_date, end_date, description, created_at, updated_at)
VALUES (15, 'Xét tuyển ĐGNL đợt 2-3', '2025-07-01', '2025-08-15', 'Xét tuyển đánh giá năng lực đợt 2 và 3', NOW(), NOW());
INSERT INTO admission_timeline (id, event_name, event_date, end_date, description, created_at, updated_at)
VALUES (16, 'Nhập học khóa 2025', '2025-08-20', '2025-08-31', 'Thí sinh trúng tuyển hoàn thiện hồ sơ nhập học và đóng học phí', NOW(), NOW());

-- ===== MAJORS DATA (Dữ liệu ngành học thật) =====
-- Xóa dữ liệu cũ
DELETE FROM majors WHERE id > 0;

INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (1, 'Y khoa', '7720101', 'Ngành Y khoa - 7720101. Thời gian đào tạo: 6. Tổ hợp xét tuyển: B00, D07, B08.', '6 years', 2, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (2, 'Y học dự phòng', '7720110', 'Ngành Y học dự phòng - 7720110. Thời gian đào tạo: 6. Tổ hợp xét tuyển: B00, D07, B08.', '6 years', 2, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (3, 'Răng - Hàm - Mặt', '7720501', 'Ngành Răng - Hàm - Mặt - 7720501. Thời gian đào tạo: 6. Tổ hợp xét tuyển: A00, B00, B08, D07.', '6 years', 2, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (4, 'Dược học (Quản lý và cung ứng thuốc / Sản xuất và phát triển thuốc / Dược lâm sàng)', '7720201', 'Ngành Dược học (Quản lý và cung ứng thuốc / Sản xuất và phát triển thuốc / Dược lâm sàng) - 7720201. Thời gian đào tạo: 5 - 5.5. Tổ hợp xét tuyển: A00, A01, B00, D07.', '5 years', 2, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (5, 'Điều dưỡng (Điều dưỡng đa khoa / Hộ sinh / Gây mê hồi sức / Răng Hàm Mặt)', '772030101', 'Ngành Điều dưỡng (Điều dưỡng đa khoa / Hộ sinh / Gây mê hồi sức / Răng Hàm Mặt) - 772030101. Thời gian đào tạo: 4. Tổ hợp xét tuyển: A00, A01, B00, D07.', '4 years', 2, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (6, 'Kỹ thuật xét nghiệm y học', '7720601', 'Ngành Kỹ thuật xét nghiệm y học - 7720601. Thời gian đào tạo: 4 - 4.5. Tổ hợp xét tuyển: A00, B00, B08, D07.', '4 years', 2, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (7, 'Quản lý bệnh viện (Quản trị bệnh viện / Thư ký y khoa / Công tác xã hội bệnh viện / Marketing bệnh viện / Quản lý chất lượng bệnh viện)', '7720802', 'Ngành Quản lý bệnh viện (Quản trị bệnh viện / Thư ký y khoa / Công tác xã hội bệnh viện / Marketing bệnh viện / Quản lý chất lượng bệnh viện) - 7720802. Thời gian đào tạo: 3 - 4. Tổ hợp xét tuyển: B00, C00, C04, D01.', '3 years', 2, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (8, 'Kỹ thuật Phục hồi chức năng', '7720603', 'Ngành Kỹ thuật Phục hồi chức năng - 7720603. Thời gian đào tạo: 4. Tổ hợp xét tuyển: A00, A01, B00, D07.', '4 years', 2, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (9, 'Y học cổ truyền', '7720115', 'Ngành Y học cổ truyền - 7720115. Thời gian đào tạo: 6. Tổ hợp xét tuyển: A00, A01, B00, D07.', '6 years', 2, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (10, 'Thú y (Bệnh học Động vật / Dược Thú y / Thú y thủy sản / Thú cưng)', '7640101', 'Ngành Thú y (Bệnh học Động vật / Dược Thú y / Thú y thủy sản / Thú cưng) - 7640101. Thời gian đào tạo: 4.5. Tổ hợp xét tuyển: A00, B00, B08, D07.', '4 years', 2, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (11, 'Quản trị kinh doanh - Kinh doanh Tổng hợp - Kinh doanh Bất động sản - Kinh doanh Thương mại', '7340101', 'Ngành Quản trị kinh doanh - Kinh doanh Tổng hợp - Kinh doanh Bất động sản - Kinh doanh Thương mại - 7340101. Thời gian đào tạo: 3 - 3.5. Tổ hợp xét tuyển: C01, C04, D01, X01.', '3 years', 3, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (12, 'Quản trị kinh doanh (Chuẩn quốc tế)', '7340101_QT', 'Ngành Quản trị kinh doanh (Chuẩn quốc tế) - 7340101_QT. Thời gian đào tạo: 3.5. Tổ hợp xét tuyển: A00, C01, C03, D01.', '3 years', 3, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (13, 'Quản trị kinh doanh dược mỹ phẩm và thực phẩm', '7340101_KDTP', 'Ngành Quản trị kinh doanh dược mỹ phẩm và thực phẩm - 7340101_KDTP. Thời gian đào tạo: 3.5. Tổ hợp xét tuyển: A00, A01, D01, D07.', '3 years', 3, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (14, 'Kinh doanh sáng tạo', '7340101_KDST', 'Ngành Kinh doanh sáng tạo - 7340101_KDST. Thời gian đào tạo: 3.5. Tổ hợp xét tuyển: A00, D01, C01, C03.', '3 years', 3, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (15, 'Quản trị doanh nghiệp và công nghệ', '7340101_DNCN', 'Ngành Quản trị doanh nghiệp và công nghệ - 7340101_DNCN. Thời gian đào tạo: 3.5. Tổ hợp xét tuyển: A00, D01, C01, C03.', '3 years', 3, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (16, 'Quản trị nhân lực', '7340404', 'Ngành Quản trị nhân lực - 7340404. Thời gian đào tạo: 3 - 3.5. Tổ hợp xét tuyển: C01, C04, D01, X01.', '3 years', 3, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (17, 'Marketing', '7340115', 'Ngành Marketing - 7340115. Thời gian đào tạo: 3 - 3.5. Tổ hợp xét tuyển: C01, C04, D01, X01.', '3 years', 3, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (18, 'Marketing Số và Truyền thông Xã hội', '7340115_DM', 'Ngành Marketing Số và Truyền thông Xã hội - 7340115_DM. Thời gian đào tạo: 3.5. Tổ hợp xét tuyển: A00, D01, C01, C03.', '3 years', 3, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (19, 'Kinh doanh quốc tế', '7340120', 'Ngành Kinh doanh quốc tế - 7340120. Thời gian đào tạo: 3 - 3.5. Tổ hợp xét tuyển: A00, D01, C01, C03.', '3 years', 3, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (20, 'Thương mại điện tử', '7340122', 'Ngành Thương mại điện tử - 7340122. Thời gian đào tạo: 3.5. Tổ hợp xét tuyển: C01, C04, D01, X01.', '3 years', 3, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (21, 'Thương mại điện tử (Chuẩn quốc tế)', '7340122_QT', 'Ngành Thương mại điện tử (Chuẩn quốc tế) - 7340122_QT. Thời gian đào tạo: 3.5. Tổ hợp xét tuyển: A00, C01, C03, D01.', '3 years', 3, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (22, 'Tài chính - Ngân hàng - Công nghệ tài chính', '7340201', 'Ngành Tài chính - Ngân hàng - Công nghệ tài chính - 7340201. Thời gian đào tạo: 3. Tổ hợp xét tuyển: A00, A01, D01, D07.', '3 years', 3, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (23, 'Kế toán', '7340301', 'Ngành Kế toán - 7340301. Thời gian đào tạo: 3. Tổ hợp xét tuyển: A00, A01, D01, D07.', '3 years', 3, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (24, 'Kế toán (Chuẩn quốc tế)', '7340301_QT', 'Ngành Kế toán (Chuẩn quốc tế) - 7340301_QT. Thời gian đào tạo: 3.5. Tổ hợp xét tuyển: A00, C01, C03, D01.', '3 years', 3, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (25, 'Luật - Luật hành chính - Luật dân sự - Luật hình sự', '7380101', 'Ngành Luật - Luật hành chính - Luật dân sự - Luật hình sự - 7380101. Thời gian đào tạo: 3.5. Tổ hợp xét tuyển: A00, C00, C03, X01.', '3 years', 3, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (26, 'Luật kinh tế', '7380107', 'Ngành Luật kinh tế - 7380107. Thời gian đào tạo: 3.5 - 4. Tổ hợp xét tuyển: A00, C00, C03, X01.', '3 years', 3, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (27, 'Luật kinh tế (Chuẩn quốc tế)', '7380107_QT', 'Ngành Luật kinh tế (Chuẩn quốc tế) - 7380107_QT. Thời gian đào tạo: 3.5. Tổ hợp xét tuyển: A00, C01, C03, D01.', '3 years', 3, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (28, 'Kinh tế số - Kinh doanh số', '7310109', 'Ngành Kinh tế số - Kinh doanh số - 7310109. Thời gian đào tạo: 3.5. Tổ hợp xét tuyển: D01, C01, C02, C03, C04, X01.', '3 years', 3, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (29, 'Công nghệ sinh học - CNSH y dược và động vật - Nông nghiệp Công nghệ cao - Quản trị công nghệ sinh học', '7420201', 'Ngành Công nghệ sinh học - CNSH y dược và động vật - Nông nghiệp Công nghệ cao - Quản trị công nghệ sinh học - 7420201. Thời gian đào tạo: 3.5 - 4. Tổ hợp xét tuyển: A00, B00, D07, B08.', '3 years', 7, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (30, 'Khoa học y sinh - Khoa học y sinh trong sức khỏe - Khoa học y sinh trong thẩm mỹ', '7420204', 'Ngành Khoa học y sinh - Khoa học y sinh trong sức khỏe - Khoa học y sinh trong thẩm mỹ - 7420204. Thời gian đào tạo: 3 - 3.5. Tổ hợp xét tuyển: A00, B00, A02, B03, C02, C08, D07, B08, X14, X15, X16.', '3 years', 7, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (31, 'Mạng máy tính và truyền thông dữ liệu - Công nghệ kỹ thuật mạng - Quản trị hệ thống mạng - An ninh mạng', '7480102', 'Ngành Mạng máy tính và truyền thông dữ liệu - Công nghệ kỹ thuật mạng - Quản trị hệ thống mạng - An ninh mạng - 7480102. Thời gian đào tạo: 3 - 3.5. Tổ hợp xét tuyển: A00, A01, D01, X02.', '3 years', 7, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (32, 'Kỹ thuật phần mềm - Công nghệ kỹ thuật phần mềm - Quản trị dự án phần mềm - Thực tế ảo và Lập trình Games', '7480103', 'Ngành Kỹ thuật phần mềm - Công nghệ kỹ thuật phần mềm - Quản trị dự án phần mềm - Thực tế ảo và Lập trình Games - 7480103. Thời gian đào tạo: 3 - 3.5. Tổ hợp xét tuyển: A00, A01, D01, D02.', '3 years', 7, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (33, 'Công nghệ thông tin - Khoa học máy tính - Hệ thống thông tin - Kỹ thuật Công nghệ thông tin', '7480201', 'Ngành Công nghệ thông tin - Khoa học máy tính - Hệ thống thông tin - Kỹ thuật Công nghệ thông tin - 7480201. Thời gian đào tạo: 3 - 3.5. Tổ hợp xét tuyển: A00, A01, D01, X02.', '3 years', 7, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (34, 'Công nghệ thông tin (Chuẩn quốc tế)', '7480201_QT', 'Ngành Công nghệ thông tin (Chuẩn quốc tế) - 7480201_QT. Thời gian đào tạo: 4. Tổ hợp xét tuyển: A00, C01, C03, D01.', '4 years', 7, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (35, 'Công nghệ và đổi mới sáng tạo', '7480201_CNST', 'Ngành Công nghệ và đổi mới sáng tạo - 7480201_CNST. Thời gian đào tạo: 4. Tổ hợp xét tuyển: A00, C01, C03, D01.', '4 years', 7, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (36, 'CNTT và Dữ liệu Tài nguyên môi trường', '7480201_DLMT', 'Ngành CNTT và Dữ liệu Tài nguyên môi trường - 7480201_DLMT. Thời gian đào tạo: 3.5. Tổ hợp xét tuyển: A00, B00, A01, D01.', '3 years', 7, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (37, 'Trí tuệ nhân tạo - Công nghệ Trí tuệ nhân tạo - Hệ thống thông minh - Thị giác máy tính', '7480107', 'Ngành Trí tuệ nhân tạo - Công nghệ Trí tuệ nhân tạo - Hệ thống thông minh - Thị giác máy tính - 7480107. Thời gian đào tạo: 3 - 3.5. Tổ hợp xét tuyển: A00, A01, D01, X02.', '3 years', 7, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (38, 'Khoa học dữ liệu - Công nghệ Khoa học dữ liệu - Dữ liệu tài nguyên môi trường - Quản lý và khai thác dữ liệu', '7460108', 'Ngành Khoa học dữ liệu - Công nghệ Khoa học dữ liệu - Dữ liệu tài nguyên môi trường - Quản lý và khai thác dữ liệu - 7460108. Thời gian đào tạo: 3 - 3.5. Tổ hợp xét tuyển: A00, A01, D01, X02.', '3 years', 7, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (39, 'Khoa học vật liệu - Vật liệu tiên tiến và Công nghệ nano', '7440122', 'Ngành Khoa học vật liệu - Vật liệu tiên tiến và Công nghệ nano - 7440122. Thời gian đào tạo: 3.5. Tổ hợp xét tuyển: A00, A01, D07, C01.', '3 years', 7, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (40, 'Kỹ thuật điện, điện tử', '751030101', 'Ngành Kỹ thuật điện, điện tử - 751030101. Thời gian đào tạo: 3.5 - 4. Tổ hợp xét tuyển: A00, A01, D01, A02, A03, A04, C01, D26, D27, D28, D29, D30, X05, X07, X08, X11, X12, X27, X28.', '3 years', 7, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (41, 'Tự động hóa', '751030102', 'Ngành Tự động hóa - 751030102. Thời gian đào tạo: 3.5 - 4. Tổ hợp xét tuyển: A00, A01, D01, A02, A03, A04, C01, D26, D27, D28, D29, D30, X05, X07, X08, X11, X12, X27, X28.', '3 years', 7, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (42, 'Công nghệ vi mạch bán dẫn', '751030103', 'Ngành Công nghệ vi mạch bán dẫn - 751030103. Thời gian đào tạo: 3.5 - 4. Tổ hợp xét tuyển: A00, A01, D01, A02, A03, A04, C01, D26, D27, D28, D29, D30, X05, X07, X08, X11, X12, X27, X28.', '3 years', 7, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (43, 'Cơ điện tử', '751020301', 'Ngành Cơ điện tử - 751020301. Thời gian đào tạo: 3.5 - 4. Tổ hợp xét tuyển: A00, A01, D01, A02, A03, A04, C01, D26, D27, D28, D29, D30, X05, X07, X08, X11, X12, X27, X28.', '3 years', 7, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (44, 'Robot và Trí tuệ nhân tạo', '751020302', 'Ngành Robot và Trí tuệ nhân tạo - 751020302. Thời gian đào tạo: 3.5 - 4. Tổ hợp xét tuyển: A00, A01, D01, A02, A03, A04, C01, D26, D27, D28, D29, D30, X05, X07, X08, X11, X12, X27, X28.', '3 years', 7, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (45, 'Công nghệ chế tạo máy số', '751020303', 'Ngành Công nghệ chế tạo máy số - 751020303. Thời gian đào tạo: 3.5 - 4. Tổ hợp xét tuyển: A00, A01, D01, A02, A03, A04, C01, D26, D27, D28, D29, D30, X05, X07, X08, X11, X12, X27, X28.', '3 years', 8, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (46, 'Cơ khí tự động', '751020304', 'Ngành Cơ khí tự động - 751020304. Thời gian đào tạo: 3.5 - 4. Tổ hợp xét tuyển: A00, A01, D01, A02, A03, A04, C01, D26, D27, D28, D29, D30, X05, X07, X08, X11, X12, X27, X28.', '3 years', 8, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (47, 'Công nghệ kỹ thuật ô tô (Chuẩn quốc tế)', '7510205_QT', 'Ngành Công nghệ kỹ thuật ô tô (Chuẩn quốc tế) - 7510205_QT. Thời gian đào tạo: 4. Tổ hợp xét tuyển: A00, C01, C03, D01.', '4 years', 8, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (48, 'Công nghệ kỹ thuật ô tô', '751020501', 'Ngành Công nghệ kỹ thuật ô tô - 751020501. Thời gian đào tạo: 3.5 - 4. Tổ hợp xét tuyển: A00, A01, D01, A02, A03, A04, C01, D26, D27, D28, D29, D30, X05, X07, X08, X11, X12, X27, X28.', '3 years', 8, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (49, 'Công nghệ ô tô điện', '751020502', 'Ngành Công nghệ ô tô điện - 751020502. Thời gian đào tạo: 4. Tổ hợp xét tuyển: A00, A01, D01, A02, A03, A04, C01, D26, D27, D28, D29, D30, X05, X07, X08, X11, X12, X27, X28.', '4 years', 8, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (50, 'Công nghệ thực phẩm - Dinh dưỡng và chế biến thực phẩm - Đảm bảo chất lượng, an toàn và truy xuất nguồn gốc thực phẩm', '7540101', 'Ngành Công nghệ thực phẩm - Dinh dưỡng và chế biến thực phẩm - Đảm bảo chất lượng, an toàn và truy xuất nguồn gốc thực phẩm - 7540101. Thời gian đào tạo: 3.5 - 4. Tổ hợp xét tuyển: A00, B00, C02, D07.', '3 years', 8, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (51, 'Công nghệ kỹ thuật hóa học - Hóa học ứng dụng - Hóa dược mỹ phẩm', '7510401', 'Ngành Công nghệ kỹ thuật hóa học - Hóa học ứng dụng - Hóa dược mỹ phẩm - 7510401. Thời gian đào tạo: 3.5 - 4. Tổ hợp xét tuyển: A00, B00, C02, D07.', '3 years', 8, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (52, 'Logistics và quản lý chuỗi cung ứng', '7510605', 'Ngành Logistics và quản lý chuỗi cung ứng - 7510605. Thời gian đào tạo: 3.5. Tổ hợp xét tuyển: C01, C04, D01, X01.', '3 years', 8, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (53, 'Logistics và quản lý chuỗi cung ứng (Chuẩn quốc tế)', '7510605_QT', 'Ngành Logistics và quản lý chuỗi cung ứng (Chuẩn quốc tế) - 7510605_QT. Thời gian đào tạo: 3.5. Tổ hợp xét tuyển: A00, C01, C03, D01.', '3 years', 8, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (54, 'Công nghệ Logistics', '7510605_KTCN', 'Ngành Công nghệ Logistics - 7510605_KTCN. Thời gian đào tạo: 4. Tổ hợp xét tuyển: A00, A01, D01, A02, A03, A04, C01, D26, D27, D28, D29, D30, X05, X07, X08, X11, X12, X27, X28.', '4 years', 8, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (55, 'Kỹ thuật y sinh', '7520212', 'Ngành Kỹ thuật y sinh - 7520212. Thời gian đào tạo: 4 - 4.5. Tổ hợp xét tuyển: A00, A01, A02, B00.', '4 years', 8, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (56, 'Vật lý y khoa', '7520403', 'Ngành Vật lý y khoa - 7520403. Thời gian đào tạo: 3 - 4. Tổ hợp xét tuyển: A00, A01, A02, B00.', '3 years', 8, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (57, 'Kiến trúc', '7580101', 'Ngành Kiến trúc - 7580101. Thời gian đào tạo: 4.5. Tổ hợp xét tuyển: D01, V01, H01, C04.', '4 years', 8, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (58, 'Thiết kế nội thất', '7580108', 'Ngành Thiết kế nội thất - 7580108. Thời gian đào tạo: 4. Tổ hợp xét tuyển: D01, V01, H01, C04.', '4 years', 8, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (59, 'Kỹ thuật xây dựng', '7580201', 'Ngành Kỹ thuật xây dựng - 7580201. Thời gian đào tạo: 4 - 4.5. Tổ hợp xét tuyển: A00, A01, D01, X02.', '4 years', 8, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (60, 'Quản lý tài nguyên và môi trường', '7850101', 'Ngành Quản lý tài nguyên và môi trường - 7850101. Thời gian đào tạo: 3.5. Tổ hợp xét tuyển: A00, B00, D01, C02.', '3 years', 8, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (61, 'Hóa dược - Dược liệu và hợp chất thiên nhiên', '7720203', 'Ngành Hóa dược - Dược liệu và hợp chất thiên nhiên - 7720203. Thời gian đào tạo: 3.5. Tổ hợp xét tuyển: A00, A01, B00, D07.', '3 years', 8, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (62, 'Ngôn ngữ Anh - Phương pháp giảng dạy tiếng Anh - Biên phiên dịch - Tiếng Anh thương mại - Sư phạm mầm non', '7220201', 'Ngành Ngôn ngữ Anh - Phương pháp giảng dạy tiếng Anh - Biên phiên dịch - Tiếng Anh thương mại - Sư phạm mầm non - 7220201. Thời gian đào tạo: 3.5. Tổ hợp xét tuyển: C04, D01, C03, X03, X04.', '3 years', 6, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (63, 'Ngôn ngữ Trung Quốc', '7220204', 'Ngành Ngôn ngữ Trung Quốc - 7220204. Thời gian đào tạo: 3.5. Tổ hợp xét tuyển: C04, D01, C03, X03, X04.', '3 years', 6, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (64, 'Tâm lý học - Tham vấn và trị liệu tâm lý - Tham vấn và quản trị nhân sự', '7310401', 'Ngành Tâm lý học - Tham vấn và trị liệu tâm lý - Tham vấn và quản trị nhân sự - 7310401. Thời gian đào tạo: 3 - 3.5. Tổ hợp xét tuyển: B00, C00, D01, B03, C03, C04, C08, C12, C13, D13, D14, D15, X01, X70, X74, X78.', '3 years', 6, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (65, 'Đông phương học - Hàn Quốc học - Nhật Bản học', '7310608', 'Ngành Đông phương học - Hàn Quốc học - Nhật Bản học - 7310608. Thời gian đào tạo: 3.5. Tổ hợp xét tuyển: C04, D01, C03, X03, X04.', '3 years', 6, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (66, 'Truyền thông đa phương tiện - Kỹ thuật truyền thông đa phương tiện - Truyền thông doanh nghiệp - Sáng tạo nội dung truyền thông số', '7320104', 'Ngành Truyền thông đa phương tiện - Kỹ thuật truyền thông đa phương tiện - Truyền thông doanh nghiệp - Sáng tạo nội dung truyền thông số - 7320104. Thời gian đào tạo: 3.5. Tổ hợp xét tuyển: A01, C00, D01, D15.', '3 years', 6, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (67, 'Quan hệ công chúng', '7320108', 'Ngành Quan hệ công chúng - 7320108. Thời gian đào tạo: 3. Tổ hợp xét tuyển: A01, C00, D01, D14.', '3 years', 6, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (68, 'Du lịch - Quản lý du lịch - Hướng dẫn du lịch - Du lịch số', '7810101', 'Ngành Du lịch - Quản lý du lịch - Hướng dẫn du lịch - Du lịch số - 7810101. Thời gian đào tạo: 3. Tổ hợp xét tuyển: C00, D01, A07, C03, C04, D09, D10, D14, D15, X02, X26, X27, X28.', '3 years', 6, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (69, 'Quản trị khách sạn', '7810201', 'Ngành Quản trị khách sạn - 7810201. Thời gian đào tạo: 3. Tổ hợp xét tuyển: C00, D01, A07, C03, C04.', '3 years', 6, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (70, 'Quản trị khách sạn (Chuẩn quốc tế)', '7810201_QT', 'Ngành Quản trị khách sạn (Chuẩn quốc tế) - 7810201_QT. Thời gian đào tạo: 3.5. Tổ hợp xét tuyển: A00, C01, C03, D01.', '3 years', 6, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (71, 'Quản trị nhà hàng và dịch vụ ăn uống', '7810202', 'Ngành Quản trị nhà hàng và dịch vụ ăn uống - 7810202. Thời gian đào tạo: 3. Tổ hợp xét tuyển: C00, D01, A07, C03, C04.', '3 years', 6, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (72, 'Công nghệ giáo dục - Ứng dụng công nghệ vào giáo dục - Thiết kế và phát triển công nghệ giáo dục - Quản trị công nghệ giáo dục', '7140103', 'Ngành Công nghệ giáo dục - Ứng dụng công nghệ vào giáo dục - Thiết kế và phát triển công nghệ giáo dục - Quản trị công nghệ giáo dục - 7140103. Thời gian đào tạo: 3 - 3.5. Tổ hợp xét tuyển: A00, A01, D01, B03, C01, C02, X02, X06, X07, X08, X26, X27, X28.', '3 years', 1, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (73, 'Thanh nhạc', '7210205', 'Ngành Thanh nhạc - 7210205. Thời gian đào tạo: 3. Tổ hợp xét tuyển: N01.', '3 years', 1, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (74, 'Piano', '7210208', 'Ngành Piano - 7210208. Thời gian đào tạo: 3. Tổ hợp xét tuyển: N00.', '3 years', 1, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (75, 'Diễn viên kịch - điện ảnh truyền hình', '7210234', 'Ngành Diễn viên kịch - điện ảnh truyền hình - 7210234. Thời gian đào tạo: 3.5. Tổ hợp xét tuyển: N05.', '3 years', 1, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (76, 'Thiết kế đồ họa', '7210403', 'Ngành Thiết kế đồ họa - 7210403. Thời gian đào tạo: 4. Tổ hợp xét tuyển: D01, C04, V01, H01.', '4 years', 1, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (77, 'Thiết kế thời trang', '7210404', 'Ngành Thiết kế thời trang - 7210404. Thời gian đào tạo: 3.5. Tổ hợp xét tuyển: A00, A01, D01, D14.', '3 years', 1, NOW(), NOW());
INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES (78, 'Biên đạo múa', '7210243', 'Ngành Biên đạo múa - 7210243. Thời gian đào tạo: 3 - 3.5. Tổ hợp xét tuyển: N03.', '3 years', 1, NOW(), NOW());

-- ===== ADMISSION SCORES (Điểm chuẩn tham khảo 2024) =====
DELETE FROM admission_scores WHERE id > 0;

INSERT INTO admission_scores (id, major_name, score, year, method, notes, created_at, updated_at)
VALUES (1, 'Y khoa', 23.0, 2024, 'Thi THPT', 'Điểm chuẩn tham khảo năm 2024 theo phương thức Thi THPT', NOW(), NOW());
INSERT INTO admission_scores (id, major_name, score, year, method, notes, created_at, updated_at)
VALUES (2, 'Răng - Hàm - Mặt', 22.5, 2024, 'Thi THPT', 'Điểm chuẩn tham khảo năm 2024 theo phương thức Thi THPT', NOW(), NOW());
INSERT INTO admission_scores (id, major_name, score, year, method, notes, created_at, updated_at)
VALUES (3, 'Y học cổ truyền', 21.0, 2024, 'Thi THPT', 'Điểm chuẩn tham khảo năm 2024 theo phương thức Thi THPT', NOW(), NOW());
INSERT INTO admission_scores (id, major_name, score, year, method, notes, created_at, updated_at)
VALUES (4, 'Dược học', 21.0, 2024, 'Thi THPT', 'Điểm chuẩn tham khảo năm 2024 theo phương thức Thi THPT', NOW(), NOW());
INSERT INTO admission_scores (id, major_name, score, year, method, notes, created_at, updated_at)
VALUES (5, 'Y học dự phòng', 19.0, 2024, 'Thi THPT', 'Điểm chuẩn tham khảo năm 2024 theo phương thức Thi THPT', NOW(), NOW());
INSERT INTO admission_scores (id, major_name, score, year, method, notes, created_at, updated_at)
VALUES (6, 'Kỹ thuật xét nghiệm y học', 19.0, 2024, 'Thi THPT', 'Điểm chuẩn tham khảo năm 2024 theo phương thức Thi THPT', NOW(), NOW());
INSERT INTO admission_scores (id, major_name, score, year, method, notes, created_at, updated_at)
VALUES (7, 'Điều dưỡng', 19.0, 2024, 'Thi THPT', 'Điểm chuẩn tham khảo năm 2024 theo phương thức Thi THPT', NOW(), NOW());
INSERT INTO admission_scores (id, major_name, score, year, method, notes, created_at, updated_at)
VALUES (8, 'Kỹ thuật phục hồi chức năng', 19.0, 2024, 'Thi THPT', 'Điểm chuẩn tham khảo năm 2024 theo phương thức Thi THPT', NOW(), NOW());
INSERT INTO admission_scores (id, major_name, score, year, method, notes, created_at, updated_at)
VALUES (9, 'Y khoa', 8.0, 2024, 'Học bạ', 'Điểm chuẩn tham khảo năm 2024 theo phương thức Học bạ', NOW(), NOW());
INSERT INTO admission_scores (id, major_name, score, year, method, notes, created_at, updated_at)
VALUES (10, 'Răng - Hàm - Mặt', 8.0, 2024, 'Học bạ', 'Điểm chuẩn tham khảo năm 2024 theo phương thức Học bạ', NOW(), NOW());
INSERT INTO admission_scores (id, major_name, score, year, method, notes, created_at, updated_at)
VALUES (11, 'Y học cổ truyền', 8.0, 2024, 'Học bạ', 'Điểm chuẩn tham khảo năm 2024 theo phương thức Học bạ', NOW(), NOW());
INSERT INTO admission_scores (id, major_name, score, year, method, notes, created_at, updated_at)
VALUES (12, 'Dược học', 8.0, 2024, 'Học bạ', 'Điểm chuẩn tham khảo năm 2024 theo phương thức Học bạ', NOW(), NOW());
INSERT INTO admission_scores (id, major_name, score, year, method, notes, created_at, updated_at)
VALUES (13, 'Y học dự phòng', 6.5, 2024, 'Học bạ', 'Điểm chuẩn tham khảo năm 2024 theo phương thức Học bạ', NOW(), NOW());
INSERT INTO admission_scores (id, major_name, score, year, method, notes, created_at, updated_at)
VALUES (14, 'Kỹ thuật xét nghiệm y học', 6.5, 2024, 'Học bạ', 'Điểm chuẩn tham khảo năm 2024 theo phương thức Học bạ', NOW(), NOW());
INSERT INTO admission_scores (id, major_name, score, year, method, notes, created_at, updated_at)
VALUES (15, 'Điều dưỡng', 6.5, 2024, 'Học bạ', 'Điểm chuẩn tham khảo năm 2024 theo phương thức Học bạ', NOW(), NOW());
INSERT INTO admission_scores (id, major_name, score, year, method, notes, created_at, updated_at)
VALUES (16, 'Kỹ thuật phục hồi chức năng', 6.5, 2024, 'Học bạ', 'Điểm chuẩn tham khảo năm 2024 theo phương thức Học bạ', NOW(), NOW());
INSERT INTO admission_scores (id, major_name, score, year, method, notes, created_at, updated_at)
VALUES (17, 'Công nghệ thông tin', 18.5, 2024, 'Thi THPT', 'Điểm chuẩn tham khảo năm 2024 theo phương thức Thi THPT', NOW(), NOW());
INSERT INTO admission_scores (id, major_name, score, year, method, notes, created_at, updated_at)
VALUES (18, 'Quản trị kinh doanh', 17.0, 2024, 'Thi THPT', 'Điểm chuẩn tham khảo năm 2024 theo phương thức Thi THPT', NOW(), NOW());
INSERT INTO admission_scores (id, major_name, score, year, method, notes, created_at, updated_at)
VALUES (19, 'Kế toán', 17.5, 2024, 'Thi THPT', 'Điểm chuẩn tham khảo năm 2024 theo phương thức Thi THPT', NOW(), NOW());
INSERT INTO admission_scores (id, major_name, score, year, method, notes, created_at, updated_at)
VALUES (20, 'Tài chính - Ngân hàng', 17.2, 2024, 'Thi THPT', 'Điểm chuẩn tham khảo năm 2024 theo phương thức Thi THPT', NOW(), NOW());
INSERT INTO admission_scores (id, major_name, score, year, method, notes, created_at, updated_at)
VALUES (21, 'Marketing', 16.8, 2024, 'Thi THPT', 'Điểm chuẩn tham khảo năm 2024 theo phương thức Thi THPT', NOW(), NOW());
INSERT INTO admission_scores (id, major_name, score, year, method, notes, created_at, updated_at)
VALUES (22, 'Luật kinh tế', 18.0, 2024, 'Thi THPT', 'Điểm chuẩn tham khảo năm 2024 theo phương thức Thi THPT', NOW(), NOW());
INSERT INTO admission_scores (id, major_name, score, year, method, notes, created_at, updated_at)
VALUES (23, 'Kiến trúc', 17.5, 2024, 'Thi THPT + Năng khiếu', 'Điểm chuẩn tham khảo năm 2024 theo phương thức Thi THPT + Năng khiếu', NOW(), NOW());
INSERT INTO admission_scores (id, major_name, score, year, method, notes, created_at, updated_at)
VALUES (24, 'Thiết kế đồ họa', 16.5, 2024, 'Thi THPT + Năng khiếu', 'Điểm chuẩn tham khảo năm 2024 theo phương thức Thi THPT + Năng khiếu', NOW(), NOW());
INSERT INTO admission_scores (id, major_name, score, year, method, notes, created_at, updated_at)
VALUES (25, 'Ngôn ngữ Anh', 18.5, 2024, 'Thi THPT', 'Điểm chuẩn tham khảo năm 2024 theo phương thức Thi THPT', NOW(), NOW());
INSERT INTO admission_scores (id, major_name, score, year, method, notes, created_at, updated_at)
VALUES (26, 'Công nghệ thông tin', 18.0, 2024, 'Học bạ', 'Điểm chuẩn tham khảo năm 2024 theo phương thức Học bạ', NOW(), NOW());
INSERT INTO admission_scores (id, major_name, score, year, method, notes, created_at, updated_at)
VALUES (27, 'Quản trị kinh doanh', 18.0, 2024, 'Học bạ', 'Điểm chuẩn tham khảo năm 2024 theo phương thức Học bạ', NOW(), NOW());
INSERT INTO admission_scores (id, major_name, score, year, method, notes, created_at, updated_at)
VALUES (28, 'Kế toán', 18.5, 2024, 'Học bạ', 'Điểm chuẩn tham khảo năm 2024 theo phương thức Học bạ', NOW(), NOW());
INSERT INTO admission_scores (id, major_name, score, year, method, notes, created_at, updated_at)
VALUES (29, 'Tài chính - Ngân hàng', 18.2, 2024, 'Học bạ', 'Điểm chuẩn tham khảo năm 2024 theo phương thức Học bạ', NOW(), NOW());
INSERT INTO admission_scores (id, major_name, score, year, method, notes, created_at, updated_at)
VALUES (30, 'Marketing', 18.0, 2024, 'Học bạ', 'Điểm chuẩn tham khảo năm 2024 theo phương thức Học bạ', NOW(), NOW());

SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================
-- HOÀN TẤT IMPORT DỮ LIỆU
-- Tổng số records:
--   + Phương thức tuyển sinh: 4
--   + Lịch trình: 16
--   + Ngành học: 78
--   + Điểm chuẩn: 30
-- =====================================================