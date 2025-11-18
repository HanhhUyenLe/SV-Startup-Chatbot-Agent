-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Máy chủ: 127.0.0.1
-- Thời gian đã tạo: Th10 09, 2025 lúc 02:34 PM
-- Phiên bản máy phục vụ: 10.4.32-MariaDB
-- Phiên bản PHP: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Cơ sở dữ liệu: `ntt_student_support`
--

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `admission_methods`
--

CREATE TABLE `admission_methods` (
  `id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL COMMENT 'T??n ph????ng th???c (VD: X??t ??i???m thi THPT)',
  `icon` varchar(50) DEFAULT NULL COMMENT 'Material icon name',
  `description` text DEFAULT NULL COMMENT 'M?? t??? chi ti???t',
  `requirements` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL COMMENT 'M???ng y??u c???u: ["Y??u c???u 1", "Y??u c???u 2"]' CHECK (json_valid(`requirements`)),
  `subjects` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL COMMENT 'M???ng t??? h???p m??n: ["A00: To??n, L??, H??a", "D01: To??n, V??n, Anh"]' CHECK (json_valid(`subjects`)),
  `display_order` int(11) DEFAULT 0 COMMENT 'Th??? t??? hi???n th???',
  `status` enum('active','inactive') DEFAULT 'active',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Ph????ng th???c tuy???n sinh (x??t h???c b???, thi THPT, tuy???n th???ng...)';

--
-- Đang đổ dữ liệu cho bảng `admission_methods`
--

INSERT INTO `admission_methods` (`id`, `title`, `icon`, `description`, `requirements`, `subjects`, `display_order`, `status`, `created_at`, `updated_at`) VALUES
(1, 'xét tuyển kết quả thi tốt nghiệp THPT 2025 theo tổ hợp môn', 'school', 'Xét tuyển dựa trên điểm thi THPT Quốc gia, tổ hợp môn theo từng ngành học. Đây là phương thức tuyển sinh chính, chiếm 60% chỉ tiêu.', '{\"min_score\":15,\"required_docs\":[\"Bằng tốt nghiệp THPT hoặc giấy chứng nhận tốt nghiệp tạm thời\",\"Học bạ THPT (bản sao công chứng)\",\"Giấy khai sinh (bản sao)\",\"Chứng minh nhân dân/Căn cước công dân (bản sao)\",\"4 ảnh 3x4 (chụp trong 6 tháng gần nhất)\"]}', '{\"combinations\":[{\"code\":\"A00\",\"subjects\":[\"Toán\",\"Lý\",\"Hóa\"],\"majors\":[\"Công nghệ Thông tin\",\"Điện tử Viễn thông\",\"Cơ khí\"]},{\"code\":\"A01\",\"subjects\":[\"Toán\",\"Lý\",\"Anh\"],\"majors\":[\"Công nghệ Thông tin\",\"Quản trị Kinh doanh\"]},{\"code\":\"D01\",\"subjects\":[\"Toán\",\"Văn\",\"Anh\"],\"majors\":[\"Quản trị Kinh doanh\",\"Kế toán\",\"Tài chính\"]},{\"code\":\"C00\",\"subjects\":[\"Văn\",\"Sử\",\"Địa\"],\"majors\":[\"Du lịch\",\"Quản trị Khách sạn\"]}]}', 1, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(2, 'Xét tuyển học bạ THPT', 'assignment', 'Xét tuyển dựa trên điểm trung bình học bạ 3 năm THPT (hoặc 5 học kỳ), không cần thi thêm. Chiếm 30% chỉ tiêu.', '{\"min_gpa\":6.5,\"required_docs\":[\"Học bạ THPT (bản chính hoặc bản sao công chứng)\",\"Giấy chứng nhận tốt nghiệp THPT tạm thời (nếu có)\",\"Giấy khai sinh (bản sao)\",\"Chứng minh nhân dân/Căn cước công dân (bản sao)\",\"4 ảnh 3x4\"]}', '{\"note\":\"Xét điểm trung bình 3 môn theo tổ hợp ngành học\",\"min_each_subject\":5}', 2, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(3, 'Xét tuyển kết quả thi Đánh giá năng lực', 'psychology', 'Xét tuyển dựa trên kết quả thi Đánh giá năng lực do ĐHQG TP.HCM hoặc ĐHQG Hà Nội tổ chức. Chiếm 5% chỉ tiêu.', '{\"min_score\":600,\"accepted_tests\":[\"Kỳ thi Đánh giá năng lực ĐHQG TP.HCM\",\"Kỳ thi Đánh giá năng lực ĐHQG Hà Nội\"],\"required_docs\":[\"Giấy chứng nhận kết quả thi Đánh giá năng lực\",\"Bằng tốt nghiệp THPT\",\"Học bạ THPT\",\"Giấy khai sinh\",\"CMND/CCCD\",\"4 ảnh 3x4\"]}', '{\"note\":\"Không yêu cầu tổ hợp môn cụ thể\",\"validity\":\"Kết quả có hiệu lực trong năm tuyển sinh\"}', 3, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(4, 'Xét tuyển thẳng và ưu tiên', 'emoji_events', 'Xét tuyển thẳng học sinh giỏi, sinh viên có thành tích xuất sắc trong học tập và các kỳ thi quốc gia/quốc tế. Chiếm 5% chỉ tiêu.', '{\"priority_categories\":[\"Học sinh giỏi quốc gia các môn văn hóa\",\"Giải nhất, nhì, ba trong các kỳ thi học sinh giỏi cấp tỉnh\",\"Giải trong các cuộc thi Khoa học kỹ thuật cấp quốc gia\",\"Thủ khoa tốt nghiệp THPT các tỉnh/thành phố\",\"Con em gia đình chính sách, thương binh liệt sĩ\"],\"required_docs\":[\"Giấy chứng nhận giải thưởng (bản sao công chứng)\",\"Bằng tốt nghiệp THPT\",\"Học bạ THPT\",\"Giấy khai sinh\",\"CMND/CCCD\",\"Giấy chứng nhận ưu tiên (nếu có)\",\"4 ảnh 3x4\"]}', '{\"note\":\"Không yêu cầu điểm thi hoặc điểm học bạ tối thiểu\",\"validity\":\"Giải thưởng trong vòng 3 năm trở lại đây\"}', 4, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(5, 'Xét tuyển kết quả thi THPT Quốc gia', 'school', 'Xét tuyển dựa trên điểm thi THPT Quốc gia, tổ hợp môn theo từng ngành học. Đây là phương thức tuyển sinh chính, chiếm 60% chỉ tiêu.', '{\"min_score\":15,\"required_docs\":[\"Bằng tốt nghiệp THPT hoặc giấy chứng nhận tốt nghiệp tạm thời\",\"Học bạ THPT (bản sao công chứng)\",\"Giấy khai sinh (bản sao)\",\"Chứng minh nhân dân/Căn cước công dân (bản sao)\",\"4 ảnh 3x4 (chụp trong 6 tháng gần nhất)\"]}', '{\"combinations\":[{\"code\":\"A00\",\"subjects\":[\"Toán\",\"Lý\",\"Hóa\"],\"majors\":[\"Công nghệ Thông tin\",\"Điện tử Viễn thông\",\"Cơ khí\"]},{\"code\":\"A01\",\"subjects\":[\"Toán\",\"Lý\",\"Anh\"],\"majors\":[\"Công nghệ Thông tin\",\"Quản trị Kinh doanh\"]},{\"code\":\"D01\",\"subjects\":[\"Toán\",\"Văn\",\"Anh\"],\"majors\":[\"Quản trị Kinh doanh\",\"Kế toán\",\"Tài chính\"]},{\"code\":\"C00\",\"subjects\":[\"Văn\",\"Sử\",\"Địa\"],\"majors\":[\"Du lịch\",\"Quản trị Khách sạn\"]}]}', 1, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(6, 'Xét tuyển học bạ THPT', 'assignment', 'Xét tuyển dựa trên điểm trung bình học bạ 3 năm THPT (hoặc 5 học kỳ), không cần thi thêm. Chiếm 30% chỉ tiêu.', '{\"min_gpa\":6.5,\"required_docs\":[\"Học bạ THPT (bản chính hoặc bản sao công chứng)\",\"Giấy chứng nhận tốt nghiệp THPT tạm thời (nếu có)\",\"Giấy khai sinh (bản sao)\",\"Chứng minh nhân dân/Căn cước công dân (bản sao)\",\"4 ảnh 3x4\"]}', '{\"note\":\"Xét điểm trung bình 3 môn theo tổ hợp ngành học\",\"min_each_subject\":5}', 2, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(7, 'Xét tuyển kết quả thi Đánh giá năng lực', 'psychology', 'Xét tuyển dựa trên kết quả thi Đánh giá năng lực do ĐHQG TP.HCM hoặc ĐHQG Hà Nội tổ chức. Chiếm 5% chỉ tiêu.', '{\"min_score\":600,\"accepted_tests\":[\"Kỳ thi Đánh giá năng lực ĐHQG TP.HCM\",\"Kỳ thi Đánh giá năng lực ĐHQG Hà Nội\"],\"required_docs\":[\"Giấy chứng nhận kết quả thi Đánh giá năng lực\",\"Bằng tốt nghiệp THPT\",\"Học bạ THPT\",\"Giấy khai sinh\",\"CMND/CCCD\",\"4 ảnh 3x4\"]}', '{\"note\":\"Không yêu cầu tổ hợp môn cụ thể\",\"validity\":\"Kết quả có hiệu lực trong năm tuyển sinh\"}', 3, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(8, 'Xét tuyển thẳng và ưu tiên', 'emoji_events', 'Xét tuyển thẳng học sinh giỏi, sinh viên có thành tích xuất sắc trong học tập và các kỳ thi quốc gia/quốc tế. Chiếm 5% chỉ tiêu.', '{\"priority_categories\":[\"Học sinh giỏi quốc gia các môn văn hóa\",\"Giải nhất, nhì, ba trong các kỳ thi học sinh giỏi cấp tỉnh\",\"Giải trong các cuộc thi Khoa học kỹ thuật cấp quốc gia\",\"Thủ khoa tốt nghiệp THPT các tỉnh/thành phố\",\"Con em gia đình chính sách, thương binh liệt sĩ\"],\"required_docs\":[\"Giấy chứng nhận giải thưởng (bản sao công chứng)\",\"Bằng tốt nghiệp THPT\",\"Học bạ THPT\",\"Giấy khai sinh\",\"CMND/CCCD\",\"Giấy chứng nhận ưu tiên (nếu có)\",\"4 ảnh 3x4\"]}', '{\"note\":\"Không yêu cầu điểm thi hoặc điểm học bạ tối thiểu\",\"validity\":\"Giải thưởng trong vòng 3 năm trở lại đây\"}', 4, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `admission_scores`
--

CREATE TABLE `admission_scores` (
  `id` int(11) NOT NULL,
  `major_id` int(11) NOT NULL COMMENT 'ID ng??nh h???c',
  `year` int(11) NOT NULL COMMENT 'N??m tuy???n sinh',
  `min_score` decimal(4,2) NOT NULL COMMENT '??i???m chu???n (VD: 24.50)',
  `combination_code` varchar(10) NOT NULL COMMENT 'Kh???i thi (A00, A01, D01, D07)',
  `notes` text DEFAULT NULL COMMENT 'Ghi ch??',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='??i???m chu???n c??c n??m';

--
-- Đang đổ dữ liệu cho bảng `admission_scores`
--

INSERT INTO `admission_scores` (`id`, `major_id`, `year`, `min_score`, `combination_code`, `notes`, `created_at`, `updated_at`) VALUES
(1, 1, 2024, 22.50, 'A00', 'Tăng 0.5 điểm so với năm 2023', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(2, 1, 2024, 23.00, 'A01', 'Tổ hợp có điểm Anh cao', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(3, 1, 2023, 22.00, 'A00', 'Điểm chuẩn ổn định', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(4, 1, 2023, 22.50, 'A01', NULL, '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(5, 1, 2022, 21.00, 'A00', 'Năm đầu tuyển sinh ngành mới', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(6, 1, 2022, 21.50, 'A01', NULL, '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(7, 2, 2024, 20.50, 'D01', 'Ngành hot, điểm chuẩn tăng', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(8, 2, 2024, 21.00, 'A01', NULL, '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(9, 2, 2023, 19.50, 'D01', NULL, '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(10, 2, 2023, 20.00, 'A01', NULL, '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(11, 2, 2022, 18.50, 'D01', 'Điểm chuẩn thấp do mới mở ngành', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(12, 2, 2022, 19.00, 'A01', NULL, '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(13, 3, 2024, 21.00, 'D01', 'Điểm chuẩn cao do nhu cầu lớn', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(14, 3, 2023, 20.00, 'D01', NULL, '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(15, 3, 2022, 19.50, 'D01', NULL, '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(16, 4, 2024, 19.00, 'V00', 'Có thi thực hành vẽ', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(17, 4, 2023, 18.50, 'V00', NULL, '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(18, 4, 2022, 18.00, 'V00', 'Ngành mới, chỉ tiêu ít', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(19, 5, 2024, 20.00, 'A00', 'Hợp tác với Viettel', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(20, 5, 2023, 19.50, 'A00', NULL, '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(21, 5, 2022, 19.00, 'A00', NULL, '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(22, 6, 2024, 21.50, 'D01', 'Top 3 ngành điểm cao', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(23, 6, 2023, 20.50, 'D01', NULL, '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(24, 6, 2022, 20.00, 'D01', NULL, '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(25, 7, 2024, 17.50, 'C00', 'Ngành phục hồi sau Covid', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(26, 7, 2024, 18.00, 'D01', NULL, '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(27, 7, 2023, 16.50, 'C00', 'Điểm chuẩn thấp do ảnh hưởng Covid', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(28, 7, 2022, 16.00, 'C00', NULL, '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(29, 8, 2024, 22.00, 'C00', 'Ngành hot, điểm cao', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(30, 8, 2024, 22.50, 'D01', NULL, '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(31, 8, 2023, 21.00, 'C00', NULL, '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(32, 8, 2022, 20.50, 'C00', NULL, '2025-11-09 11:10:50', '2025-11-09 11:10:50');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `admission_timeline`
--

CREATE TABLE `admission_timeline` (
  `id` int(11) NOT NULL,
  `year` int(11) NOT NULL COMMENT 'N??m tuy???n sinh (2025, 2026)',
  `month` varchar(50) NOT NULL COMMENT 'Th??ng (VD: Th??ng 3, Th??ng 4-5)',
  `title` varchar(255) NOT NULL COMMENT 'Ti??u ????? s??? ki???n',
  `description` text DEFAULT NULL COMMENT 'M?? t??? chi ti???t',
  `status` enum('completed','active','upcoming') DEFAULT 'upcoming',
  `event_order` int(11) DEFAULT 0 COMMENT 'Th??? t??? s??? ki???n (1, 2, 3...)',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='L???ch tr??nh tuy???n sinh theo n??m';

--
-- Đang đổ dữ liệu cho bảng `admission_timeline`
--

INSERT INTO `admission_timeline` (`id`, `year`, `month`, `title`, `description`, `status`, `event_order`, `created_at`, `updated_at`) VALUES
(1, 2025, '3', 'Công bố phương thức tuyển sinh', 'Công bố các phương thức tuyển sinh, chỉ tiêu, ngành học và thông tin tuyển sinh năm 2025. Mở cổng thông tin tuyển sinh online.', 'completed', 1, '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(2, 2025, '5', 'Nhận hồ sơ xét tuyển học bạ (đợt 1)', 'Tiếp nhận hồ sơ xét tuyển học bạ THPT đợt 1. Ưu tiên xét tuyển sớm, công bố kết quả trong tháng 6. Hạn chót: 31/05/2025.', 'upcoming', 2, '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(3, 2025, '7', 'Nhận hồ sơ xét tuyển kết quả THPT Quốc gia', 'Tiếp nhận hồ sơ xét tuyển dựa trên kết quả thi THPT Quốc gia. Thí sinh đăng ký nguyện vọng online từ 15/07 - 31/07/2025.', 'upcoming', 3, '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(4, 2025, '8', 'Công bố danh sách trúng tuyển', 'Công bố danh sách trúng tuyển đợt chính. Thí sinh trúng tuyển xác nhận nhập học và nộp học phí online hoặc trực tiếp tại trường.', 'upcoming', 4, '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(5, 2025, '8', 'Nhận hồ sơ xét tuyển bổ sung', 'Xét tuyển bổ sung đối với các ngành chưa đủ chỉ tiêu. Thí sinh có thể nộp hồ sơ trực tiếp tại phòng Đào tạo từ 20/08 - 28/08/2025.', 'upcoming', 5, '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(6, 2025, '9', 'Nhập học và khai giảng năm học mới', 'Sinh viên mới nhập học, đăng ký môn học, làm thủ tục, tham gia Tuần sinh hoạt công dân và Lễ khai giảng năm học 2025-2026.', 'upcoming', 6, '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(7, 2025, '3', 'Công bố phương thức tuyển sinh', 'Công bố các phương thức tuyển sinh, chỉ tiêu, ngành học và thông tin tuyển sinh năm 2025. Mở cổng thông tin tuyển sinh online.', 'completed', 1, '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(8, 2025, '5', 'Nhận hồ sơ xét tuyển học bạ (đợt 1)', 'Tiếp nhận hồ sơ xét tuyển học bạ THPT đợt 1. Ưu tiên xét tuyển sớm, công bố kết quả trong tháng 6. Hạn chót: 31/05/2025.', 'upcoming', 2, '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(9, 2025, '7', 'Nhận hồ sơ xét tuyển kết quả THPT Quốc gia', 'Tiếp nhận hồ sơ xét tuyển dựa trên kết quả thi THPT Quốc gia. Thí sinh đăng ký nguyện vọng online từ 15/07 - 31/07/2025.', 'upcoming', 3, '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(10, 2025, '8', 'Công bố danh sách trúng tuyển', 'Công bố danh sách trúng tuyển đợt chính. Thí sinh trúng tuyển xác nhận nhập học và nộp học phí online hoặc trực tiếp tại trường.', 'upcoming', 4, '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(11, 2025, '8', 'Nhận hồ sơ xét tuyển bổ sung', 'Xét tuyển bổ sung đối với các ngành chưa đủ chỉ tiêu. Thí sinh có thể nộp hồ sơ trực tiếp tại phòng Đào tạo từ 20/08 - 28/08/2025.', 'upcoming', 5, '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(12, 2025, '9', 'Nhập học và khai giảng năm học mới', 'Sinh viên mới nhập học, đăng ký môn học, làm thủ tục, tham gia Tuần sinh hoạt công dân và Lễ khai giảng năm học 2025-2026.', 'upcoming', 6, '2025-11-09 11:15:17', '2025-11-09 11:15:17');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `attendance`
--

CREATE TABLE `attendance` (
  `id` int(11) NOT NULL,
  `schedule_id` int(11) NOT NULL COMMENT 'Reference to schedule (class session)',
  `student_id` int(11) NOT NULL COMMENT 'Reference to student',
  `date` date NOT NULL COMMENT 'Date of attendance (YYYY-MM-DD)',
  `status` enum('present','absent','late','excused') NOT NULL DEFAULT 'present' COMMENT 'Attendance status',
  `notes` text DEFAULT NULL COMMENT 'Additional notes (reason for absence, etc.)',
  `recorded_by` int(11) NOT NULL COMMENT 'Admin/instructor who recorded the attendance',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `contact_submissions`
--

CREATE TABLE `contact_submissions` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL COMMENT 'H??? t??n ng?????i li??n h???',
  `email` varchar(255) NOT NULL COMMENT 'Email',
  `phone` varchar(20) DEFAULT NULL COMMENT 'S??? ??i???n tho???i',
  `subject` varchar(255) NOT NULL COMMENT 'Ch??? ?????',
  `message` text NOT NULL COMMENT 'N???i dung',
  `status` enum('new','processing','resolved') DEFAULT 'new' COMMENT 'Tr???ng th??i x??? l??',
  `admin_notes` text DEFAULT NULL COMMENT 'Ghi ch?? c???a admin',
  `resolved_by` int(11) DEFAULT NULL COMMENT 'ID admin x??? l??',
  `resolved_at` datetime DEFAULT NULL COMMENT 'Th???i gian x??? l??',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Li??n h??? t??? ng?????i d??ng qua contact form';

--
-- Đang đổ dữ liệu cho bảng `contact_submissions`
--

INSERT INTO `contact_submissions` (`id`, `name`, `email`, `phone`, `subject`, `message`, `status`, `admin_notes`, `resolved_by`, `resolved_at`, `created_at`, `updated_at`) VALUES
(1, 'Nguyễn Văn Test', 'test@example.com', '0123456789', 'Test liên hệ', 'Đây là tin nhắn test từ script', 'new', NULL, NULL, NULL, '2025-11-09 11:50:49', '2025-11-09 11:50:49'),
(2, 'Nguyễn Văn Test', 'test@example.com', '0123456789', 'Test liên hệ', 'Đây là tin nhắn test từ script', 'new', NULL, NULL, NULL, '2025-11-09 11:58:18', '2025-11-09 11:58:18');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `courses`
--

CREATE TABLE `courses` (
  `id` int(11) NOT NULL,
  `code` varchar(50) NOT NULL,
  `name` varchar(200) NOT NULL,
  `description` text DEFAULT NULL,
  `credits` int(11) NOT NULL DEFAULT 3,
  `program_id` int(11) DEFAULT NULL,
  `semester` int(11) DEFAULT NULL,
  `is_required` tinyint(1) DEFAULT 1,
  `status` enum('active','inactive') DEFAULT 'active',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `facilities`
--

CREATE TABLE `facilities` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL COMMENT 'T??n c?? s??? (Th?? vi???n, Ph??ng Lab...)',
  `icon` varchar(50) DEFAULT NULL COMMENT 'Material icon name',
  `description` text DEFAULT NULL COMMENT 'M?? t??? chi ti???t',
  `photo_url` varchar(500) DEFAULT NULL COMMENT 'URL ???nh',
  `display_order` int(11) DEFAULT 0,
  `status` enum('active','inactive') DEFAULT 'active',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='C?? s??? v???t ch???t c???a tr?????ng';

--
-- Đang đổ dữ liệu cho bảng `facilities`
--

INSERT INTO `facilities` (`id`, `name`, `icon`, `description`, `photo_url`, `display_order`, `status`, `created_at`, `updated_at`) VALUES
(1, 'Thư viện hiện đại', 'library_books', 'Thư viện với hơn 100,000 đầu sách và tài liệu điện tử, phục vụ nhu cầu học tập và nghiên cứu của sinh viên. Trang bị hệ thống quản lý thư viện tự động, phòng đọc yên tĩnh, khu vực làm việc nhóm và truy cập miễn phí các cơ sở dữ liệu học thuật quốc tế.', '/images/facilities/library.jpg', 1, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(2, 'Phòng Lab Công nghệ Thông tin', 'computer', 'Hệ thống phòng lab với hơn 500 máy tính cấu hình cao, phục vụ thực hành lập trình, thiết kế đồ họa, và phát triển phần mềm. Trang bị phần mềm chuyên dụng, hệ thống mạng tốc độ cao và không gian làm việc thoải mái cho sinh viên.', '/images/facilities/computer-lab.jpg', 2, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(3, 'Phòng thí nghiệm Khoa học', 'science', 'Phòng thí nghiệm được trang bị đầy đủ thiết bị hiện đại cho các ngành Hóa học, Sinh học, Vật lý. Đáp ứng nhu cầu thực hành và nghiên cứu khoa học của sinh viên và giảng viên. Tuân thủ nghiêm ngặt các tiêu chuẩn an toàn phòng thí nghiệm.', '/images/facilities/science-lab.jpg', 3, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(4, 'Căng tin và Khu ẩm thực', 'restaurant', 'Căng tin rộng rãi phục vụ đa dạng món ăn với giá sinh viên. Khu vực ẩm thực sạch sẽ, thoáng mát với nhiều lựa chọn từ món Việt truyền thống đến đồ ăn nhanh. Đảm bảo vệ sinh an toàn thực phẩm và giá cả hợp lý.', '/images/facilities/canteen.jpg', 4, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(5, 'Sân thể thao đa năng', 'sports_soccer', 'Sân bóng đá, bóng rổ, bóng chuyền, cầu lông và khu tập gym hiện đại. Tổ chức các giải thể thao, hoạt động ngoại khóa và rèn luyện sức khỏe cho sinh viên. Không gian mở, thoáng đãng, phục vụ miễn phí cho sinh viên trong trường.', '/images/facilities/sports-field.jpg', 5, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(6, 'Ký túc xá sinh viên', 'apartment', 'Ký túc xá hiện đại với phòng ở 4-6 người, đầy đủ tiện nghi: giường, tủ, bàn học, điều hòa, wifi miễn phí. An ninh 24/7, khu vực giặt là, phòng sinh hoạt chung. Giá thuê hợp lý, ưu tiên sinh viên xa nhà và hoàn cảnh khó khăn.', '/images/facilities/dormitory.jpg', 6, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(7, 'Thư viện hiện đại', 'library_books', 'Thư viện với hơn 100,000 đầu sách và tài liệu điện tử, phục vụ nhu cầu học tập và nghiên cứu của sinh viên. Trang bị hệ thống quản lý thư viện tự động, phòng đọc yên tĩnh, khu vực làm việc nhóm và truy cập miễn phí các cơ sở dữ liệu học thuật quốc tế.', '/images/facilities/library.jpg', 1, 'active', '2025-11-09 11:15:16', '2025-11-09 11:15:16'),
(8, 'Phòng Lab Công nghệ Thông tin', 'computer', 'Hệ thống phòng lab với hơn 500 máy tính cấu hình cao, phục vụ thực hành lập trình, thiết kế đồ họa, và phát triển phần mềm. Trang bị phần mềm chuyên dụng, hệ thống mạng tốc độ cao và không gian làm việc thoải mái cho sinh viên.', '/images/facilities/computer-lab.jpg', 2, 'active', '2025-11-09 11:15:16', '2025-11-09 11:15:16'),
(9, 'Phòng thí nghiệm Khoa học', 'science', 'Phòng thí nghiệm được trang bị đầy đủ thiết bị hiện đại cho các ngành Hóa học, Sinh học, Vật lý. Đáp ứng nhu cầu thực hành và nghiên cứu khoa học của sinh viên và giảng viên. Tuân thủ nghiêm ngặt các tiêu chuẩn an toàn phòng thí nghiệm.', '/images/facilities/science-lab.jpg', 3, 'active', '2025-11-09 11:15:16', '2025-11-09 11:15:16'),
(10, 'Căng tin và Khu ẩm thực', 'restaurant', 'Căng tin rộng rãi phục vụ đa dạng món ăn với giá sinh viên. Khu vực ẩm thực sạch sẽ, thoáng mát với nhiều lựa chọn từ món Việt truyền thống đến đồ ăn nhanh. Đảm bảo vệ sinh an toàn thực phẩm và giá cả hợp lý.', '/images/facilities/canteen.jpg', 4, 'active', '2025-11-09 11:15:16', '2025-11-09 11:15:16'),
(11, 'Sân thể thao đa năng', 'sports_soccer', 'Sân bóng đá, bóng rổ, bóng chuyền, cầu lông và khu tập gym hiện đại. Tổ chức các giải thể thao, hoạt động ngoại khóa và rèn luyện sức khỏe cho sinh viên. Không gian mở, thoáng đãng, phục vụ miễn phí cho sinh viên trong trường.', '/images/facilities/sports-field.jpg', 5, 'active', '2025-11-09 11:15:16', '2025-11-09 11:15:16'),
(12, 'Ký túc xá sinh viên', 'apartment', 'Ký túc xá hiện đại với phòng ở 4-6 người, đầy đủ tiện nghi: giường, tủ, bàn học, điều hòa, wifi miễn phí. An ninh 24/7, khu vực giặt là, phòng sinh hoạt chung. Giá thuê hợp lý, ưu tiên sinh viên xa nhà và hoàn cảnh khó khăn.', '/images/facilities/dormitory.jpg', 6, 'active', '2025-11-09 11:15:16', '2025-11-09 11:15:16');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `faculties`
--

CREATE TABLE `faculties` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `code` varchar(20) NOT NULL,
  `description` text DEFAULT NULL,
  `status` enum('active','inactive') DEFAULT 'active',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `faculties`
--

INSERT INTO `faculties` (`id`, `name`, `code`, `description`, `status`, `created_at`, `updated_at`) VALUES
(1, 'Khoa C├┤ng nghß╗ç Th├┤ng tin', 'CNTT', 'Faculty of Information Technology', 'active', '2025-10-27 09:21:49', '2025-10-27 09:21:49'),
(2, 'Khoa Kinh tß║┐', 'KT', 'Faculty of Economics', 'active', '2025-10-27 09:21:49', '2025-10-27 09:21:49'),
(3, 'Khoa Kß╗╣ thuß║¡t', 'KTH', 'Faculty of Engineering', 'active', '2025-10-27 09:21:49', '2025-10-27 09:21:49'),
(4, 'Khoa Ngoß║íi ngß╗»', 'NN', 'Faculty of Foreign Languages', 'active', '2025-10-27 09:21:49', '2025-10-27 09:21:49');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `faqs`
--

CREATE TABLE `faqs` (
  `id` int(11) NOT NULL,
  `question` text NOT NULL,
  `answer` text NOT NULL,
  `category` varchar(50) DEFAULT 'general',
  `status` enum('active','inactive') DEFAULT 'active',
  `views` int(11) DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `instructors`
--

CREATE TABLE `instructors` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL COMMENT 'Link to user account',
  `instructor_code` varchar(20) NOT NULL COMMENT 'Unique instructor code (e.g., GV001, GV002)',
  `department` varchar(100) DEFAULT NULL COMMENT 'Department/Faculty (e.g., Công nghệ thông tin)',
  `specialization` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL COMMENT 'Array of specializations (e.g., ["Machine Learning", "Data Science"])' CHECK (json_valid(`specialization`)),
  `degree` enum('bachelor','master','phd','professor','associate_professor') NOT NULL DEFAULT 'bachelor' COMMENT 'Academic degree',
  `employment_type` enum('full-time','part-time','visiting','contract') NOT NULL DEFAULT 'full-time' COMMENT 'Employment type',
  `status` enum('active','inactive','on-leave','retired') NOT NULL DEFAULT 'active' COMMENT 'Instructor status',
  `office_location` varchar(100) DEFAULT NULL COMMENT 'Office location (e.g., Building A, Room 301)',
  `office_hours` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL COMMENT 'Office hours schedule (JSON format)' CHECK (json_valid(`office_hours`)),
  `phone` varchar(20) DEFAULT NULL COMMENT 'Contact phone number',
  `bio` text DEFAULT NULL COMMENT 'Brief biography',
  `research_interests` text DEFAULT NULL COMMENT 'Research interests and areas',
  `publications` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL COMMENT 'List of publications (optional)' CHECK (json_valid(`publications`)),
  `teaching_experience_years` int(11) DEFAULT 0 COMMENT 'Years of teaching experience',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `leaders`
--

CREATE TABLE `leaders` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL COMMENT 'H??? t??n',
  `position` varchar(255) NOT NULL COMMENT 'Ch???c v??? (Hi???u tr?????ng, Ph?? Hi???u tr?????ng)',
  `bio` text DEFAULT NULL COMMENT 'Ti???u s???, kinh nghi???m',
  `photo_url` varchar(500) DEFAULT NULL COMMENT 'URL ???nh',
  `display_order` int(11) DEFAULT 0 COMMENT 'Th??? t??? hi???n th???',
  `status` enum('active','inactive') DEFAULT 'active',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Ban l??nh ?????o nh?? tr?????ng';

--
-- Đang đổ dữ liệu cho bảng `leaders`
--

INSERT INTO `leaders` (`id`, `name`, `position`, `bio`, `photo_url`, `display_order`, `status`, `created_at`, `updated_at`) VALUES
(1, 'PGS.TS Nguyễn Văn Anh', 'Hiệu trưởng', 'PGS.TS Nguyễn Văn Anh tốt nghiệp Tiến sĩ chuyên ngành Quản trị Kinh doanh tại Đại học Kinh tế TP.HCM. Ông có hơn 25 năm kinh nghiệm trong lĩnh vực giáo dục đại học và đã giữ nhiều vị trí lãnh đạo quan trọng. Dưới sự lãnh đạo của PGS.TS Nguyễn Văn Anh, trường đã đạt được nhiều thành tựu trong công tác đào tạo và nghiên cứu khoa học.', '/images/leaders/hieu-truong.jpg', 1, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(2, 'TS. Trần Thị Bích Ngọc', 'Phó Hiệu trưởng phụ trách Đào tạo', 'TS. Trần Thị Bích Ngọc tốt nghiệp Tiến sĩ chuyên ngành Giáo dục học tại Đại học Sư phạm TP.HCM. Bà có kinh nghiệm sâu rộng về phát triển chương trình đào tạo, đảm bảo chất lượng và hợp tác quốc tế. Bà đã chủ trì nhiều dự án cải tiến chương trình học, ứng dụng công nghệ vào giảng dạy.', '/images/leaders/pho-hieu-truong-dao-tao.jpg', 2, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(3, 'PGS.TS Lê Văn Cường', 'Phó Hiệu trưởng phụ trách Nghiên cứu Khoa học', 'PGS.TS Lê Văn Cường tốt nghiệp Tiến sĩ chuyên ngành Công nghệ Thông tin tại Đại học Bách Khoa TP.HCM. Ông đã công bố hơn 50 bài báo quốc tế và chủ nhiệm nhiều đề tài nghiên cứu cấp nhà nước. Ông là chuyên gia hàng đầu về trí tuệ nhân tạo và học máy, góp phần thúc đẩy hoạt động nghiên cứu của trường.', '/images/leaders/pho-hieu-truong-nghien-cuu.jpg', 3, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(4, 'PGS.TS Nguyễn Văn Anh', 'Hiệu trưởng', 'PGS.TS Nguyễn Văn Anh tốt nghiệp Tiến sĩ chuyên ngành Quản trị Kinh doanh tại Đại học Kinh tế TP.HCM. Ông có hơn 25 năm kinh nghiệm trong lĩnh vực giáo dục đại học và đã giữ nhiều vị trí lãnh đạo quan trọng. Dưới sự lãnh đạo của PGS.TS Nguyễn Văn Anh, trường đã đạt được nhiều thành tựu trong công tác đào tạo và nghiên cứu khoa học.', '/images/leaders/hieu-truong.jpg', 1, 'active', '2025-11-09 11:15:16', '2025-11-09 11:15:16'),
(5, 'TS. Trần Thị Bích Ngọc', 'Phó Hiệu trưởng phụ trách Đào tạo', 'TS. Trần Thị Bích Ngọc tốt nghiệp Tiến sĩ chuyên ngành Giáo dục học tại Đại học Sư phạm TP.HCM. Bà có kinh nghiệm sâu rộng về phát triển chương trình đào tạo, đảm bảo chất lượng và hợp tác quốc tế. Bà đã chủ trì nhiều dự án cải tiến chương trình học, ứng dụng công nghệ vào giảng dạy.', '/images/leaders/pho-hieu-truong-dao-tao.jpg', 2, 'active', '2025-11-09 11:15:16', '2025-11-09 11:15:16'),
(6, 'PGS.TS Lê Văn Cường', 'Phó Hiệu trưởng phụ trách Nghiên cứu Khoa học', 'PGS.TS Lê Văn Cường tốt nghiệp Tiến sĩ chuyên ngành Công nghệ Thông tin tại Đại học Bách Khoa TP.HCM. Ông đã công bố hơn 50 bài báo quốc tế và chủ nhiệm nhiều đề tài nghiên cứu cấp nhà nước. Ông là chuyên gia hàng đầu về trí tuệ nhân tạo và học máy, góp phần thúc đẩy hoạt động nghiên cứu của trường.', '/images/leaders/pho-hieu-truong-nghien-cuu.jpg', 3, 'active', '2025-11-09 11:15:16', '2025-11-09 11:15:16');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `majors`
--

CREATE TABLE `majors` (
  `id` int(11) NOT NULL,
  `faculty_id` int(11) DEFAULT NULL,
  `name` varchar(100) NOT NULL,
  `code` varchar(20) NOT NULL COMMENT 'Major code identifier',
  `description` text DEFAULT NULL,
  `duration` int(11) DEFAULT 4 COMMENT 'Duration in years',
  `degree_type` enum('bachelor','master','doctor') DEFAULT 'bachelor',
  `status` enum('active','inactive') DEFAULT 'active',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `majors`
--

INSERT INTO `majors` (`id`, `faculty_id`, `name`, `code`, `description`, `duration`, `degree_type`, `status`, `created_at`, `updated_at`) VALUES
(1, 1, 'C├┤ng nghß╗ç Th├┤ng tin', 'CNTT', 'Bachelor of Information Technology', 4, 'bachelor', 'active', '2025-10-27 09:21:49', '2025-11-09 09:08:34'),
(2, 1, 'An to├án Th├┤ng tin', 'ATTT', 'Bachelor of Information Security', 4, 'bachelor', 'active', '2025-10-27 09:21:49', '2025-11-09 09:08:40'),
(3, 1, 'Khoa hß╗ìc Dß╗» liß╗çu', 'KHDT', 'Bachelor of Data Science', 4, 'bachelor', 'active', '2025-10-27 09:21:49', '2025-10-27 09:21:49'),
(4, 2, 'Quß║ún trß╗ï Kinh doanh', 'QTKD', 'Bachelor of Business Administration', 4, 'bachelor', 'active', '2025-10-27 09:21:49', '2025-10-27 09:21:49'),
(5, 2, 'Kß║┐ to├ín', 'KT', 'Bachelor of Accounting', 4, 'bachelor', 'active', '2025-10-27 09:21:49', '2025-10-27 09:21:49'),
(6, 2, 'T├ái ch├¡nh Ng├ón h├áng', 'TCNH', 'Bachelor of Finance and Banking', 4, 'bachelor', 'active', '2025-10-27 09:21:49', '2025-10-27 09:21:49'),
(7, 3, 'Kß╗╣ thuß║¡t Phß║ºn mß╗üm', 'KTPM', 'Bachelor of Software Engineering', 4, 'bachelor', 'active', '2025-10-27 09:21:49', '2025-10-27 09:21:49'),
(8, 3, 'Kß╗╣ thuß║¡t ─Éiß╗çn tß╗¡', 'KTDT', 'Bachelor of Electronics Engineering', 4, 'bachelor', 'active', '2025-10-27 09:21:49', '2025-10-27 09:21:49'),
(9, 4, 'Tiß║┐ng Anh', 'TA', 'Bachelor of English Language', 4, 'bachelor', 'active', '2025-10-27 09:21:49', '2025-11-09 09:12:54'),
(10, 4, 'Tiß║┐ng Nhß║¡t', 'TN', 'Bachelor of Japanese Language', 4, 'bachelor', 'active', '2025-10-27 09:21:49', '2025-11-09 09:12:50');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `news`
--

CREATE TABLE `news` (
  `id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL COMMENT 'URL-friendly slug',
  `summary` text DEFAULT NULL COMMENT 'Brief summary (max 500 chars)',
  `content` longtext NOT NULL COMMENT 'Full article content',
  `category` enum('announcement','event','academic','admission','other') DEFAULT 'announcement',
  `author_id` int(11) DEFAULT NULL COMMENT 'References users table (admin)',
  `image_url` varchar(500) DEFAULT NULL,
  `status` enum('draft','published','archived') DEFAULT 'draft',
  `published_at` datetime DEFAULT NULL,
  `views` int(11) DEFAULT 0 COMMENT 'View counter',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `partners`
--

CREATE TABLE `partners` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL COMMENT 'T??n ?????i t??c',
  `type` varchar(100) DEFAULT NULL COMMENT 'Lo???i (C??ng ngh???, T??i ch??nh, Vi???n th??ng...)',
  `logo_url` varchar(500) DEFAULT NULL COMMENT 'URL logo',
  `website` varchar(500) DEFAULT NULL COMMENT 'Website ?????i t??c',
  `description` text DEFAULT NULL COMMENT 'M?? t??? h???p t??c',
  `display_order` int(11) DEFAULT 0,
  `status` enum('active','inactive') DEFAULT 'active',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='?????i t??c doanh nghi???p';

--
-- Đang đổ dữ liệu cho bảng `partners`
--

INSERT INTO `partners` (`id`, `name`, `type`, `logo_url`, `website`, `description`, `display_order`, `status`, `created_at`, `updated_at`) VALUES
(1, 'FPT Software', 'technology', '/images/partners/fpt.png', 'https://www.fpt-software.com', 'Đối tác chiến lược trong đào tạo công nghệ thông tin, cung cấp cơ hội thực tập và việc làm cho sinh viên ngành CNTT. FPT hỗ trợ chương trình học bổng, workshop và đào tạo kỹ năng thực tế.', 1, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(2, 'Viettel Group', 'technology', '/images/partners/viettel.png', 'https://vietteltelecom.vn', 'Hợp tác trong nghiên cứu viễn thông, an ninh mạng và IoT. Viettel tài trợ phòng lab, thiết bị và tuyển dụng sinh viên xuất sắc vào làm việc sau tốt nghiệp.', 2, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(3, 'VNG Corporation', 'technology', '/images/partners/vng.png', 'https://www.vng.com.vn', 'Đối tác về game development, AI và digital entertainment. VNG cung cấp dự án thực tế cho sinh viên, tổ chức hackathon và tuyển dụng nhân tài trẻ.', 3, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(4, 'Samsung Vietnam', 'technology', '/images/partners/samsung.png', 'https://www.samsung.com/vn', 'Hợp tác đào tạo về điện tử, phần cứng và công nghệ di động. Samsung tài trợ học bổng, thiết bị nghiên cứu và tuyển dụng kỹ sư.', 4, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(5, 'Microsoft Vietnam', 'technology', '/images/partners/microsoft.png', 'https://www.microsoft.com/vi-vn', 'Đối tác cung cấp phần mềm, đào tạo chứng chỉ Microsoft và hỗ trợ nghiên cứu về cloud computing, AI. Sinh viên được truy cập miễn phí Azure, Office 365.', 5, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(6, 'Google Vietnam', 'technology', '/images/partners/google.png', 'https://about.google', 'Hợp tác về machine learning, data science và digital marketing. Google tổ chức workshop, cung cấp cloud credits và tuyển dụng thực tập sinh.', 6, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(7, 'Grab Vietnam', 'startup', '/images/partners/grab.png', 'https://www.grab.com/vn', 'Đối tác về logistics, fintech và digital transformation. Grab hỗ trợ startup, cung cấp case study thực tế và cơ hội việc làm cho sinh viên kinh tế.', 7, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(8, 'Shopee Vietnam', 'ecommerce', '/images/partners/shopee.png', 'https://shopee.vn', 'Hợp tác về e-commerce, marketing và supply chain. Shopee tổ chức cuộc thi ý tưởng kinh doanh, tuyển dụng và đào tạo kỹ năng bán hàng online.', 8, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(9, 'Vietcombank', 'finance', '/images/partners/vietcombank.png', 'https://www.vietcombank.com.vn', 'Đối tác về tài chính ngân hàng, fintech và quản trị rủi ro. Vietcombank tài trợ học bổng, tuyển dụng thực tập sinh và hỗ trợ nghiên cứu về blockchain.', 9, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(10, 'Vingroup', 'conglomerate', '/images/partners/vingroup.png', 'https://www.vingroup.net', 'Hợp tác đa lĩnh vực: công nghệ, bất động sản, du lịch, giáo dục. Vingroup tuyển dụng sinh viên xuất sắc vào các công ty thành viên như VinFast, VinSmart, VinHomes.', 10, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(11, 'Momo E-Wallet', 'fintech', '/images/partners/momo.png', 'https://www.momo.vn', 'Đối tác về ví điện tử, payment gateway và digital finance. Momo hỗ trợ nghiên cứu fintech, tổ chức hackathon và tuyển dụng developer.', 11, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(12, 'Tiki Corporation', 'ecommerce', '/images/partners/tiki.png', 'https://tiki.vn', 'Hợp tác về e-commerce, data analytics và customer experience. Tiki cung cấp dự án thực tế, đào tạo kỹ năng và tuyển dụng nhân sự trẻ.', 12, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(13, 'FPT Software', 'technology', '/images/partners/fpt.png', 'https://www.fpt-software.com', 'Đối tác chiến lược trong đào tạo công nghệ thông tin, cung cấp cơ hội thực tập và việc làm cho sinh viên ngành CNTT. FPT hỗ trợ chương trình học bổng, workshop và đào tạo kỹ năng thực tế.', 1, 'active', '2025-11-09 11:15:16', '2025-11-09 11:15:16'),
(14, 'Viettel Group', 'technology', '/images/partners/viettel.png', 'https://vietteltelecom.vn', 'Hợp tác trong nghiên cứu viễn thông, an ninh mạng và IoT. Viettel tài trợ phòng lab, thiết bị và tuyển dụng sinh viên xuất sắc vào làm việc sau tốt nghiệp.', 2, 'active', '2025-11-09 11:15:16', '2025-11-09 11:15:16'),
(15, 'VNG Corporation', 'technology', '/images/partners/vng.png', 'https://www.vng.com.vn', 'Đối tác về game development, AI và digital entertainment. VNG cung cấp dự án thực tế cho sinh viên, tổ chức hackathon và tuyển dụng nhân tài trẻ.', 3, 'active', '2025-11-09 11:15:16', '2025-11-09 11:15:16'),
(16, 'Samsung Vietnam', 'technology', '/images/partners/samsung.png', 'https://www.samsung.com/vn', 'Hợp tác đào tạo về điện tử, phần cứng và công nghệ di động. Samsung tài trợ học bổng, thiết bị nghiên cứu và tuyển dụng kỹ sư.', 4, 'active', '2025-11-09 11:15:16', '2025-11-09 11:15:16'),
(17, 'Microsoft Vietnam', 'technology', '/images/partners/microsoft.png', 'https://www.microsoft.com/vi-vn', 'Đối tác cung cấp phần mềm, đào tạo chứng chỉ Microsoft và hỗ trợ nghiên cứu về cloud computing, AI. Sinh viên được truy cập miễn phí Azure, Office 365.', 5, 'active', '2025-11-09 11:15:16', '2025-11-09 11:15:16'),
(18, 'Google Vietnam', 'technology', '/images/partners/google.png', 'https://about.google', 'Hợp tác về machine learning, data science và digital marketing. Google tổ chức workshop, cung cấp cloud credits và tuyển dụng thực tập sinh.', 6, 'active', '2025-11-09 11:15:16', '2025-11-09 11:15:16'),
(19, 'Grab Vietnam', 'startup', '/images/partners/grab.png', 'https://www.grab.com/vn', 'Đối tác về logistics, fintech và digital transformation. Grab hỗ trợ startup, cung cấp case study thực tế và cơ hội việc làm cho sinh viên kinh tế.', 7, 'active', '2025-11-09 11:15:16', '2025-11-09 11:15:16'),
(20, 'Shopee Vietnam', 'ecommerce', '/images/partners/shopee.png', 'https://shopee.vn', 'Hợp tác về e-commerce, marketing và supply chain. Shopee tổ chức cuộc thi ý tưởng kinh doanh, tuyển dụng và đào tạo kỹ năng bán hàng online.', 8, 'active', '2025-11-09 11:15:16', '2025-11-09 11:15:16'),
(21, 'Vietcombank', 'finance', '/images/partners/vietcombank.png', 'https://www.vietcombank.com.vn', 'Đối tác về tài chính ngân hàng, fintech và quản trị rủi ro. Vietcombank tài trợ học bổng, tuyển dụng thực tập sinh và hỗ trợ nghiên cứu về blockchain.', 9, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(22, 'Vingroup', 'conglomerate', '/images/partners/vingroup.png', 'https://www.vingroup.net', 'Hợp tác đa lĩnh vực: công nghệ, bất động sản, du lịch, giáo dục. Vingroup tuyển dụng sinh viên xuất sắc vào các công ty thành viên như VinFast, VinSmart, VinHomes.', 10, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(23, 'Momo E-Wallet', 'fintech', '/images/partners/momo.png', 'https://www.momo.vn', 'Đối tác về ví điện tử, payment gateway và digital finance. Momo hỗ trợ nghiên cứu fintech, tổ chức hackathon và tuyển dụng developer.', 11, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(24, 'Tiki Corporation', 'ecommerce', '/images/partners/tiki.png', 'https://tiki.vn', 'Hợp tác về e-commerce, data analytics và customer experience. Tiki cung cấp dự án thực tế, đào tạo kỹ năng và tuyển dụng nhân sự trẻ.', 12, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `platform_features`
--

CREATE TABLE `platform_features` (
  `id` int(11) NOT NULL,
  `icon` varchar(50) NOT NULL COMMENT 'Material icon name',
  `title` varchar(255) NOT NULL COMMENT 'Ti??u ????? t??nh n??ng',
  `description` text DEFAULT NULL COMMENT 'M?? t??? chi ti???t',
  `demo_link` varchar(500) DEFAULT NULL COMMENT 'Link demo (n???u c??)',
  `display_order` int(11) DEFAULT 0,
  `status` enum('active','inactive','coming_soon') DEFAULT 'active',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='C??c t??nh n??ng c???a n???n t???ng (Chatbot, T??m ph??ng tr???, Tra c???u ??i???m...)';

--
-- Đang đổ dữ liệu cho bảng `platform_features`
--

INSERT INTO `platform_features` (`id`, `icon`, `title`, `description`, `demo_link`, `display_order`, `status`, `created_at`, `updated_at`) VALUES
(1, 'chat', 'Chatbot AI Hỗ trợ 24/7', 'Trợ lý ảo thông minh, trả lời mọi thắc mắc về tuyển sinh, chương trình học, lịch học, điểm thi và các thủ tục hành chính. Chatbot được đào tạo với dữ liệu của trường, cung cấp câu trả lời chính xác và nhanh chóng.', '/chatbot', 1, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(2, 'home_work', 'Tìm Phòng Trọ Gần Trường', 'Tìm kiếm phòng trọ, nhà ở gần trường với thông tin chi tiết về giá cả, tiện nghi, khoảng cách. Tích hợp bản đồ, hình ảnh thực tế và đánh giá từ sinh viên khác. Cập nhật liên tục các phòng mới, giá cả hợp lý.', '/rental-search', 2, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(3, 'directions_bus', 'Tra Cứu Tuyến Xe Bus', 'Tìm tuyến xe bus nhanh nhất từ vị trí hiện tại đến trường. Hiển thị lộ trình chi tiết, số xe, thời gian di chuyển ước tính và giá vé. Tích hợp GPS và cập nhật real-time về tình trạng giao thông.', '/bus-routes', 3, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(4, 'assignment', 'Tra Cứu Điểm Thi Online', 'Xem điểm thi các môn học, điểm trung bình học kỳ và tích lũy. Theo dõi kết quả học tập theo từng học kỳ, biểu đồ phân tích điểm số. Nhận thông báo khi có điểm mới được cập nhật.', '/student-portal/scores', 4, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(5, 'calendar_today', 'Lịch Học Cá Nhân', 'Quản lý lịch học cá nhân, xem thời khóa biểu theo tuần/tháng. Nhận thông báo nhắc nhở về lịch học, lịch thi. Đồng bộ với Google Calendar, export sang file PDF hoặc iCal.', '/student-portal/schedule', 5, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(6, 'person', 'Quản Lý Hồ Sơ Sinh Viên', 'Cập nhật thông tin cá nhân, xem học bạ, chứng chỉ, quyết định khen thưởng. Upload và lưu trữ các tài liệu quan trọng. Quản lý ảnh thẻ, thông tin liên hệ và địa chỉ.', '/student-portal/profile', 6, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(7, 'library_books', 'Thư Viện Tài Nguyên Học Tập', 'Kho tài liệu học tập phong phú với hàng nghìn giáo trình, slide bài giảng, đề thi mẫu và video hướng dẫn. Tìm kiếm theo môn học, ngành, từ khóa. Download miễn phí cho sinh viên.', '/resources', 7, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(8, 'school', 'Đăng Ký Môn Học Online', 'Đăng ký môn học trực tuyến, xem danh sách môn học khả dụng, lịch học và giảng viên. Kiểm tra điều kiện tiên quyết tự động. Xử lý nhanh chóng và xác nhận ngay lập tức.', '/student-portal/course-registration', 8, 'coming_soon', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(9, 'payment', 'Thanh Toán Học Phí Online', 'Thanh toán học phí trực tuyến qua thẻ ATM, ví điện tử (Momo, VNPay, ZaloPay). Xem lịch sử thanh toán, hóa đơn điện tử. Nhận thông báo khi đến hạn đóng học phí.', NULL, 9, 'coming_soon', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(10, 'forum', 'Diễn Đàn Sinh Viên', 'Không gian giao lưu, trao đổi kinh nghiệm học tập giữa sinh viên. Hỏi đáp về bài tập, chia sẻ tài liệu, tìm bạn học nhóm. Kết nối với senior, alumni và tìm mentor.', NULL, 10, 'coming_soon', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(11, 'work', 'Tìm Việc Làm Part-time', 'Tìm kiếm công việc part-time, thực tập phù hợp với sinh viên. Đăng CV, ứng tuyển trực tuyến. Kết nối với các doanh nghiệp đối tác của trường.', NULL, 11, 'coming_soon', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(12, 'notification_important', 'Thông Báo Quan Trọng', 'Nhận thông báo tức thì về lịch thi, thay đổi lịch học, sự kiện của trường. Đẩy thông báo qua app, email và SMS. Tùy chỉnh loại thông báo muốn nhận.', '/student-portal/notifications', 12, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(13, 'chat', 'Chatbot AI Hỗ trợ 24/7', 'Trợ lý ảo thông minh, trả lời mọi thắc mắc về tuyển sinh, chương trình học, lịch học, điểm thi và các thủ tục hành chính. Chatbot được đào tạo với dữ liệu của trường, cung cấp câu trả lời chính xác và nhanh chóng.', '/chatbot', 1, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(14, 'home_work', 'Tìm Phòng Trọ Gần Trường', 'Tìm kiếm phòng trọ, nhà ở gần trường với thông tin chi tiết về giá cả, tiện nghi, khoảng cách. Tích hợp bản đồ, hình ảnh thực tế và đánh giá từ sinh viên khác. Cập nhật liên tục các phòng mới, giá cả hợp lý.', '/rental-search', 2, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(15, 'directions_bus', 'Tra Cứu Tuyến Xe Bus', 'Tìm tuyến xe bus nhanh nhất từ vị trí hiện tại đến trường. Hiển thị lộ trình chi tiết, số xe, thời gian di chuyển ước tính và giá vé. Tích hợp GPS và cập nhật real-time về tình trạng giao thông.', '/bus-routes', 3, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(16, 'assignment', 'Tra Cứu Điểm Thi Online', 'Xem điểm thi các môn học, điểm trung bình học kỳ và tích lũy. Theo dõi kết quả học tập theo từng học kỳ, biểu đồ phân tích điểm số. Nhận thông báo khi có điểm mới được cập nhật.', '/student-portal/scores', 4, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(17, 'calendar_today', 'Lịch Học Cá Nhân', 'Quản lý lịch học cá nhân, xem thời khóa biểu theo tuần/tháng. Nhận thông báo nhắc nhở về lịch học, lịch thi. Đồng bộ với Google Calendar, export sang file PDF hoặc iCal.', '/student-portal/schedule', 5, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(18, 'person', 'Quản Lý Hồ Sơ Sinh Viên', 'Cập nhật thông tin cá nhân, xem học bạ, chứng chỉ, quyết định khen thưởng. Upload và lưu trữ các tài liệu quan trọng. Quản lý ảnh thẻ, thông tin liên hệ và địa chỉ.', '/student-portal/profile', 6, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(19, 'library_books', 'Thư Viện Tài Nguyên Học Tập', 'Kho tài liệu học tập phong phú với hàng nghìn giáo trình, slide bài giảng, đề thi mẫu và video hướng dẫn. Tìm kiếm theo môn học, ngành, từ khóa. Download miễn phí cho sinh viên.', '/resources', 7, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(20, 'school', 'Đăng Ký Môn Học Online', 'Đăng ký môn học trực tuyến, xem danh sách môn học khả dụng, lịch học và giảng viên. Kiểm tra điều kiện tiên quyết tự động. Xử lý nhanh chóng và xác nhận ngay lập tức.', '/student-portal/course-registration', 8, 'coming_soon', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(21, 'payment', 'Thanh Toán Học Phí Online', 'Thanh toán học phí trực tuyến qua thẻ ATM, ví điện tử (Momo, VNPay, ZaloPay). Xem lịch sử thanh toán, hóa đơn điện tử. Nhận thông báo khi đến hạn đóng học phí.', NULL, 9, 'coming_soon', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(22, 'forum', 'Diễn Đàn Sinh Viên', 'Không gian giao lưu, trao đổi kinh nghiệm học tập giữa sinh viên. Hỏi đáp về bài tập, chia sẻ tài liệu, tìm bạn học nhóm. Kết nối với senior, alumni và tìm mentor.', NULL, 10, 'coming_soon', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(23, 'work', 'Tìm Việc Làm Part-time', 'Tìm kiếm công việc part-time, thực tập phù hợp với sinh viên. Đăng CV, ứng tuyển trực tuyến. Kết nối với các doanh nghiệp đối tác của trường.', NULL, 11, 'coming_soon', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(24, 'notification_important', 'Thông Báo Quan Trọng', 'Nhận thông báo tức thì về lịch thi, thay đổi lịch học, sự kiện của trường. Đẩy thông báo qua app, email và SMS. Tùy chỉnh loại thông báo muốn nhận.', '/student-portal/notifications', 12, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `programs`
--

CREATE TABLE `programs` (
  `id` int(11) NOT NULL,
  `code` varchar(50) NOT NULL,
  `name` varchar(200) NOT NULL,
  `description` text DEFAULT NULL,
  `faculty_id` int(11) NOT NULL,
  `level` enum('bachelor','master','phd') DEFAULT 'bachelor',
  `duration_years` int(11) NOT NULL DEFAULT 4,
  `total_credits` int(11) NOT NULL DEFAULT 120,
  `tuition_per_credit` decimal(10,2) DEFAULT NULL,
  `admission_quota` int(11) DEFAULT NULL,
  `status` enum('active','inactive') DEFAULT 'active',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `rentals`
--

CREATE TABLE `rentals` (
  `id` int(11) NOT NULL,
  `listing_id` varchar(50) DEFAULT NULL COMMENT 'Chotot listing ID',
  `title` varchar(255) NOT NULL,
  `price` decimal(10,2) NOT NULL COMMENT 'Monthly rent in VND',
  `area` decimal(10,2) DEFAULT NULL COMMENT 'Area in square meters',
  `address` text NOT NULL,
  `district` varchar(100) DEFAULT NULL,
  `city` varchar(100) DEFAULT 'Ho Chi Minh City',
  `description` text DEFAULT NULL,
  `image_url` varchar(500) DEFAULT NULL,
  `contact_phone` varchar(20) DEFAULT NULL,
  `contact_name` varchar(100) DEFAULT NULL,
  `latitude` decimal(10,8) DEFAULT NULL COMMENT 'Latitude coordinate',
  `longitude` decimal(11,8) DEFAULT NULL COMMENT 'Longitude coordinate',
  `google_maps_url` varchar(500) DEFAULT NULL COMMENT 'Google Maps link',
  `status` enum('available','rented','unavailable') DEFAULT 'available',
  `source` varchar(50) DEFAULT 'chotot.vn',
  `scraped_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `rentals`
--

INSERT INTO `rentals` (`id`, `listing_id`, `title`, `price`, `area`, `address`, `district`, `city`, `description`, `image_url`, `contact_phone`, `contact_name`, `latitude`, `longitude`, `google_maps_url`, `status`, `source`, `scraped_at`, `created_at`, `updated_at`) VALUES
(1, '161774383', 'Bán dãy phòng trọ 4 phòng đất thổ cư .vi bằng. vĩnh lộc b .bình chánh', 99999999.99, 115.00, 'Xã Vĩnh Lộc B, Huyện Bình Chánh, TP.HCM', 'Huyện Bình Chánh', 'Ho Chi Minh City', NULL, 'https://cdn.chotot.com/V-4iUkD0My0aHymVquLH58qvyeFqe0jMTHknib_RuWU/preset:view/plain/159c3fcd9ab1ca2d32b85c5ea68cdeba-2899877638877156000.jpg', NULL, NULL, NULL, NULL, NULL, 'available', 'chotot.vn', '2025-10-27 12:03:23', '2025-10-27 11:03:05', '2025-10-27 12:03:23'),
(2, '171699490', 'CẦN BÁN DÃY PHÒNG TRỌ 6 PHÒNG, 1/ ĐƯỜNG QL22 GIÁ 1TY050', 99999999.99, 116.00, 'Xã Tân Phú Trung, Huyện Củ Chi, TP.HCM', 'Huyện Củ Chi', 'Ho Chi Minh City', NULL, 'https://cdn.chotot.com/UxgDeQUz-Qi9Tp-uVRF29_KGlJSWLuW1_3cxUBwv07s/preset:view/plain/b74fd8fe6e0a23ddea953cfd69422ec8-2954969883677513818.jpg', NULL, NULL, NULL, NULL, NULL, 'available', 'chotot.vn', '2025-10-27 12:03:23', '2025-10-27 11:03:05', '2025-10-27 12:03:23'),
(3, '171750659', 'Sách : Phòng trọ 3 người - Nguyễn Nhật Ánh', 30000.00, 103.00, 'Phường 6, Quận 8, TP.HCM', 'Quận 8', 'Ho Chi Minh City', NULL, 'https://cdn.chotot.com/ri0F-hLySYbCpSPC7mmYMt_Ri4xTX2Y6zJA0ISbi5dc/preset:view/plain/1fc69d399b46ed454f1eb37233623b73-2955280102769775814.jpg', NULL, NULL, NULL, NULL, NULL, 'available', 'chotot.vn', '2025-10-27 12:03:23', '2025-10-27 11:03:05', '2025-10-27 12:03:23'),
(4, '171007310', 'Tuyển người trông coi phòng trọ', 0.00, 109.00, 'Phường 13, Bình Thạnh, TP.HCM', 'Bình Thạnh', 'Ho Chi Minh City', NULL, 'https://cdn.chotot.com/4trJxMeS51sVFwpeR6zwktvRL-wYflBe4ZxYxOkezw4/preset:view/plain/6c3bb6fadc0d04f35d058c032b190396-2954997445081389146.jpg', NULL, NULL, NULL, NULL, NULL, 'available', 'chotot.vn', '2025-10-27 12:03:23', '2025-10-27 11:03:05', '2025-10-27 12:03:23'),
(5, '171756030', 'BÁN LẺ ZÁ SỈ NỆM CAO SU NON CHO KHÁCH PHÒNG TRỌ Ạ', 450000.00, 119.00, 'Phường Tăng Nhơn Phú B (Quận 9 cũ), Thủ Đức, TP.HCM', 'Thủ Đức', 'Ho Chi Minh City', NULL, 'https://cdn.chotot.com/9Nc0GiA4JS-K5uZmuk7Grdm9oSWf6ebGcUpjnyB5ulg/preset:view/plain/c3ce256f53ba6c3ce16dcfedbb99d309-2955355264459560550.jpg', NULL, NULL, NULL, NULL, NULL, 'available', 'chotot.vn', '2025-10-27 12:03:23', '2025-10-27 11:03:05', '2025-10-27 12:03:23'),
(6, '171611035', 'TUYỂN SALE BĐS PHÒNG TRỌ, CĂN HỘ TPHCM', 0.00, 105.00, 'Phường 14, Quận 10, TP.HCM', 'Quận 10', 'Ho Chi Minh City', NULL, 'https://cdn.chotot.com/jvImasnnbKVZ4CvyCPWs2hIkxVpGWlro-WMjq7BiQVk/preset:view/plain/b21535e22e2359d2cd25b9492b1957f0-2954518681751163394.jpg', NULL, NULL, NULL, NULL, NULL, 'available', 'chotot.vn', '2025-10-27 12:03:23', '2025-10-27 11:03:05', '2025-10-27 12:03:23'),
(7, '171301997', 'TUYỂN NHÂN VIÊN KINH DOANH SALE PHÒNG TRỌ GÒ VẤP', 0.00, 110.00, 'Phường 10, Gò Vấp, TP.HCM', 'Gò Vấp', 'Ho Chi Minh City', NULL, 'https://cdn.chotot.com/D9prEGW7zvL2dV9649B5V0hKaV_QTw03FS6MR78amAE/preset:view/plain/9d67439fed1c65209506375fb2ad42b3-2952797367898059338.jpg', NULL, NULL, NULL, NULL, NULL, 'available', 'chotot.vn', '2025-10-27 12:03:23', '2025-10-27 11:03:05', '2025-10-27 12:03:23'),
(8, '171719119', 'bán nhà tặng phòng trọ, giá siêu hời cho nhà đầu tư', 99999999.99, 110.00, 'Phường 16, Gò Vấp, TP.HCM', 'Gò Vấp', 'Ho Chi Minh City', NULL, 'https://cdn.chotot.com/vSQ_nueEmOsdWGsrsTLuWFGjIq-UXlEXx55B_2XY4Fo/preset:view/plain/d06b80fee3a34f3aba6edb1d2a524f52-2955097937151660115.jpg', NULL, NULL, NULL, NULL, NULL, 'available', 'chotot.vn', '2025-10-27 12:03:23', '2025-10-27 11:03:05', '2025-10-27 12:03:23'),
(9, '170693565', 'Bán dãy phòng trọ đừong Tô Ký HM, 7,8mx27m xe hơi ngủ trong nhà', 99999999.99, 117.00, 'Xã Thới Tam Thôn, Huyện Hóc Môn, TP.HCM', 'Huyện Hóc Môn', 'Ho Chi Minh City', NULL, 'https://cdn.chotot.com/0xcsc89KgsK1pGGP3r132JNe3S3HVl_7uEKbhseASn4/preset:view/plain/08394b23b8222169cf2fdf7144435712-2949404781529248226.jpg', NULL, NULL, NULL, NULL, NULL, 'available', 'chotot.vn', '2025-10-27 12:03:23', '2025-10-27 11:03:05', '2025-10-27 12:03:23'),
(10, '171403616', 'Nhà Lầu 785 Triệu 3 phòng ngủ  + 4 phòng trọ cho thuê 15Triệu Sổ Riêng', 99999999.99, 115.00, 'Thị trấn Tân Túc, Huyện Bình Chánh, TP.HCM', 'Huyện Bình Chánh', 'Ho Chi Minh City', NULL, 'https://cdn.chotot.com/zSB_Jr7-dgPDlJDRlJKiBuNHfvAi7WaZtvsh-7UHezA/preset:view/plain/1cb2db679481492de37659a4d4043bef-2953365180951818531.jpg', NULL, NULL, NULL, NULL, NULL, 'available', 'chotot.vn', '2025-10-27 12:03:23', '2025-10-27 11:03:05', '2025-10-27 12:03:23'),
(11, '170868493', '🔥 NHÀ NÁT + 7 PHÒNG TRỌ – NGANG 5M NỞ HẬU – SINCO, AEON MALL', 99999999.99, 108.00, 'Phường Bình Trị Đông B, Bình Tân, TP.HCM', 'Bình Tân', 'Ho Chi Minh City', NULL, 'https://cdn.chotot.com/y9IEUyPVebA9cPjpC6w4Iq1LHspmFJ7eUgyw20oMACk/preset:view/plain/119ec293de8d48334825da883ea20969-2950341773336303763.jpg', NULL, NULL, NULL, NULL, NULL, 'available', 'chotot.vn', '2025-10-27 12:03:23', '2025-10-27 11:03:05', '2025-10-27 12:03:23'),
(12, '171737220', 'Giường gỗ tự nhiên, giường ngủ gỗ phòng trọ', 2950000.00, 109.00, 'Phường 6, Bình Thạnh, TP.HCM', 'Bình Thạnh', 'Ho Chi Minh City', NULL, 'https://cdn.chotot.com/9ysNS17fYvuKoJGv7aB0Xs-e7Xhb2cDD3-1ye799Roc/preset:view/plain/df40aa67cb38c6911af8919266c6ddc6-2955222690869194653.jpg', NULL, NULL, NULL, NULL, NULL, 'available', 'chotot.vn', '2025-10-27 12:03:23', '2025-10-27 11:03:05', '2025-10-27 12:03:23'),
(13, '171757568', 'Nhà 1 trệt 1 lầu, ngang 5.9m phía sau có 4 phòng trọ cho thuê. 5 Tỷ TL', 99999999.99, 119.00, 'Phường Phước Long A (Quận 9 cũ), Thủ Đức, TP.HCM', 'Thủ Đức', 'Ho Chi Minh City', NULL, 'https://cdn.chotot.com/cXdn_CkLcE73elctrkDYva1wW65TrJ_qciEloUwKtvE/preset:view/plain/e6a52c14ce1eb699ea456e7b0737a794-2955360091526419654.jpg', NULL, NULL, NULL, NULL, NULL, 'available', 'chotot.vn', '2025-10-27 12:03:23', '2025-10-27 11:03:05', '2025-10-27 12:03:23'),
(14, '171717262', 'nhà cấp 4 & giá tốt DT 6,5×13m 4 phòng trọ đang cho thuê 10tr tháng', 99999999.99, 102.00, 'Phường Tân Kiểng, Quận 7, TP.HCM', 'Quận 7', 'Ho Chi Minh City', NULL, 'https://cdn.chotot.com/oSVkJfTPGZjanpt4JN-aHlZT8oAsXOIxkyqKz1qyfxk/preset:view/plain/d77fc61afc851cced384d8ebb52dbcfc-2955090559330131899.jpg', NULL, NULL, NULL, NULL, NULL, 'available', 'chotot.vn', '2025-10-27 12:03:23', '2025-10-27 11:03:05', '2025-10-27 12:03:23'),
(15, '171750475', 'Bán 994m2 thổ cư có sẵn 53 phòng trọ giá 29 tỷ Tl, bình Tân, TP HCM', 99999999.99, 108.00, 'Phường Bình Hưng Hoà B, Bình Tân, TP.HCM', 'Bình Tân', 'Ho Chi Minh City', NULL, 'https://cdn.chotot.com/_oNel6pqM5uZ8Z8v9GvmjDVct1_RGDQEkP5JmI0DLzo/preset:view/plain/8fe93b46b9fba5122dc53d366c47d403-2955278070768380712.jpg', NULL, NULL, NULL, NULL, NULL, 'available', 'chotot.vn', '2025-10-27 12:03:23', '2025-10-27 11:03:05', '2025-10-27 12:03:23'),
(16, '171723878', '🔥 10 Phòng Trọ Đang Kinh Doanh Cần Bán -  Sổ Sẵn - Giá Tốt', 99999999.99, 115.00, 'Xã Hưng Long, Huyện Bình Chánh, TP.HCM', 'Huyện Bình Chánh', 'Ho Chi Minh City', NULL, 'https://cdn.chotot.com/5i1jpkAVkNbTHjlKQvri89HwpsFOrhi0Y3YxaN9grc0/preset:view/plain/e5a5c240c61877fccba7a8eb17889333-2955113048154963537.jpg', NULL, NULL, NULL, NULL, NULL, 'available', 'chotot.vn', '2025-10-27 12:03:23', '2025-10-27 11:03:05', '2025-10-27 12:03:23'),
(17, '171288681', 'Bán 4 phòng trọ HXH 4m HT13 Q12', 99999999.99, 107.00, 'Phường Hiệp Thành, Quận 12, TP.HCM', 'Quận 12', 'Ho Chi Minh City', NULL, 'https://cdn.chotot.com/_i9zvow062X6HP0LkppGCN6Uy5HPG8fxb3Y2l55-Cy8/preset:view/plain/b37d39f7fd1d59eefbf962994bb22a0a-2952746191276405027.jpg', NULL, NULL, NULL, NULL, NULL, 'available', 'chotot.vn', '2025-10-27 12:03:23', '2025-10-27 11:03:05', '2025-10-27 12:03:23'),
(18, '171750886', 'NHÀ 100M2 HẺM XE HƠI CẤP 4 +5 PHÒNG TRỌ PHÍA SAU Đ NGUYỄN TRI PHƯONG', 99999999.99, 119.00, 'Phường Linh Xuân (Quận Thủ Đức cũ), Thủ Đức, TP.HCM', 'Thủ Đức', 'Ho Chi Minh City', NULL, 'https://cdn.chotot.com/rfO8NPem4aO8LTYjJlPZ6Wo3wtFNYNt0TkToaQ-GylA/preset:view/plain/657ff1f5fe341755b4badb11840c0ec1-2955281684777117016.jpg', NULL, NULL, NULL, NULL, NULL, 'available', 'chotot.vn', '2025-10-27 12:03:23', '2025-10-27 11:03:05', '2025-10-27 12:03:23'),
(19, '171738318', 'CHDV,HẺM THÔNG 4M,7 PHÒNG TRỌ CHO THUÊ.6T7.THU NHẬP 30TR/THÁNG.P14.Gv', 99999999.99, 110.00, 'Phường 14, Gò Vấp, TP.HCM', 'Gò Vấp', 'Ho Chi Minh City', NULL, 'https://cdn.chotot.com/vKwqLJxMy-9-jCkGiZLiXzMrB15hFAIVYEBsXygwL50/preset:view/plain/6ef47624b80cab48f1afaf825f6fc734-2955225840616554791.jpg', NULL, NULL, NULL, NULL, NULL, 'available', 'chotot.vn', '2025-10-27 12:03:23', '2025-10-27 11:03:05', '2025-10-27 12:03:23'),
(20, '164892559', 'Bán Đất Tặng 3 Phòng Trọ Hẻm Ô Tô', 99999999.99, 119.00, 'Phường Hiệp Bình Chánh (Quận Thủ Đức cũ), Thủ Đức, TP.HCM', 'Thủ Đức', 'Ho Chi Minh City', NULL, 'https://cdn.chotot.com/C67mHMz9fMh55C3bVPnbszfHaNSLWt7RluFmW7TPolg/preset:view/plain/a789be99b758bf59d5432d495afcec88-2954919121421740147.jpg', NULL, NULL, NULL, NULL, NULL, 'available', 'chotot.vn', '2025-10-27 11:25:02', '2025-10-27 11:03:05', '2025-10-27 11:25:02'),
(513, '171608851', 'Nhà hẻm 7m thông Võ Thị Thừa, An Phú Đông – 176m², có sẵn 6 phòng trọ', 99999999.99, 107.00, 'Phường An Phú Đông, Quận 12, TP.HCM', 'Quận 12', 'Ho Chi Minh City', NULL, 'https://cdn.chotot.com/k9juUHeDM_yP25HOV3nNVqff0-19mxl7805rHhZb6mY/preset:view/plain/b9700f11d989248544208e2b70cad232-2954503297690066558.jpg', NULL, NULL, NULL, NULL, NULL, 'available', 'chotot.vn', '2025-10-27 12:03:23', '2025-10-27 12:03:23', '2025-10-27 12:03:23');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `resources`
--

CREATE TABLE `resources` (
  `id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL COMMENT 'Ti??u ????? t??i li???u',
  `description` text DEFAULT NULL COMMENT 'M?? t???',
  `type` enum('document','video','link','tool') NOT NULL COMMENT 'Lo???i t??i nguy??n',
  `category` varchar(100) DEFAULT NULL COMMENT 'Danh m???c (H???c t???p, Nghi??n c???u, C??ng c???...)',
  `url` varchar(500) NOT NULL COMMENT 'Link t??i nguy??n',
  `thumbnail_url` varchar(500) DEFAULT NULL COMMENT 'URL ???nh thumbnail',
  `file_size` varchar(50) DEFAULT NULL COMMENT 'Dung l?????ng file (VD: 2.5 MB)',
  `downloads` int(11) DEFAULT 0 COMMENT 'S??? l?????t t???i',
  `major_id` int(11) DEFAULT NULL COMMENT 'ID ng??nh h???c (n???u c??)',
  `status` enum('active','inactive') DEFAULT 'active',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='T??i nguy??n h???c t???p';

--
-- Đang đổ dữ liệu cho bảng `resources`
--

INSERT INTO `resources` (`id`, `title`, `description`, `type`, `category`, `url`, `thumbnail_url`, `file_size`, `downloads`, `major_id`, `status`, `created_at`, `updated_at`) VALUES
(1, 'Giáo trình Lập trình C++ cơ bản', 'Tài liệu học tập môn Lập trình hướng đối tượng với C++, bao gồm lý thuyết và bài tập thực hành.', 'document', 'programming', '/documents/cpp-basic.pdf', '/images/resources/cpp-book.jpg', '5.2 MB', 1252, 1, 'active', '2025-11-09 11:10:50', '2025-11-09 11:58:18'),
(2, 'Slide bài giảng Cấu trúc dữ liệu và Giải thuật', 'Bộ slide đầy đủ cho môn Cấu trúc dữ liệu và Giải thuật, bao gồm các thuật toán sắp xếp, tìm kiếm, đồ thị.', 'document', 'algorithms', '/documents/data-structures.pdf', '/images/resources/ds-slide.jpg', '8.7 MB', 980, 1, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(3, 'Tài liệu Quản trị Học - Philip Kotler', 'Giáo trình Marketing Management của Philip Kotler, phiên bản tiếng Việt, dành cho sinh viên ngành Quản trị.', 'document', 'marketing', '/documents/marketing-kotler.pdf', '/images/resources/kotler.jpg', '12.4 MB', 1540, 2, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(4, 'Bài giảng Kế toán Tài chính', 'Tài liệu chi tiết về Kế toán Tài chính, bao gồm nguyên tắc kế toán, báo cáo tài chính và phân tích.', 'document', 'accounting', '/documents/accounting-financial.pdf', '/images/resources/accounting.jpg', '6.8 MB', 870, 3, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(5, 'Đề cương ôn tập Luật Dân sự', 'Đề cương tổng hợp kiến thức Luật Dân sự, bao gồm các tình huống thực tế và đáp án chi tiết.', 'document', 'law', '/documents/civil-law-review.pdf', '/images/resources/law.jpg', '4.2 MB', 650, 8, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(6, 'Video hướng dẫn lập trình Java Swing', 'Series video hướng dẫn xây dựng giao diện desktop với Java Swing, từ cơ bản đến nâng cao.', 'video', 'programming', 'https://www.youtube.com/playlist?list=PLxxxxxx', '/images/resources/java-swing.jpg', NULL, 2340, 1, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(7, 'Khóa học thiết kế đồ họa với Adobe Photoshop', 'Video series hướng dẫn sử dụng Photoshop cho người mới bắt đầu, các kỹ thuật chỉnh sửa ảnh chuyên nghiệp.', 'video', 'design', 'https://www.youtube.com/playlist?list=PLyyyyyy', '/images/resources/photoshop.jpg', NULL, 1890, 4, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(8, 'Video phân tích báo cáo tài chính doanh nghiệp', 'Hướng dẫn phân tích các chỉ số tài chính, đọc báo cáo tài chính và đánh giá hiệu quả hoạt động doanh nghiệp.', 'video', 'finance', 'https://www.youtube.com/watch?v=zzzzzzz', '/images/resources/financial-analysis.jpg', NULL, 1120, 6, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(9, 'W3Schools - Học HTML, CSS, JavaScript', 'Nền tảng học lập trình web miễn phí, bao gồm hướng dẫn chi tiết và bài tập thực hành.', 'link', 'web-development', 'https://www.w3schools.com', '/images/resources/w3schools.jpg', NULL, 3200, 1, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(10, 'GitHub Student Developer Pack', 'Gói công cụ phát triển miễn phí cho sinh viên, bao gồm GitHub Pro, Heroku, DigitalOcean và nhiều hơn nữa.', 'link', 'tools', 'https://education.github.com/pack', '/images/resources/github-student.jpg', NULL, 2890, 1, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(11, 'Coursera - Khóa học trực tuyến miễn phí', 'Nền tảng học trực tuyến với hàng nghìn khóa học từ các trường đại học hàng đầu thế giới.', 'link', 'online-courses', 'https://www.coursera.org', '/images/resources/coursera.jpg', NULL, 2150, NULL, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(12, 'Thư viện số EBSCO', 'Truy cập miễn phí cơ sở dữ liệu học thuật EBSCO với hàng triệu bài báo khoa học và sách điện tử.', 'link', 'research', 'https://search.ebscohost.com', '/images/resources/ebsco.jpg', NULL, 1650, NULL, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(13, 'Visual Studio Code - IDE miễn phí', 'Môi trường phát triển mã nguồn mở mạnh mẽ, hỗ trợ nhiều ngôn ngữ lập trình và extensions.', 'tool', 'development', 'https://code.visualstudio.com/download', '/images/resources/vscode.jpg', '95 MB', 4200, 1, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(14, 'Microsoft Office 365 cho sinh viên', 'Bộ công cụ văn phòng miễn phí cho sinh viên, bao gồm Word, Excel, PowerPoint, Teams.', 'tool', 'productivity', 'https://www.microsoft.com/en-us/education/products/office', '/images/resources/office365.jpg', '2.5 GB', 5800, NULL, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(15, 'Grammarly - Kiểm tra ngữ pháp tiếng Anh', 'Công cụ kiểm tra và sửa lỗi ngữ pháp, chính tả tiếng Anh tự động, hỗ trợ viết báo cáo chuyên nghiệp.', 'tool', 'writing', 'https://www.grammarly.com', '/images/resources/grammarly.jpg', NULL, 3100, NULL, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(16, 'Notion - Quản lý ghi chú và dự án', 'Ứng dụng quản lý ghi chú, lịch học, dự án nhóm và tổ chức công việc hiệu quả cho sinh viên.', 'tool', 'productivity', 'https://www.notion.so/students', '/images/resources/notion.jpg', NULL, 2780, NULL, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(17, 'Canva - Thiết kế đồ họa online', 'Công cụ thiết kế đồ họa trực tuyến với hàng nghìn template, miễn phí cho sinh viên.', 'tool', 'design', 'https://www.canva.com/education', '/images/resources/canva.jpg', NULL, 3450, 4, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(18, 'Trello - Quản lý công việc theo Kanban', 'Ứng dụng quản lý task, dự án nhóm theo phương pháp Kanban, dễ sử dụng và trực quan.', 'tool', 'productivity', 'https://trello.com', '/images/resources/trello.jpg', NULL, 2540, NULL, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(19, 'Figma - Thiết kế giao diện UI/UX', 'Công cụ thiết kế giao diện chuyên nghiệp, làm việc nhóm real-time, miễn phí cho sinh viên.', 'tool', 'design', 'https://www.figma.com/education', '/images/resources/figma.jpg', NULL, 1980, 4, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(20, 'Postman - Test API', 'Công cụ test và phát triển API, hỗ trợ các phương thức HTTP, authentication và automation.', 'tool', 'development', 'https://www.postman.com/downloads', '/images/resources/postman.jpg', '150 MB', 1670, 1, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(21, 'Excel Templates - Mẫu báo cáo tài chính', 'Bộ template Excel cho báo cáo tài chính, kế toán, phân tích kinh doanh và quản lý ngân sách.', 'document', 'templates', '/documents/excel-templates.zip', '/images/resources/excel-templates.jpg', '8.5 MB', 2340, 3, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(22, 'Đề thi mẫu các môn chuyên ngành', 'Bộ sưu tập đề thi mẫu và đáp án chi tiết các môn chuyên ngành, giúp sinh viên ôn tập hiệu quả.', 'document', 'exam-prep', '/documents/sample-exams.pdf', '/images/resources/exam-prep.jpg', '15.2 MB', 3890, NULL, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(23, 'Hướng dẫn viết Luận văn Tốt nghiệp', 'Tài liệu hướng dẫn chi tiết cách viết luận văn tốt nghiệp, bao gồm format, trích dẫn và cấu trúc.', 'document', 'thesis', '/documents/thesis-guide.pdf', '/images/resources/thesis.jpg', '3.8 MB', 2670, NULL, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(24, 'Giáo trình Lập trình C++ cơ bản', 'Tài liệu học tập môn Lập trình hướng đối tượng với C++, bao gồm lý thuyết và bài tập thực hành.', 'document', 'programming', '/documents/cpp-basic.pdf', '/images/resources/cpp-book.jpg', '5.2 MB', 1250, 1, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(25, 'Slide bài giảng Cấu trúc dữ liệu và Giải thuật', 'Bộ slide đầy đủ cho môn Cấu trúc dữ liệu và Giải thuật, bao gồm các thuật toán sắp xếp, tìm kiếm, đồ thị.', 'document', 'algorithms', '/documents/data-structures.pdf', '/images/resources/ds-slide.jpg', '8.7 MB', 980, 1, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(26, 'Tài liệu Quản trị Học - Philip Kotler', 'Giáo trình Marketing Management của Philip Kotler, phiên bản tiếng Việt, dành cho sinh viên ngành Quản trị.', 'document', 'marketing', '/documents/marketing-kotler.pdf', '/images/resources/kotler.jpg', '12.4 MB', 1540, 2, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(27, 'Bài giảng Kế toán Tài chính', 'Tài liệu chi tiết về Kế toán Tài chính, bao gồm nguyên tắc kế toán, báo cáo tài chính và phân tích.', 'document', 'accounting', '/documents/accounting-financial.pdf', '/images/resources/accounting.jpg', '6.8 MB', 870, 3, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(28, 'Đề cương ôn tập Luật Dân sự', 'Đề cương tổng hợp kiến thức Luật Dân sự, bao gồm các tình huống thực tế và đáp án chi tiết.', 'document', 'law', '/documents/civil-law-review.pdf', '/images/resources/law.jpg', '4.2 MB', 650, 8, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(29, 'Video hướng dẫn lập trình Java Swing', 'Series video hướng dẫn xây dựng giao diện desktop với Java Swing, từ cơ bản đến nâng cao.', 'video', 'programming', 'https://www.youtube.com/playlist?list=PLxxxxxx', '/images/resources/java-swing.jpg', NULL, 2340, 1, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(30, 'Khóa học thiết kế đồ họa với Adobe Photoshop', 'Video series hướng dẫn sử dụng Photoshop cho người mới bắt đầu, các kỹ thuật chỉnh sửa ảnh chuyên nghiệp.', 'video', 'design', 'https://www.youtube.com/playlist?list=PLyyyyyy', '/images/resources/photoshop.jpg', NULL, 1890, 4, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(31, 'Video phân tích báo cáo tài chính doanh nghiệp', 'Hướng dẫn phân tích các chỉ số tài chính, đọc báo cáo tài chính và đánh giá hiệu quả hoạt động doanh nghiệp.', 'video', 'finance', 'https://www.youtube.com/watch?v=zzzzzzz', '/images/resources/financial-analysis.jpg', NULL, 1120, 6, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(32, 'W3Schools - Học HTML, CSS, JavaScript', 'Nền tảng học lập trình web miễn phí, bao gồm hướng dẫn chi tiết và bài tập thực hành.', 'link', 'web-development', 'https://www.w3schools.com', '/images/resources/w3schools.jpg', NULL, 3200, 1, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(33, 'GitHub Student Developer Pack', 'Gói công cụ phát triển miễn phí cho sinh viên, bao gồm GitHub Pro, Heroku, DigitalOcean và nhiều hơn nữa.', 'link', 'tools', 'https://education.github.com/pack', '/images/resources/github-student.jpg', NULL, 2890, 1, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(34, 'Coursera - Khóa học trực tuyến miễn phí', 'Nền tảng học trực tuyến với hàng nghìn khóa học từ các trường đại học hàng đầu thế giới.', 'link', 'online-courses', 'https://www.coursera.org', '/images/resources/coursera.jpg', NULL, 2150, NULL, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(35, 'Thư viện số EBSCO', 'Truy cập miễn phí cơ sở dữ liệu học thuật EBSCO với hàng triệu bài báo khoa học và sách điện tử.', 'link', 'research', 'https://search.ebscohost.com', '/images/resources/ebsco.jpg', NULL, 1650, NULL, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(36, 'Visual Studio Code - IDE miễn phí', 'Môi trường phát triển mã nguồn mở mạnh mẽ, hỗ trợ nhiều ngôn ngữ lập trình và extensions.', 'tool', 'development', 'https://code.visualstudio.com/download', '/images/resources/vscode.jpg', '95 MB', 4200, 1, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(37, 'Microsoft Office 365 cho sinh viên', 'Bộ công cụ văn phòng miễn phí cho sinh viên, bao gồm Word, Excel, PowerPoint, Teams.', 'tool', 'productivity', 'https://www.microsoft.com/en-us/education/products/office', '/images/resources/office365.jpg', '2.5 GB', 5800, NULL, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(38, 'Grammarly - Kiểm tra ngữ pháp tiếng Anh', 'Công cụ kiểm tra và sửa lỗi ngữ pháp, chính tả tiếng Anh tự động, hỗ trợ viết báo cáo chuyên nghiệp.', 'tool', 'writing', 'https://www.grammarly.com', '/images/resources/grammarly.jpg', NULL, 3100, NULL, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(39, 'Notion - Quản lý ghi chú và dự án', 'Ứng dụng quản lý ghi chú, lịch học, dự án nhóm và tổ chức công việc hiệu quả cho sinh viên.', 'tool', 'productivity', 'https://www.notion.so/students', '/images/resources/notion.jpg', NULL, 2780, NULL, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(40, 'Canva - Thiết kế đồ họa online', 'Công cụ thiết kế đồ họa trực tuyến với hàng nghìn template, miễn phí cho sinh viên.', 'tool', 'design', 'https://www.canva.com/education', '/images/resources/canva.jpg', NULL, 3450, 4, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(41, 'Trello - Quản lý công việc theo Kanban', 'Ứng dụng quản lý task, dự án nhóm theo phương pháp Kanban, dễ sử dụng và trực quan.', 'tool', 'productivity', 'https://trello.com', '/images/resources/trello.jpg', NULL, 2540, NULL, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(42, 'Figma - Thiết kế giao diện UI/UX', 'Công cụ thiết kế giao diện chuyên nghiệp, làm việc nhóm real-time, miễn phí cho sinh viên.', 'tool', 'design', 'https://www.figma.com/education', '/images/resources/figma.jpg', NULL, 1980, 4, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(43, 'Postman - Test API', 'Công cụ test và phát triển API, hỗ trợ các phương thức HTTP, authentication và automation.', 'tool', 'development', 'https://www.postman.com/downloads', '/images/resources/postman.jpg', '150 MB', 1670, 1, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(44, 'Excel Templates - Mẫu báo cáo tài chính', 'Bộ template Excel cho báo cáo tài chính, kế toán, phân tích kinh doanh và quản lý ngân sách.', 'document', 'templates', '/documents/excel-templates.zip', '/images/resources/excel-templates.jpg', '8.5 MB', 2340, 3, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(45, 'Đề thi mẫu các môn chuyên ngành', 'Bộ sưu tập đề thi mẫu và đáp án chi tiết các môn chuyên ngành, giúp sinh viên ôn tập hiệu quả.', 'document', 'exam-prep', '/documents/sample-exams.pdf', '/images/resources/exam-prep.jpg', '15.2 MB', 3890, NULL, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(46, 'Hướng dẫn viết Luận văn Tốt nghiệp', 'Tài liệu hướng dẫn chi tiết cách viết luận văn tốt nghiệp, bao gồm format, trích dẫn và cấu trúc.', 'document', 'thesis', '/documents/thesis-guide.pdf', '/images/resources/thesis.jpg', '3.8 MB', 2670, NULL, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `schedules`
--

CREATE TABLE `schedules` (
  `id` int(11) NOT NULL,
  `course_id` int(11) NOT NULL COMMENT 'Reference to course',
  `instructor_id` int(11) DEFAULT NULL COMMENT 'Reference to instructor teaching this schedule',
  `room` varchar(50) NOT NULL COMMENT 'Room number or location (e.g., "A301", "Lab B2")',
  `day_of_week` enum('monday','tuesday','wednesday','thursday','friday','saturday','sunday') NOT NULL COMMENT 'Day of the week',
  `start_time` time NOT NULL COMMENT 'Class start time (HH:MM:SS format)',
  `end_time` time NOT NULL COMMENT 'Class end time (HH:MM:SS format)',
  `semester` varchar(20) NOT NULL COMMENT 'Semester identifier (e.g., "2024-1", "Fall 2024")',
  `max_students` int(11) DEFAULT 40 COMMENT 'Maximum number of students allowed',
  `enrolled_count` int(11) NOT NULL DEFAULT 0 COMMENT 'Current number of enrolled students',
  `status` enum('scheduled','ongoing','completed','cancelled') NOT NULL DEFAULT 'scheduled' COMMENT 'Schedule status',
  `notes` text DEFAULT NULL COMMENT 'Additional notes or instructions',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `students`
--

CREATE TABLE `students` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL COMMENT 'References users table (one-to-one)',
  `student_code` varchar(20) NOT NULL COMMENT 'Student ID/code',
  `major_id` int(11) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `address` varchar(255) DEFAULT NULL,
  `date_of_birth` date DEFAULT NULL,
  `gender` enum('male','female','other') DEFAULT NULL,
  `status` enum('active','inactive','graduated','suspended') DEFAULT 'active',
  `photo_url` varchar(500) DEFAULT NULL COMMENT 'URL to student photo',
  `gpa` decimal(3,2) DEFAULT NULL COMMENT 'GPA between 0.00 and 4.00',
  `enrollment_year` int(11) NOT NULL COMMENT 'Year student enrolled',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ;

--
-- Đang đổ dữ liệu cho bảng `students`
--

INSERT INTO `students` (`id`, `user_id`, `student_code`, `major_id`, `phone`, `address`, `date_of_birth`, `gender`, `status`, `photo_url`, `gpa`, `enrollment_year`, `created_at`, `updated_at`) VALUES
(1, 4, 'NTT2903290', 1, NULL, NULL, NULL, NULL, 'active', '/uploads/students/student_1_1762530563526.jpg', NULL, 2025, '2025-11-06 03:15:00', '2025-11-07 15:49:23'),
(2, 6, '2024001235', NULL, '0987654321', 'Test address', NULL, NULL, 'active', '/uploads/students/student_2_1762678343366.jpg', NULL, 2024, '2025-11-08 19:12:05', '2025-11-09 08:52:23'),
(4, 12, 'TEST001', 3, NULL, NULL, NULL, NULL, 'active', '/uploads/students/student_4_1762678067099.jpg', NULL, 2024, '2025-11-09 06:18:54', '2025-11-09 09:02:41');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `testimonials`
--

CREATE TABLE `testimonials` (
  `id` int(11) NOT NULL,
  `student_name` varchar(255) NOT NULL COMMENT 'T??n sinh vi??n',
  `avatar_url` varchar(500) DEFAULT NULL COMMENT 'URL ???nh ?????i di???n',
  `quote` text NOT NULL COMMENT 'L???i nh???n x??t, c???m nh???n',
  `major` varchar(255) DEFAULT NULL COMMENT 'Ng??nh h???c',
  `graduation_year` int(11) DEFAULT NULL COMMENT 'N??m t???t nghi???p',
  `current_position` varchar(255) DEFAULT NULL COMMENT 'V??? tr?? hi???n t???i (VD: Software Engineer at Google)',
  `display_order` int(11) DEFAULT 0,
  `status` enum('active','inactive') DEFAULT 'active',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='L???i ch???ng th???c, ????nh gi?? t??? sinh vi??n';

--
-- Đang đổ dữ liệu cho bảng `testimonials`
--

INSERT INTO `testimonials` (`id`, `student_name`, `avatar_url`, `quote`, `major`, `graduation_year`, `current_position`, `display_order`, `status`, `created_at`, `updated_at`) VALUES
(1, 'Nguyễn Minh Tuấn', '/images/testimonials/student-1.jpg', 'Trường Đại học Nguyễn Tất Thành đã giúp tôi phát triển toàn diện cả kiến thức chuyên môn và kỹ năng mềm. Các thầy cô rất tận tâm, chương trình học cập nhật và gần gũi với thực tế doanh nghiệp. Sau khi tốt nghiệp, tôi dễ dàng tìm được công việc mơ ước tại FPT Software.', 'Công nghệ Thông tin', 2023, 'Software Engineer tại FPT Software', 1, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(2, 'Trần Thị Hương Giang', '/images/testimonials/student-2.jpg', 'Môi trường học tập tại NTT rất năng động và sáng tạo. Tôi đã tham gia nhiều dự án thực tế, cuộc thi khởi nghiệp và có cơ hội thực tập tại các công ty lớn. Điều tôi ấn tượng nhất là sự hỗ trợ nhiệt tình từ Ban Sinh viên và các chương trình mentoring từ doanh nghiệp.', 'Quản trị Kinh doanh', 2022, 'Marketing Manager tại Shopee Vietnam', 2, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(3, 'Lê Văn Đức', '/images/testimonials/student-3.jpg', 'Chương trình học tại khoa Kế toán - Kiểm toán rất thực tiễn, giúp tôi tự tin khi đi làm. Các thầy cô không chỉ dạy lý thuyết mà còn chia sẻ kinh nghiệm thực tế từ doanh nghiệp. Tôi đã pass được nhiều chứng chỉ quốc tế và hiện đang làm việc tại Big4.', 'Kế toán - Kiểm toán', 2023, 'Senior Auditor tại Deloitte Vietnam', 3, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(4, 'Phạm Thị Mai Anh', '/images/testimonials/student-4.jpg', 'NTT là ngôi trường thứ hai của tôi. Tôi đã có 4 năm đại học tuyệt vời với nhiều kỷ niệm đẹp. Thư viện hiện đại, phòng lab đầy đủ thiết bị, và các hoạt động ngoại khóa đa dạng giúp tôi phát triển toàn diện. Tôi rất tự hào khi được là cựu sinh viên NTT.', 'Thiết kế Đồ họa', 2024, 'UI/UX Designer tại VNG Corporation', 4, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(5, 'Hoàng Văn Nam', '/images/testimonials/student-5.jpg', 'Điều tôi thích nhất ở NTT là sự linh hoạt trong chương trình học và cơ hội được thực tập sớm. Tôi đã thực tập tại Viettel từ năm 3 và được tuyển dụng chính thức sau khi tốt nghiệp. Nhà trường luôn kết nối sinh viên với doanh nghiệp, tạo cơ hội việc làm thực sự tốt.', 'Điện tử Viễn thông', 2023, 'Network Engineer tại Viettel Group', 5, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(6, 'Võ Thị Bích Ngọc', '/images/testimonials/student-6.jpg', 'Là sinh viên năm cuối, tôi rất biết ơn các thầy cô đã hỗ trợ tận tình trong suốt quá trình học. Hệ thống chatbot hỗ trợ sinh viên của trường rất tiện lợi, giúp tôi tra cứu thông tin nhanh chóng. Tôi tin tưởng rằng với nền tảng kiến thức được đào tạo tại NTT, tôi sẽ thành công trong sự nghiệp.', 'Tài chính - Ngân hàng', 2024, 'Thực tập sinh tại Vietcombank', 6, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(7, 'Nguyễn Minh Tuấn', '/images/testimonials/student-1.jpg', 'Trường Đại học Nguyễn Tất Thành đã giúp tôi phát triển toàn diện cả kiến thức chuyên môn và kỹ năng mềm. Các thầy cô rất tận tâm, chương trình học cập nhật và gần gũi với thực tế doanh nghiệp. Sau khi tốt nghiệp, tôi dễ dàng tìm được công việc mơ ước tại FPT Software.', 'Công nghệ Thông tin', 2023, 'Software Engineer tại FPT Software', 1, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(8, 'Trần Thị Hương Giang', '/images/testimonials/student-2.jpg', 'Môi trường học tập tại NTT rất năng động và sáng tạo. Tôi đã tham gia nhiều dự án thực tế, cuộc thi khởi nghiệp và có cơ hội thực tập tại các công ty lớn. Điều tôi ấn tượng nhất là sự hỗ trợ nhiệt tình từ Ban Sinh viên và các chương trình mentoring từ doanh nghiệp.', 'Quản trị Kinh doanh', 2022, 'Marketing Manager tại Shopee Vietnam', 2, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(9, 'Lê Văn Đức', '/images/testimonials/student-3.jpg', 'Chương trình học tại khoa Kế toán - Kiểm toán rất thực tiễn, giúp tôi tự tin khi đi làm. Các thầy cô không chỉ dạy lý thuyết mà còn chia sẻ kinh nghiệm thực tế từ doanh nghiệp. Tôi đã pass được nhiều chứng chỉ quốc tế và hiện đang làm việc tại Big4.', 'Kế toán - Kiểm toán', 2023, 'Senior Auditor tại Deloitte Vietnam', 3, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(10, 'Phạm Thị Mai Anh', '/images/testimonials/student-4.jpg', 'NTT là ngôi trường thứ hai của tôi. Tôi đã có 4 năm đại học tuyệt vời với nhiều kỷ niệm đẹp. Thư viện hiện đại, phòng lab đầy đủ thiết bị, và các hoạt động ngoại khóa đa dạng giúp tôi phát triển toàn diện. Tôi rất tự hào khi được là cựu sinh viên NTT.', 'Thiết kế Đồ họa', 2024, 'UI/UX Designer tại VNG Corporation', 4, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(11, 'Hoàng Văn Nam', '/images/testimonials/student-5.jpg', 'Điều tôi thích nhất ở NTT là sự linh hoạt trong chương trình học và cơ hội được thực tập sớm. Tôi đã thực tập tại Viettel từ năm 3 và được tuyển dụng chính thức sau khi tốt nghiệp. Nhà trường luôn kết nối sinh viên với doanh nghiệp, tạo cơ hội việc làm thực sự tốt.', 'Điện tử Viễn thông', 2023, 'Network Engineer tại Viettel Group', 5, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(12, 'Võ Thị Bích Ngọc', '/images/testimonials/student-6.jpg', 'Là sinh viên năm cuối, tôi rất biết ơn các thầy cô đã hỗ trợ tận tình trong suốt quá trình học. Hệ thống chatbot hỗ trợ sinh viên của trường rất tiện lợi, giúp tôi tra cứu thông tin nhanh chóng. Tôi tin tưởng rằng với nền tảng kiến thức được đào tạo tại NTT, tôi sẽ thành công trong sự nghiệp.', 'Tài chính - Ngân hàng', 2024, 'Thực tập sinh tại Vietcombank', 6, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `university_info`
--

CREATE TABLE `university_info` (
  `id` int(11) NOT NULL,
  `key_name` varchar(100) NOT NULL COMMENT 'Key: about_description, mission, vision, history...',
  `value` text DEFAULT NULL COMMENT 'Gi?? tr??? t????ng ???ng',
  `data_type` enum('text','number','json') DEFAULT 'text' COMMENT 'Ki???u d??? li???u',
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Th??ng tin chung v??? tr?????ng (gi???i thi???u, s??? m???nh, t???m nh??n...)';

--
-- Đang đổ dữ liệu cho bảng `university_info`
--

INSERT INTO `university_info` (`id`, `key_name`, `value`, `data_type`, `updated_at`) VALUES
(1, 'about_description', 'Trường Đại học Nguyễn Tất Thành được thành lập năm 1995, là một trong những trường đại học tư thục hàng đầu tại TP.HCM. Với phương châm \"Đào tạo nguồn nhân lực chất lượng cao, đáp ứng nhu cầu xã hội\", nhà trường không ngừng nâng cao chất lượng giảng dạy và nghiên cứu khoa học.', 'text', '2025-11-09 11:15:16'),
(2, 'mission', 'Đào tạo nguồn nhân lực chất lượng cao, đáp ứng nhu cầu phát triển kinh tế - xã hội; Nghiên cứu khoa học và chuyển giao công nghệ; Phục vụ cộng đồng và đóng góp vào sự phát triển bền vững của đất nước.', 'text', '2025-11-09 11:15:16'),
(3, 'vision', 'Trở thành trường đại học đa ngành, đa lĩnh vực, có chất lượng đào tạo và nghiên cứu khoa học đạt tiêu chuẩn quốc tế, góp phần quan trọng vào sự phát triển kinh tế - xã hội của khu vực và đất nước.', 'text', '2025-11-09 11:15:16'),
(4, 'history', 'Trường Đại học Nguyễn Tất Thành được thành lập theo Quyết định số 998/QĐ-TTg ngày 24/08/1995 của Thủ tướng Chính phủ. Từ một trường quy mô nhỏ với vài trăm sinh viên, đến nay nhà trường đã phát triển mạnh mẽ với hơn 50,000 sinh viên đang theo học tại 8 khoa, 30+ chương trình đào tạo.', 'text', '2025-11-09 11:15:16'),
(5, 'founded_year', '1995', 'number', '2025-11-09 11:15:16'),
(6, 'total_graduates', '50000', 'number', '2025-11-09 11:15:16'),
(7, 'contact_address', '300A Nguyễn Tất Thành, Phường 13, Quận 4, TP. Hồ Chí Minh', 'text', '2025-11-09 11:15:16'),
(8, 'contact_phone', '028 3940 1234', 'text', '2025-11-09 11:15:16'),
(9, 'contact_email', 'info@ntt.edu.vn', 'text', '2025-11-09 11:15:16'),
(10, 'total_students', '50000', 'number', '2025-11-09 11:15:16'),
(11, 'total_programs', '30', 'number', '2025-11-09 11:15:16'),
(12, 'total_faculties', '8', 'number', '2025-11-09 11:15:16'),
(13, 'employment_rate', '95', 'number', '2025-11-09 11:15:16'),
(14, 'international_partners', '25', 'number', '2025-11-09 11:15:16');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL COMMENT 'Bcrypt hashed password',
  `full_name` varchar(100) NOT NULL,
  `role` enum('admin','student') NOT NULL DEFAULT 'student',
  `status` enum('active','inactive','suspended') DEFAULT 'active',
  `last_login` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `users`
--

INSERT INTO `users` (`id`, `email`, `password`, `full_name`, `role`, `status`, `last_login`, `created_at`, `updated_at`) VALUES
(1, 'admin@ntt.edu.vn', '$2b$10$wTCHmIS7NQJnNPOPz/giHO37gF3YqjKLKOwuVG7gkyA/kqbGgrRpK', 'System Administrator', 'admin', 'active', '2025-11-09 05:13:21', '2025-10-27 09:21:49', '2025-11-09 05:13:21'),
(3, 'admin1@ntt.edu.vn', 'admin123', 'Administrator', 'admin', 'active', NULL, '2025-11-06 10:11:23', '2025-11-06 10:11:23'),
(4, 'vu@gmail.com', '$2b$10$lz42AGlus1/cnK2B9p1tVOTNPyQiF0eubGdcSnwtNNyKoFSNLshp6', 'vuu', 'student', 'active', '2025-11-09 09:15:48', '2025-11-06 03:15:00', '2025-11-09 09:15:48'),
(5, 'ad@gmail.com', '$2b$10$MjyFUknQRFvwCfYNKt4pX.Jx4PB8TffaA8j0EsFdTmq9tALQ6Er3C', 'Admin', 'admin', 'active', '2025-11-09 08:36:02', '2025-11-07 02:52:33', '2025-11-09 08:36:02'),
(6, 'student@ntt.edu.vn', '$2b$10$lXhOETDzbePTrbr6suO7/.m9Za0vJ4NNIbsZHawNk363wXQU3ZHFu', 'Nguyen Van An', 'student', 'active', '2025-11-09 05:13:21', '2025-11-08 19:12:05', '2025-11-09 05:13:21'),
(7, 'student1@ntt.edu.vn', '$2b$10$1jnQp0fNF9/eG3cpU9uSs.P2/7./Uk/Gn6fgGjbwESr7Dqr35PkLe', 'Nguyễn Văn A', 'student', 'active', NULL, '2025-11-09 05:50:37', '2025-11-09 05:50:37'),
(11, 'test.admin@ntt.edu.vn', '$2b$10$NTeHXI0nTQ2PYVvsPn2u7.PGmcA/9dfyZO1xDXfczSVDJ9S9zvFta', 'Test Admin', 'admin', 'active', '2025-11-09 06:19:01', '2025-11-09 06:18:54', '2025-11-09 06:19:01'),
(12, 'test.student@ntt.edu.vn', '$2b$10$z7x2kEmLfILTLy5r48ALzOdCSHon6B3ghIcnZI/ZIXprN1QYZKoRu', 'Le Van V', 'student', 'active', '2025-11-09 06:19:01', '2025-11-09 06:18:54', '2025-11-09 09:04:55');

--
-- Chỉ mục cho các bảng đã đổ
--

--
-- Chỉ mục cho bảng `admission_methods`
--
ALTER TABLE `admission_methods`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_order` (`display_order`);

--
-- Chỉ mục cho bảng `admission_scores`
--
ALTER TABLE `admission_scores`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_major_year_combo` (`major_id`,`year`,`combination_code`),
  ADD KEY `idx_major_year` (`major_id`,`year`),
  ADD KEY `idx_year` (`year`);

--
-- Chỉ mục cho bảng `admission_timeline`
--
ALTER TABLE `admission_timeline`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_year` (`year`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_order` (`event_order`);

--
-- Chỉ mục cho bảng `attendance`
--
ALTER TABLE `attendance`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `attendance_schedule_student_date_unique_idx` (`schedule_id`,`student_id`,`date`),
  ADD KEY `attendance_schedule_id_idx` (`schedule_id`),
  ADD KEY `attendance_student_id_idx` (`student_id`),
  ADD KEY `attendance_date_idx` (`date`),
  ADD KEY `attendance_status_idx` (`status`),
  ADD KEY `attendance_recorded_by_idx` (`recorded_by`),
  ADD KEY `attendance_student_date_idx` (`student_id`,`date`);

--
-- Chỉ mục cho bảng `contact_submissions`
--
ALTER TABLE `contact_submissions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `resolved_by` (`resolved_by`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_created` (`created_at`),
  ADD KEY `idx_email` (`email`);

--
-- Chỉ mục cho bảng `courses`
--
ALTER TABLE `courses`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `code` (`code`),
  ADD KEY `program_id` (`program_id`);

--
-- Chỉ mục cho bảng `facilities`
--
ALTER TABLE `facilities`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_order` (`display_order`);

--
-- Chỉ mục cho bảng `faculties`
--
ALTER TABLE `faculties`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `code` (`code`),
  ADD KEY `idx_faculty_code` (`code`),
  ADD KEY `idx_faculty_status` (`status`);

--
-- Chỉ mục cho bảng `faqs`
--
ALTER TABLE `faqs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_faq_category` (`category`),
  ADD KEY `idx_faq_status` (`status`);
ALTER TABLE `faqs` ADD FULLTEXT KEY `idx_faq_search` (`question`,`answer`);

--
-- Chỉ mục cho bảng `instructors`
--
ALTER TABLE `instructors`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`),
  ADD UNIQUE KEY `instructor_code` (`instructor_code`),
  ADD KEY `instructors_user_id` (`user_id`),
  ADD KEY `instructors_instructor_code` (`instructor_code`),
  ADD KEY `instructors_department` (`department`),
  ADD KEY `instructors_status` (`status`),
  ADD KEY `instructors_employment_type` (`employment_type`);

--
-- Chỉ mục cho bảng `leaders`
--
ALTER TABLE `leaders`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_order` (`display_order`);

--
-- Chỉ mục cho bảng `majors`
--
ALTER TABLE `majors`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `code` (`code`),
  ADD KEY `idx_major_code` (`code`),
  ADD KEY `idx_major_faculty` (`faculty_id`),
  ADD KEY `idx_major_status` (`status`);

--
-- Chỉ mục cho bảng `news`
--
ALTER TABLE `news`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `slug` (`slug`),
  ADD UNIQUE KEY `idx_news_slug` (`slug`),
  ADD KEY `idx_news_category` (`category`),
  ADD KEY `idx_news_status` (`status`),
  ADD KEY `idx_news_published_at` (`published_at`),
  ADD KEY `idx_news_author` (`author_id`);

--
-- Chỉ mục cho bảng `partners`
--
ALTER TABLE `partners`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_type` (`type`),
  ADD KEY `idx_order` (`display_order`);

--
-- Chỉ mục cho bảng `platform_features`
--
ALTER TABLE `platform_features`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_order` (`display_order`);

--
-- Chỉ mục cho bảng `programs`
--
ALTER TABLE `programs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `code` (`code`),
  ADD KEY `faculty_id` (`faculty_id`);

--
-- Chỉ mục cho bảng `rentals`
--
ALTER TABLE `rentals`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `listing_id` (`listing_id`),
  ADD UNIQUE KEY `idx_rental_listing` (`listing_id`),
  ADD KEY `idx_rental_district` (`district`),
  ADD KEY `idx_rental_price` (`price`),
  ADD KEY `idx_rental_status` (`status`),
  ADD KEY `idx_rental_coordinates` (`latitude`,`longitude`);
ALTER TABLE `rentals` ADD FULLTEXT KEY `idx_rental_search` (`title`,`address`,`description`);

--
-- Chỉ mục cho bảng `resources`
--
ALTER TABLE `resources`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_type` (`type`),
  ADD KEY `idx_major` (`major_id`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_category` (`category`);

--
-- Chỉ mục cho bảng `schedules`
--
ALTER TABLE `schedules`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_course_id` (`course_id`),
  ADD KEY `idx_instructor_id` (`instructor_id`),
  ADD KEY `idx_semester` (`semester`),
  ADD KEY `idx_day_of_week` (`day_of_week`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_room` (`room`),
  ADD KEY `idx_schedule_conflict` (`room`,`day_of_week`,`semester`);

--
-- Chỉ mục cho bảng `students`
--
ALTER TABLE `students`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`),
  ADD UNIQUE KEY `student_code` (`student_code`),
  ADD UNIQUE KEY `idx_student_user` (`user_id`),
  ADD UNIQUE KEY `idx_student_code` (`student_code`),
  ADD KEY `idx_student_major` (`major_id`),
  ADD KEY `idx_student_status` (`status`),
  ADD KEY `idx_student_enrollment_year` (`enrollment_year`);

--
-- Chỉ mục cho bảng `testimonials`
--
ALTER TABLE `testimonials`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_order` (`display_order`);

--
-- Chỉ mục cho bảng `university_info`
--
ALTER TABLE `university_info`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `key_name` (`key_name`),
  ADD KEY `idx_key` (`key_name`);

--
-- Chỉ mục cho bảng `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD UNIQUE KEY `idx_user_email` (`email`),
  ADD KEY `idx_user_role` (`role`),
  ADD KEY `idx_user_status` (`status`);

--
-- AUTO_INCREMENT cho các bảng đã đổ
--

--
-- AUTO_INCREMENT cho bảng `admission_methods`
--
ALTER TABLE `admission_methods`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT cho bảng `admission_scores`
--
ALTER TABLE `admission_scores`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=65;

--
-- AUTO_INCREMENT cho bảng `admission_timeline`
--
ALTER TABLE `admission_timeline`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT cho bảng `attendance`
--
ALTER TABLE `attendance`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `contact_submissions`
--
ALTER TABLE `contact_submissions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT cho bảng `courses`
--
ALTER TABLE `courses`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `facilities`
--
ALTER TABLE `facilities`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT cho bảng `faculties`
--
ALTER TABLE `faculties`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT cho bảng `faqs`
--
ALTER TABLE `faqs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `instructors`
--
ALTER TABLE `instructors`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `leaders`
--
ALTER TABLE `leaders`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT cho bảng `majors`
--
ALTER TABLE `majors`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT cho bảng `news`
--
ALTER TABLE `news`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `partners`
--
ALTER TABLE `partners`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=25;

--
-- AUTO_INCREMENT cho bảng `platform_features`
--
ALTER TABLE `platform_features`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=25;

--
-- AUTO_INCREMENT cho bảng `programs`
--
ALTER TABLE `programs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `rentals`
--
ALTER TABLE `rentals`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=901;

--
-- AUTO_INCREMENT cho bảng `resources`
--
ALTER TABLE `resources`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=47;

--
-- AUTO_INCREMENT cho bảng `schedules`
--
ALTER TABLE `schedules`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT cho bảng `students`
--
ALTER TABLE `students`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `testimonials`
--
ALTER TABLE `testimonials`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT cho bảng `university_info`
--
ALTER TABLE `university_info`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

--
-- AUTO_INCREMENT cho bảng `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- Các ràng buộc cho các bảng đã đổ
--

--
-- Các ràng buộc cho bảng `admission_scores`
--
ALTER TABLE `admission_scores`
  ADD CONSTRAINT `admission_scores_ibfk_1` FOREIGN KEY (`major_id`) REFERENCES `majors` (`id`) ON DELETE CASCADE;

--
-- Các ràng buộc cho bảng `attendance`
--
ALTER TABLE `attendance`
  ADD CONSTRAINT `attendance_ibfk_1` FOREIGN KEY (`schedule_id`) REFERENCES `schedules` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `attendance_ibfk_2` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `attendance_ibfk_3` FOREIGN KEY (`recorded_by`) REFERENCES `users` (`id`) ON UPDATE CASCADE;

--
-- Các ràng buộc cho bảng `contact_submissions`
--
ALTER TABLE `contact_submissions`
  ADD CONSTRAINT `contact_submissions_ibfk_1` FOREIGN KEY (`resolved_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Các ràng buộc cho bảng `courses`
--
ALTER TABLE `courses`
  ADD CONSTRAINT `courses_ibfk_1` FOREIGN KEY (`program_id`) REFERENCES `programs` (`id`);

--
-- Các ràng buộc cho bảng `instructors`
--
ALTER TABLE `instructors`
  ADD CONSTRAINT `instructors_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE NO ACTION ON UPDATE CASCADE;

--
-- Các ràng buộc cho bảng `majors`
--
ALTER TABLE `majors`
  ADD CONSTRAINT `fk_major_faculty` FOREIGN KEY (`faculty_id`) REFERENCES `faculties` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Các ràng buộc cho bảng `news`
--
ALTER TABLE `news`
  ADD CONSTRAINT `fk_news_author` FOREIGN KEY (`author_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Các ràng buộc cho bảng `programs`
--
ALTER TABLE `programs`
  ADD CONSTRAINT `programs_ibfk_1` FOREIGN KEY (`faculty_id`) REFERENCES `faculties` (`id`);

--
-- Các ràng buộc cho bảng `resources`
--
ALTER TABLE `resources`
  ADD CONSTRAINT `resources_ibfk_1` FOREIGN KEY (`major_id`) REFERENCES `majors` (`id`) ON DELETE SET NULL;

--
-- Các ràng buộc cho bảng `schedules`
--
ALTER TABLE `schedules`
  ADD CONSTRAINT `schedules_ibfk_1` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE NO ACTION ON UPDATE CASCADE,
  ADD CONSTRAINT `schedules_ibfk_2` FOREIGN KEY (`instructor_id`) REFERENCES `instructors` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Các ràng buộc cho bảng `students`
--
ALTER TABLE `students`
  ADD CONSTRAINT `fk_student_major` FOREIGN KEY (`major_id`) REFERENCES `majors` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_student_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
