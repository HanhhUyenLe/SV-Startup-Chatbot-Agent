-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Nov 19, 2025 at 06:18 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `ntt_student_support`
--

-- --------------------------------------------------------

--
-- Table structure for table `admission_methods`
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
-- Dumping data for table `admission_methods`
--

INSERT INTO `admission_methods` (`id`, `title`, `icon`, `description`, `requirements`, `subjects`, `display_order`, `status`, `created_at`, `updated_at`) VALUES
(1, 'Xét tuyển kết quả thi THPT', 'school', 'Xét tuyển kết quả thi tốt nghiệp THPT 2025 theo tổ hợp môn', '[\"Xét điểm cộng các môn thi theo tổ hợp môn xét tuyển đạt ngưỡng tối thiểu\", \"Các ngành Y khoa: từ 23 điểm trở lên\", \"Ngành Răng-Hàm-Mặt: từ 22.5 điểm trở lên\", \"Y học cổ truyền, Dược học: từ 21 điểm trở lên\", \"Y học dự phòng, Xét nghiệm, Điều dưỡng, PHCN: từ 19 điểm trở lên\", \"Các ngành khác: từ 15 điểm trở lên\"]', '[\"A00: Toán - Lý - Hóa\", \"A01: Toán - Lý - Anh\", \"B00: Toán - Hóa - Sinh\", \"C00: Văn - Sử - Địa\", \"D01: Toán - Văn - Anh\"]', 1, 'active', '2025-11-09 23:32:40', '2025-11-09 23:32:40'),
(2, 'Xét tuyển kết quả học bạ', 'book', 'Xét tuyển theo điểm học bạ THPT với 10 đợt xét tuyển trong năm', '[\"Xét điểm cả năm lớp 12: Tổng ĐTB môn học cả năm lớp 12 theo tổ hợp môn đạt từ 18 điểm trở lên\", \"Xét kết hợp: Tổng ĐTB môn học cả năm lớp 12 kết hợp điểm thi THPT/ĐGNL đạt từ 18 điểm trở lên\", \"Điểm xét tốt nghiệp: ĐTB cả năm lớp 12 (tất cả các môn) từ 6.0 trở lên\", \"Các ngành Y khoa, RHM, Y học cổ truyền, Dược: học lực Tốt (≥8.0)\", \"Y học dự phòng, Xét nghiệm, Điều dưỡng, PHCN: học lực Khá (≥6.5)\"]', '[\"A00: Toán - Lý - Hóa\", \"A01: Toán - Lý - Anh\", \"B00: Toán - Hóa - Sinh\", \"C00: Văn - Sử - Địa\", \"D01: Toán - Văn - Anh\"]', 2, 'active', '2025-11-09 23:32:40', '2025-11-09 23:32:40'),
(3, 'Xét tuyển kết quả đánh giá năng lực', 'analytics', 'Xét tuyển kết quả bài thi kiểm tra đánh giá năng lực của ĐHQG TPHCM, ĐHQG Hà Nội, V-SAT, ĐHSP TPHCM', '[\"Xét kết quả bài thi từ: ĐHQG TP.HCM, ĐHQG Hà Nội, V-SAT, ĐHSP TP.HCM\", \"Có thể kết hợp với điểm thi tốt nghiệp THPT\", \"Dự kiến 3 đợt xét tuyển: Tháng 6, 7, 8/2025\", \"Lệ phí xét tuyển: 30,000 đồng/hồ sơ\"]', '[\"Điểm ĐGNL theo quy định của từng trường\", \"Có thể kết hợp điểm thi THPT\"]', 3, 'active', '2025-11-09 23:32:40', '2025-11-09 23:32:40'),
(4, 'Xét tuyển thẳng và ưu tiên', 'star', 'Xét tuyển thẳng, ưu tiên xét tuyển thí sinh đạt giải quốc gia, quốc tế', '[\"Học sinh giỏi quốc gia các môn văn hóa\", \"Cuộc thi Khoa học kỹ thuật quốc gia\", \"Kỳ thi tay nghề Asean và quốc tế\", \"Thí sinh người nước ngoài đủ điều kiện học tập\", \"Theo diện cử tuyển của các tổ chức quốc tế\", \"Đối tượng ưu tiên theo Quy chế của Bộ GD&ĐT\"]', '[\"Giấy chứng nhận đạt giải\", \"Hồ sơ theo quy định\"]', 4, 'active', '2025-11-09 23:32:40', '2025-11-09 23:32:40');

-- --------------------------------------------------------

--
-- Table structure for table `admission_scores`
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

-- --------------------------------------------------------

--
-- Table structure for table `admission_timeline`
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
-- Dumping data for table `admission_timeline`
--

INSERT INTO `admission_timeline` (`id`, `year`, `month`, `title`, `description`, `status`, `event_order`, `created_at`, `updated_at`) VALUES
(1, 2025, 'Tháng 2', 'Đợt xét học bạ 1-2', 'Nhận hồ sơ đăng ký xét tuyển học bạ đợt 1 và 2. Thời gian: 01/02 - 01/03. Xét điểm học bạ cả năm lớp 12.', 'completed', 1, '2025-11-09 23:32:40', '2025-11-09 23:32:40'),
(2, 2025, 'Tháng 3', 'Đợt xét học bạ 3 & Thi năng khiếu đợt 1', 'Xét tuyển học bạ đợt 3 (02/03 - 20/03). Thi năng khiếu đợt 1 cho các ngành Kiến trúc, Thiết kế, Nghệ thuật (15-16/03). Lệ phí: 100,000đ/môn.', 'completed', 2, '2025-11-09 23:32:40', '2025-11-09 23:32:40'),
(3, 2025, 'Tháng 4', 'Đợt xét học bạ 4 & Thi năng khiếu đợt 2', 'Xét tuyển học bạ đợt 4 (21/03 - 10/04). Thi năng khiếu đợt 2 cho các ngành Thiết kế đồ họa, Nội thất, Mỹ thuật (12-13/04).', 'completed', 3, '2025-11-09 23:32:40', '2025-11-09 23:32:40'),
(4, 2025, 'Tháng 5', 'Đợt xét học bạ 5-6 & Thi năng khiếu đợt 3', 'Xét tuyển học bạ đợt 5 và 6 (11/04 - 20/05). Thi năng khiếu đợt 3 - Đợt cuối cùng (10-11/05).', 'completed', 4, '2025-11-09 23:32:40', '2025-11-09 23:32:40'),
(5, 2025, 'Tháng 6', 'Xét học bạ 7-8 & ĐGNL đợt 1 & Thi THPT', 'Xét học bạ đợt 7-8 (21/05 - 20/06). Xét ĐGNL đợt 1 (01/06 - 15/06). Kỳ thi tốt nghiệp THPT quốc gia (26-28/06).', 'active', 5, '2025-11-09 23:32:40', '2025-11-09 23:32:40'),
(6, 2025, 'Tháng 7', 'Công bố điểm & Xét ĐGNL đợt 2', 'Bộ GD&ĐT công bố điểm thi THPT (10/07). Xét tuyển kết quả THPT (15/07 - 05/08). Xét ĐGNL đợt 2 (01/07 - 15/08).', 'upcoming', 6, '2025-11-09 23:32:40', '2025-11-09 23:32:40'),
(7, 2025, 'Tháng 8', 'Xét học bạ 9-10 & ĐGNL đợt 3 & Nhập học', 'Xét học bạ đợt 9-10 bổ sung (21/06 - 10/08). Xét ĐGNL đợt 3 (01/07 - 15/08). Thí sinh trúng tuyển hoàn thiện hồ sơ nhập học (20-31/08).', 'upcoming', 7, '2025-11-09 23:32:40', '2025-11-09 23:32:40');

-- --------------------------------------------------------

--
-- Table structure for table `attendance`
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
-- Table structure for table `attendance_records`
--

CREATE TABLE `attendance_records` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `course_id` int(11) NOT NULL,
  `schedule_id` int(11) DEFAULT NULL,
  `attendance_date` date NOT NULL,
  `status` enum('present','absent','late','excused') NOT NULL,
  `notes` text DEFAULT NULL,
  `semester` int(11) NOT NULL,
  `year` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Điểm danh sinh viên theo từng buổi học';

--
-- Dumping data for table `attendance_records`
--

INSERT INTO `attendance_records` (`id`, `student_id`, `course_id`, `schedule_id`, `attendance_date`, `status`, `notes`, `semester`, `year`, `created_at`, `updated_at`) VALUES
(153, 2, 1, 83, '2025-09-19', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(154, 2, 1, 83, '2025-09-26', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(155, 2, 1, 83, '2025-10-03', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(156, 2, 1, 83, '2025-10-10', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(157, 2, 1, 83, '2025-10-17', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(158, 2, 1, 83, '2025-10-24', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(159, 2, 1, 83, '2025-10-31', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(160, 2, 1, 83, '2025-11-07', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(161, 2, 2, 84, '2025-09-19', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(162, 2, 2, 84, '2025-09-26', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(163, 2, 2, 84, '2025-10-03', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(164, 2, 2, 84, '2025-10-10', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(165, 2, 2, 84, '2025-10-17', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(166, 2, 2, 84, '2025-10-24', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(167, 2, 2, 84, '2025-10-31', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(168, 2, 2, 84, '2025-11-07', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(169, 2, 9, 85, '2025-09-19', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(170, 2, 9, 85, '2025-09-26', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(171, 2, 9, 85, '2025-10-03', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(172, 2, 9, 85, '2025-10-10', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(173, 2, 9, 85, '2025-10-17', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(174, 2, 9, 85, '2025-10-24', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(175, 2, 9, 85, '2025-10-31', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(176, 2, 9, 85, '2025-11-07', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(177, 2, 3, 86, '2025-09-19', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(178, 2, 3, 86, '2025-09-26', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(179, 2, 3, 86, '2025-10-03', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(180, 2, 3, 86, '2025-10-10', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(181, 2, 3, 86, '2025-10-17', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(182, 2, 3, 86, '2025-10-24', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(183, 2, 3, 86, '2025-10-31', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(184, 2, 3, 86, '2025-11-07', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(185, 2, 10, 87, '2025-09-19', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(186, 2, 10, 87, '2025-09-26', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(187, 2, 10, 87, '2025-10-03', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(188, 2, 10, 87, '2025-10-10', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(189, 2, 10, 87, '2025-10-17', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(190, 2, 10, 87, '2025-10-24', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(191, 2, 10, 87, '2025-10-31', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(192, 2, 10, 87, '2025-11-07', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(193, 9, 1, 88, '2025-09-19', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(194, 9, 1, 88, '2025-09-26', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(195, 9, 1, 88, '2025-10-03', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(196, 9, 1, 88, '2025-10-10', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(197, 9, 1, 88, '2025-10-17', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(198, 9, 1, 88, '2025-10-24', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(199, 9, 1, 88, '2025-10-31', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(200, 9, 1, 88, '2025-11-07', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(201, 9, 2, 89, '2025-09-19', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(202, 9, 2, 89, '2025-09-26', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(203, 9, 2, 89, '2025-10-03', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(204, 9, 2, 89, '2025-10-10', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(205, 9, 2, 89, '2025-10-17', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(206, 9, 2, 89, '2025-10-24', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(207, 9, 2, 89, '2025-10-31', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(208, 9, 2, 89, '2025-11-07', 'absent', 'Vắng có phép', 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(209, 9, 3, 90, '2025-09-19', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(210, 9, 3, 90, '2025-09-26', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(211, 9, 3, 90, '2025-10-03', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(212, 9, 3, 90, '2025-10-10', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(213, 9, 3, 90, '2025-10-17', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(214, 9, 3, 90, '2025-10-24', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(215, 9, 3, 90, '2025-10-31', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(216, 9, 3, 90, '2025-11-07', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(217, 9, 4, 91, '2025-09-19', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(218, 9, 4, 91, '2025-09-26', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(219, 9, 4, 91, '2025-10-03', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(220, 9, 4, 91, '2025-10-10', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(221, 9, 4, 91, '2025-10-17', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(222, 9, 4, 91, '2025-10-24', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(223, 9, 4, 91, '2025-10-31', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(224, 9, 4, 91, '2025-11-07', 'present', NULL, 1, 2024, '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(248, 1, 1, NULL, '2025-11-14', 'present', NULL, 1, 2024, '2025-11-14 18:54:41', '2025-11-14 18:54:41'),
(249, 1, 2, NULL, '2025-11-13', 'present', NULL, 1, 2024, '2025-11-14 18:54:41', '2025-11-14 18:54:41'),
(250, 1, 3, NULL, '2025-11-12', 'present', NULL, 1, 2024, '2025-11-14 18:54:41', '2025-11-14 18:54:41'),
(251, 1, 4, NULL, '2025-11-11', 'late', 'Đến muộn 10 phút', 1, 2024, '2025-11-14 18:54:41', '2025-11-14 18:54:41'),
(252, 1, 5, NULL, '2025-11-10', 'absent', 'Vắng không phép', 1, 2024, '2025-11-14 18:54:41', '2025-11-14 18:54:41'),
(253, 1, 1, NULL, '2025-11-09', 'present', NULL, 1, 2024, '2025-11-14 18:54:41', '2025-11-14 18:54:41'),
(254, 1, 2, NULL, '2025-11-08', 'present', NULL, 1, 2024, '2025-11-14 18:54:41', '2025-11-14 18:54:41'),
(255, 1, 3, NULL, '2025-11-07', 'present', NULL, 1, 2024, '2025-11-14 18:54:41', '2025-11-14 18:54:41'),
(256, 1, 4, NULL, '2025-11-06', 'late', 'Đến muộn 10 phút', 1, 2024, '2025-11-14 18:54:41', '2025-11-14 18:54:41'),
(257, 1, 5, NULL, '2025-11-05', 'absent', 'Vắng không phép', 1, 2024, '2025-11-14 18:54:41', '2025-11-14 18:54:41'),
(258, 1, 1, NULL, '2025-11-04', 'present', NULL, 1, 2024, '2025-11-14 18:54:41', '2025-11-14 18:54:41'),
(259, 1, 2, NULL, '2025-11-03', 'present', NULL, 1, 2024, '2025-11-14 18:54:41', '2025-11-14 18:54:41'),
(260, 1, 3, NULL, '2025-11-02', 'present', NULL, 1, 2024, '2025-11-14 18:54:41', '2025-11-14 18:54:41'),
(261, 1, 4, NULL, '2025-11-01', 'late', 'Đến muộn 10 phút', 1, 2024, '2025-11-14 18:54:41', '2025-11-14 18:54:41'),
(262, 1, 5, NULL, '2025-10-31', 'absent', 'Vắng không phép', 1, 2024, '2025-11-14 18:54:41', '2025-11-14 18:54:41');

-- --------------------------------------------------------

--
-- Table structure for table `contact_submissions`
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
-- Dumping data for table `contact_submissions`
--

INSERT INTO `contact_submissions` (`id`, `name`, `email`, `phone`, `subject`, `message`, `status`, `admin_notes`, `resolved_by`, `resolved_at`, `created_at`, `updated_at`) VALUES
(1, 'Nguyễn Văn Test', 'test@example.com', '0123456789', 'Test liên hệ', 'Đây là tin nhắn test từ script', 'new', NULL, NULL, NULL, '2025-11-09 11:50:49', '2025-11-09 11:50:49'),
(2, 'Nguyễn Văn Test', 'test@example.com', '0123456789', 'Test liên hệ', 'Đây là tin nhắn test từ script', 'new', NULL, NULL, NULL, '2025-11-09 11:58:18', '2025-11-09 11:58:18');

-- --------------------------------------------------------

--
-- Table structure for table `courses`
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

--
-- Dumping data for table `courses`
--

INSERT INTO `courses` (`id`, `code`, `name`, `description`, `credits`, `program_id`, `semester`, `is_required`, `status`, `created_at`, `updated_at`) VALUES
(1, 'IT101', 'Lập trình căn bản', 'Nhập môn lập trình với C/C++', 3, 1, 1, 1, 'active', '2025-11-11 13:56:52', '2025-11-11 13:56:52'),
(2, 'IT102', 'Cấu trúc dữ liệu', 'Cấu trúc dữ liệu và giải thuật', 3, 1, 2, 1, 'active', '2025-11-11 13:56:52', '2025-11-11 13:56:52'),
(3, 'IT201', 'Lập trình hướng đối tượng', 'OOP với Java/C++', 3, 1, 3, 1, 'active', '2025-11-11 13:56:52', '2025-11-11 13:56:52'),
(4, 'IT202', 'Cơ sở dữ liệu', 'Hệ quản trị cơ sở dữ liệu SQL', 3, 1, 3, 1, 'active', '2025-11-11 13:56:52', '2025-11-11 13:56:52'),
(5, 'IT301', 'Lập trình Web', 'HTML, CSS, JavaScript, Node.js', 4, 1, 5, 1, 'active', '2025-11-11 13:56:52', '2025-11-11 13:56:52'),
(6, 'IT302', 'Lập trình di động', 'Android/iOS Development', 4, 1, 5, 0, 'active', '2025-11-11 13:56:52', '2025-11-11 13:56:52'),
(7, 'IT303', 'Trí tuệ nhân tạo', 'AI, Machine Learning cơ bản', 3, 1, 6, 0, 'active', '2025-11-11 13:56:52', '2025-11-11 13:56:52'),
(8, 'IT401', 'Đồ án tốt nghiệp', 'Capstone Project', 6, 1, 8, 1, 'active', '2025-11-11 13:56:52', '2025-11-11 13:56:52'),
(9, 'BUS101', 'Kinh tế vi mô', 'Nguyên lý kinh tế vi mô', 3, 2, 1, 1, 'active', '2025-11-11 13:56:52', '2025-11-11 13:56:52'),
(10, 'BUS102', 'Quản trị học', 'Nguyên lý quản trị', 3, 2, 1, 1, 'active', '2025-11-11 13:56:52', '2025-11-11 13:56:52'),
(13, 'CS101', 'Lập trình căn bản', 'Môn học cơ bản về lập trình', 3, NULL, NULL, 1, 'active', '2025-11-14 18:51:18', '2025-11-14 18:51:18'),
(14, 'CS102', 'Cấu trúc dữ liệu', 'Cấu trúc dữ liệu và giải thuật', 4, NULL, NULL, 1, 'active', '2025-11-14 18:51:18', '2025-11-14 18:51:18'),
(15, 'MATH201', 'Toán rời rạc', 'Toán học rời rạc cho tin học', 3, NULL, NULL, 1, 'active', '2025-11-14 18:51:18', '2025-11-14 18:51:18'),
(16, 'ENG101', 'Tiếng Anh 1', 'Tiếng Anh cơ bản', 2, NULL, NULL, 1, 'active', '2025-11-14 18:51:18', '2025-11-14 18:51:18'),
(17, 'PE101', 'Giáo dục thể chất', 'Thể dục thể thao', 1, NULL, NULL, 1, 'active', '2025-11-14 18:51:18', '2025-11-14 18:51:18'),
(33, 'KTPM101', 'Lập trình căn bản', 'Môn Lập trình căn bản', 3, NULL, NULL, 1, 'active', '0000-00-00 00:00:00', '0000-00-00 00:00:00'),
(34, 'KTPM102', 'Lập trình hướng đối tượng', 'Môn Lập trình hướng đối tượng', 3, NULL, NULL, 1, 'active', '0000-00-00 00:00:00', '0000-00-00 00:00:00'),
(35, 'KTPM103', 'Cơ sở dữ liệu', 'Môn Cơ sở dữ liệu', 3, NULL, NULL, 1, 'active', '0000-00-00 00:00:00', '0000-00-00 00:00:00'),
(36, 'KTPM104', 'Lập trình Web', 'Môn Lập trình Web', 3, NULL, NULL, 1, 'active', '0000-00-00 00:00:00', '0000-00-00 00:00:00'),
(37, 'GDTC101', 'Giáo dục thể chất', 'Môn Giáo dục thể chất', 2, NULL, NULL, 1, 'active', '0000-00-00 00:00:00', '0000-00-00 00:00:00');

-- --------------------------------------------------------

--
-- Table structure for table `course_schedules`
--

CREATE TABLE `course_schedules` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `course_id` int(11) NOT NULL,
  `day_of_week` enum('monday','tuesday','wednesday','thursday','friday','saturday','sunday') NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `room` varchar(50) DEFAULT NULL,
  `building` varchar(100) DEFAULT NULL,
  `semester` int(11) NOT NULL,
  `year` int(11) NOT NULL,
  `status` enum('active','completed','cancelled') DEFAULT 'active',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Lịch học của sinh viên theo tuần';

--
-- Dumping data for table `course_schedules`
--

INSERT INTO `course_schedules` (`id`, `student_id`, `course_id`, `day_of_week`, `start_time`, `end_time`, `room`, `building`, `semester`, `year`, `status`, `created_at`, `updated_at`) VALUES
(35, 10, 5, 'monday', '13:30:00', '15:15:00', 'C301', 'Nhà C', 1, 2024, 'active', '2025-11-14 02:56:17', '2025-11-14 02:56:17'),
(36, 10, 6, 'tuesday', '09:30:00', '11:15:00', 'D102', 'Nhà D', 1, 2024, 'active', '2025-11-14 02:56:17', '2025-11-14 02:56:17'),
(37, 10, 9, 'tuesday', '13:30:00', '15:15:00', 'E202', 'Nhà E', 1, 2024, 'active', '2025-11-14 02:56:17', '2025-11-14 02:56:17'),
(38, 10, 7, 'wednesday', '07:30:00', '09:15:00', 'F103', 'Nhà F', 1, 2024, 'active', '2025-11-14 02:56:17', '2025-11-14 02:56:17'),
(39, 10, 10, 'friday', '09:30:00', '11:15:00', 'A104', 'Nhà A', 1, 2024, 'active', '2025-11-14 02:56:17', '2025-11-14 02:56:17'),
(54, 10, 5, 'monday', '13:30:00', '15:15:00', 'C301', 'Nhà C', 1, 2024, 'active', '2025-11-14 02:56:37', '2025-11-14 02:56:37'),
(55, 10, 6, 'tuesday', '09:30:00', '11:15:00', 'D102', 'Nhà D', 1, 2024, 'active', '2025-11-14 02:56:37', '2025-11-14 02:56:37'),
(56, 10, 9, 'tuesday', '13:30:00', '15:15:00', 'E202', 'Nhà E', 1, 2024, 'active', '2025-11-14 02:56:37', '2025-11-14 02:56:37'),
(57, 10, 7, 'wednesday', '07:30:00', '09:15:00', 'F103', 'Nhà F', 1, 2024, 'active', '2025-11-14 02:56:37', '2025-11-14 02:56:37'),
(58, 10, 10, 'friday', '09:30:00', '11:15:00', 'A104', 'Nhà A', 1, 2024, 'active', '2025-11-14 02:56:37', '2025-11-14 02:56:37'),
(73, 10, 5, 'monday', '13:30:00', '15:15:00', 'C301', 'Nhà C', 1, 2024, 'active', '2025-11-14 02:57:43', '2025-11-14 02:57:43'),
(74, 10, 6, 'tuesday', '09:30:00', '11:15:00', 'D102', 'Nhà D', 1, 2024, 'active', '2025-11-14 02:57:43', '2025-11-14 02:57:43'),
(75, 10, 9, 'tuesday', '13:30:00', '15:15:00', 'E202', 'Nhà E', 1, 2024, 'active', '2025-11-14 02:57:43', '2025-11-14 02:57:43'),
(76, 10, 7, 'wednesday', '07:30:00', '09:15:00', 'F103', 'Nhà F', 1, 2024, 'active', '2025-11-14 02:57:43', '2025-11-14 02:57:43'),
(77, 10, 10, 'friday', '09:30:00', '11:15:00', 'A104', 'Nhà A', 1, 2024, 'active', '2025-11-14 02:57:43', '2025-11-14 02:57:43'),
(83, 2, 1, 'monday', '07:30:00', '09:15:00', 'F101', 'Nhà F', 1, 2024, 'active', '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(84, 2, 2, 'monday', '13:30:00', '15:15:00', 'A102', 'Nhà A', 1, 2024, 'active', '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(85, 2, 9, 'tuesday', '07:30:00', '09:15:00', 'B201', 'Nhà B', 1, 2024, 'active', '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(86, 2, 3, 'wednesday', '09:30:00', '11:15:00', 'C302', 'Nhà C', 1, 2024, 'active', '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(87, 2, 10, 'friday', '13:30:00', '15:15:00', 'D103', 'Nhà D', 1, 2024, 'active', '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(88, 9, 1, 'monday', '09:30:00', '11:15:00', 'E201', 'Nhà E', 1, 2024, 'active', '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(89, 9, 2, 'tuesday', '07:30:00', '09:15:00', 'F102', 'Nhà F', 1, 2024, 'active', '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(90, 9, 3, 'wednesday', '13:30:00', '15:15:00', 'A103', 'Nhà A', 1, 2024, 'active', '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(91, 9, 4, 'thursday', '07:30:00', '09:15:00', 'B203', 'Nhà B', 1, 2024, 'active', '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(92, 10, 5, 'monday', '13:30:00', '15:15:00', 'C301', 'Nhà C', 1, 2024, 'active', '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(93, 10, 6, 'tuesday', '09:30:00', '11:15:00', 'D102', 'Nhà D', 1, 2024, 'active', '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(94, 10, 9, 'tuesday', '13:30:00', '15:15:00', 'E202', 'Nhà E', 1, 2024, 'active', '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(95, 10, 7, 'wednesday', '07:30:00', '09:15:00', 'F103', 'Nhà F', 1, 2024, 'active', '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(96, 10, 10, 'friday', '09:30:00', '11:15:00', 'A104', 'Nhà A', 1, 2024, 'active', '2025-11-14 02:58:38', '2025-11-14 02:58:38'),
(121, 1, 1, 'tuesday', '07:30:00', '09:30:00', 'A101', 'Tòa A', 1, 2024, 'active', '2025-11-14 18:54:41', '2025-11-14 18:54:41'),
(122, 1, 1, 'thursday', '07:30:00', '09:30:00', 'A101', 'Tòa A', 1, 2024, 'active', '2025-11-14 18:54:41', '2025-11-14 18:54:41'),
(123, 1, 2, 'wednesday', '09:45:00', '11:45:00', 'B205', 'Tòa B', 1, 2024, 'active', '2025-11-14 18:54:41', '2025-11-14 18:54:41'),
(124, 1, 2, 'friday', '09:45:00', '11:45:00', 'B205', 'Tòa B', 1, 2024, 'active', '2025-11-14 18:54:41', '2025-11-14 18:54:41'),
(125, 1, 3, 'tuesday', '13:00:00', '15:00:00', 'C301', 'Tòa C', 1, 2024, 'active', '2025-11-14 18:54:41', '2025-11-14 18:54:41'),
(126, 1, 3, 'thursday', '13:00:00', '15:00:00', 'C301', 'Tòa C', 1, 2024, 'active', '2025-11-14 18:54:41', '2025-11-14 18:54:41'),
(127, 1, 4, 'wednesday', '13:00:00', '14:30:00', 'D102', 'Tòa D', 1, 2024, 'active', '2025-11-14 18:54:41', '2025-11-14 18:54:41'),
(128, 1, 5, 'saturday', '07:00:00', '08:30:00', 'Sân vận động', 'Khu thể thao', 1, 2024, 'active', '2025-11-14 18:54:41', '2025-11-14 18:54:41'),
(129, 12, 33, 'monday', '07:00:00', '09:30:00', 'A101', 'Nhà A', 1, 2024, 'active', '2025-11-16 12:50:31', '2025-11-16 12:50:31'),
(130, 12, 34, 'monday', '13:00:00', '15:00:00', 'B203', 'Nhà B', 1, 2024, 'active', '2025-11-16 12:50:31', '2025-11-16 12:50:31'),
(131, 12, 35, 'tuesday', '09:45:00', '11:45:00', 'C304', 'Nhà C', 1, 2024, 'active', '2025-11-16 12:50:31', '2025-11-16 12:50:31'),
(132, 12, 33, 'wednesday', '07:00:00', '09:30:00', 'A101', 'Nhà A', 1, 2024, 'active', '2025-11-16 12:50:31', '2025-11-16 12:50:31'),
(133, 12, 36, 'wednesday', '13:00:00', '14:30:00', 'Lab 01', 'Phòng máy', 1, 2024, 'active', '2025-11-16 12:50:31', '2025-11-16 12:50:31'),
(134, 12, 35, 'thursday', '09:45:00', '11:45:00', 'C304', 'Nhà C', 1, 2024, 'active', '2025-11-16 12:50:31', '2025-11-16 12:50:31'),
(135, 12, 37, 'thursday', '14:00:00', '16:00:00', 'Sân TD', 'Sân thể dục', 1, 2024, 'active', '2025-11-16 12:50:31', '2025-11-16 12:50:31'),
(136, 12, 34, 'friday', '07:00:00', '09:00:00', 'B203', 'Nhà B', 1, 2024, 'active', '2025-11-16 12:50:31', '2025-11-16 12:50:31'),
(137, 12, 36, 'friday', '13:00:00', '14:30:00', 'Lab 01', 'Phòng máy', 1, 2024, 'active', '2025-11-16 12:50:31', '2025-11-16 12:50:31'),
(138, 12, 37, 'sunday', '07:00:00', '09:00:00', 'Sân TD', 'Sân thể dục', 1, 2024, 'active', '2025-11-16 12:50:31', '2025-11-16 12:50:31'),
(139, 1, 5, 'monday', '07:00:00', '09:30:00', 'A101', 'Nhà A', 1, 2024, 'active', '2025-11-16 13:18:18', '2025-11-16 13:18:18'),
(140, 1, 7, 'tuesday', '09:45:00', '11:45:00', 'C304', 'Nhà C', 1, 2024, 'active', '2025-11-16 13:18:18', '2025-11-16 13:18:18'),
(141, 1, 7, 'friday', '13:00:00', '14:30:00', 'C101', 'Nhà C', 1, 2024, 'active', '2025-11-16 13:18:18', '2025-11-16 13:18:18'),
(142, 1, 4, 'friday', '07:00:00', '09:00:00', 'A201', 'Nhà A', 1, 2024, 'active', '2025-11-16 13:18:18', '2025-11-16 13:18:18'),
(143, 1, 10, 'monday', '13:00:00', '15:00:00', 'B203', 'Nhà B', 1, 2024, 'active', '2025-11-16 13:18:18', '2025-11-16 13:18:18'),
(144, 2, 9, 'friday', '07:00:00', '09:00:00', 'A201', 'Nhà A', 1, 2024, 'active', '2025-11-16 13:18:18', '2025-11-16 13:18:18'),
(145, 2, 3, 'monday', '07:00:00', '09:30:00', 'A101', 'Nhà A', 1, 2024, 'active', '2025-11-16 13:18:18', '2025-11-16 13:18:18'),
(146, 2, 4, 'tuesday', '09:45:00', '11:45:00', 'C304', 'Nhà C', 1, 2024, 'active', '2025-11-16 13:18:18', '2025-11-16 13:18:18'),
(147, 2, 4, 'friday', '13:00:00', '14:30:00', 'C101', 'Nhà C', 1, 2024, 'active', '2025-11-16 13:18:18', '2025-11-16 13:18:18'),
(148, 2, 4, 'thursday', '13:00:00', '15:00:00', 'B201', 'Nhà B', 1, 2024, 'active', '2025-11-16 13:18:18', '2025-11-16 13:18:18'),
(149, 2, 10, 'monday', '13:00:00', '15:00:00', 'B203', 'Nhà B', 1, 2024, 'active', '2025-11-16 13:18:18', '2025-11-16 13:18:18'),
(150, 2, 9, 'wednesday', '07:00:00', '09:30:00', 'A102', 'Nhà A', 1, 2024, 'active', '2025-11-16 13:18:18', '2025-11-16 13:18:18'),
(151, 2, 7, 'wednesday', '15:00:00', '17:00:00', 'Lab 02', 'Phòng máy', 1, 2024, 'active', '2025-11-16 13:18:18', '2025-11-16 13:18:18'),
(152, 4, 7, 'friday', '13:00:00', '14:30:00', 'C101', 'Nhà C', 1, 2024, 'active', '2025-11-16 13:18:18', '2025-11-16 13:18:18'),
(153, 4, 5, 'monday', '07:00:00', '09:30:00', 'A101', 'Nhà A', 1, 2024, 'active', '2025-11-16 13:18:18', '2025-11-16 13:18:18'),
(154, 4, 9, 'monday', '13:00:00', '15:00:00', 'B203', 'Nhà B', 1, 2024, 'active', '2025-11-16 13:18:18', '2025-11-16 13:18:18'),
(155, 4, 10, 'wednesday', '07:00:00', '09:30:00', 'A102', 'Nhà A', 1, 2024, 'active', '2025-11-16 13:18:18', '2025-11-16 13:18:18'),
(156, 4, 6, 'thursday', '13:00:00', '15:00:00', 'B201', 'Nhà B', 1, 2024, 'active', '2025-11-16 13:18:18', '2025-11-16 13:18:18'),
(157, 4, 3, 'friday', '07:00:00', '09:00:00', 'A201', 'Nhà A', 1, 2024, 'active', '2025-11-16 13:18:18', '2025-11-16 13:18:18'),
(158, 8, 5, 'friday', '07:00:00', '09:00:00', 'A201', 'Nhà A', 1, 2024, 'active', '2025-11-16 13:18:18', '2025-11-16 13:18:18'),
(159, 8, 1, 'wednesday', '15:00:00', '17:00:00', 'Lab 02', 'Phòng máy', 1, 2024, 'active', '2025-11-16 13:18:18', '2025-11-16 13:18:18'),
(160, 8, 5, 'monday', '13:00:00', '15:00:00', 'B203', 'Nhà B', 1, 2024, 'active', '2025-11-16 13:18:18', '2025-11-16 13:18:18'),
(161, 8, 10, 'friday', '13:00:00', '14:30:00', 'C101', 'Nhà C', 1, 2024, 'active', '2025-11-16 13:18:18', '2025-11-16 13:18:18'),
(162, 8, 8, 'wednesday', '07:00:00', '09:30:00', 'A102', 'Nhà A', 1, 2024, 'active', '2025-11-16 13:18:18', '2025-11-16 13:18:18'),
(163, 8, 8, 'tuesday', '09:45:00', '11:45:00', 'C304', 'Nhà C', 1, 2024, 'active', '2025-11-16 13:18:18', '2025-11-16 13:18:18'),
(164, 9, 2, 'wednesday', '15:00:00', '17:00:00', 'Lab 02', 'Phòng máy', 1, 2024, 'active', '2025-11-16 13:18:18', '2025-11-16 13:18:18'),
(165, 9, 2, 'monday', '07:00:00', '09:30:00', 'A101', 'Nhà A', 1, 2024, 'active', '2025-11-16 13:18:18', '2025-11-16 13:18:18'),
(166, 9, 10, 'friday', '13:00:00', '14:30:00', 'C101', 'Nhà C', 1, 2024, 'active', '2025-11-16 13:18:18', '2025-11-16 13:18:18'),
(167, 9, 10, 'thursday', '13:00:00', '15:00:00', 'B201', 'Nhà B', 1, 2024, 'active', '2025-11-16 13:18:18', '2025-11-16 13:18:18'),
(168, 9, 7, 'tuesday', '09:45:00', '11:45:00', 'C304', 'Nhà C', 1, 2024, 'active', '2025-11-16 13:18:18', '2025-11-16 13:18:18'),
(169, 9, 3, 'wednesday', '07:00:00', '09:30:00', 'A102', 'Nhà A', 1, 2024, 'active', '2025-11-16 13:18:18', '2025-11-16 13:18:18'),
(170, 9, 7, 'monday', '13:00:00', '15:00:00', 'B203', 'Nhà B', 1, 2024, 'active', '2025-11-16 13:18:18', '2025-11-16 13:18:18');

-- --------------------------------------------------------

--
-- Table structure for table `enrollments`
--

CREATE TABLE `enrollments` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `course_id` int(11) NOT NULL,
  `semester` varchar(20) NOT NULL COMMENT 'HK1, HK2, HK3',
  `academic_year` int(11) NOT NULL COMMENT 'Năm học: 2024, 2025...',
  `enrollment_date` date NOT NULL,
  `status` enum('enrolled','dropped','completed','failed') DEFAULT 'enrolled',
  `midterm_score` decimal(5,2) DEFAULT NULL,
  `final_score` decimal(5,2) DEFAULT NULL,
  `total_score` decimal(5,2) DEFAULT NULL,
  `grade` varchar(2) DEFAULT NULL COMMENT 'A+, A, B+, B, C+, C, D+, D, F',
  `notes` text DEFAULT NULL,
  `attempts` int(11) NOT NULL DEFAULT 1 COMMENT 'Số lần học môn này (1 = lần đầu, 2+ = học lại)',
  `is_retake` tinyint(1) NOT NULL DEFAULT 0 COMMENT 'TRUE nếu đây là lần học lại',
  `previous_enrollment_id` int(11) DEFAULT NULL COMMENT 'ID của enrollment trước đó nếu là học lại',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `enrollments`
--

INSERT INTO `enrollments` (`id`, `student_id`, `course_id`, `semester`, `academic_year`, `enrollment_date`, `status`, `midterm_score`, `final_score`, `total_score`, `grade`, `notes`, `attempts`, `is_retake`, `previous_enrollment_id`, `created_at`, `updated_at`) VALUES
(1, 11, 1, 'HK1/2024', 2024, '2024-09-01', 'enrolled', NULL, NULL, NULL, NULL, NULL, 1, 0, NULL, '2025-11-17 05:39:59', '2025-11-17 05:39:59'),
(2, 11, 2, 'HK1/2024', 2024, '2024-09-01', 'enrolled', NULL, NULL, NULL, NULL, NULL, 1, 0, NULL, '2025-11-17 05:39:59', '2025-11-17 05:39:59'),
(3, 11, 3, 'HK1/2024', 2024, '2024-09-01', 'enrolled', NULL, NULL, NULL, NULL, NULL, 1, 0, NULL, '2025-11-17 05:39:59', '2025-11-17 05:39:59'),
(4, 11, 4, 'HK1/2024', 2024, '2024-09-01', 'enrolled', NULL, NULL, NULL, NULL, NULL, 1, 0, NULL, '2025-11-17 05:39:59', '2025-11-17 05:39:59'),
(5, 11, 5, 'HK2/2023', 2023, '2024-02-01', 'completed', NULL, NULL, NULL, NULL, NULL, 1, 0, NULL, '2025-11-17 05:39:59', '2025-11-17 05:39:59');

-- --------------------------------------------------------

--
-- Table structure for table `events`
--

CREATE TABLE `events` (
  `id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL COMMENT 'Tên sự kiện',
  `description` text DEFAULT NULL COMMENT 'Mô tả chi tiết',
  `category` enum('workshop','seminar','competition','career_fair','cultural','sports','volunteer','orientation') NOT NULL DEFAULT 'seminar',
  `organizer` varchar(255) DEFAULT NULL COMMENT 'Đơn vị tổ chức',
  `speaker` varchar(255) DEFAULT NULL COMMENT 'Diễn giả/Khách mời',
  `location` varchar(255) NOT NULL COMMENT 'Địa điểm tổ chức',
  `event_date` date NOT NULL COMMENT 'Ngày tổ chức',
  `start_time` time NOT NULL COMMENT 'Giờ bắt đầu',
  `end_time` time DEFAULT NULL COMMENT 'Giờ kết thúc',
  `max_participants` int(11) DEFAULT NULL COMMENT 'Số lượng tối đa',
  `current_participants` int(11) NOT NULL DEFAULT 0 COMMENT 'Số người đã đăng ký',
  `registration_deadline` datetime DEFAULT NULL COMMENT 'Hạn đăng ký',
  `status` enum('upcoming','ongoing','completed','cancelled') DEFAULT 'upcoming' COMMENT 'Trạng thái sự kiện',
  `is_registration_required` tinyint(1) DEFAULT 1 COMMENT 'Yêu cầu đăng ký',
  `image_url` varchar(500) DEFAULT NULL COMMENT 'Ảnh poster sự kiện',
  `benefits` text DEFAULT NULL COMMENT 'Quyền lợi/Lợi ích (JSON array)',
  `requirements` text DEFAULT NULL COMMENT 'Yêu cầu tham gia',
  `contact_email` varchar(255) DEFAULT NULL,
  `contact_phone` varchar(20) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `events`
--

INSERT INTO `events` (`id`, `title`, `description`, `category`, `organizer`, `speaker`, `location`, `event_date`, `start_time`, `end_time`, `max_participants`, `current_participants`, `registration_deadline`, `status`, `is_registration_required`, `image_url`, `benefits`, `requirements`, `contact_email`, `contact_phone`, `created_at`, `updated_at`) VALUES
(9, 'Workshop: CV Writing & Interview Skills', 'Trang bị kỹ năng viết CV chuyên nghiệp và phỏng vấn thành công. Diễn giả từ các công ty hàng đầu sẽ hướng dẫn chi tiết và giải đáp thắc mắc.', 'workshop', 'Phòng Công tác sinh viên', 'Mr. Nguyễn Văn A - HR Manager FPT Software', 'Hội trường A - Tòa nhà Quản trị', '2025-11-18', '14:00:00', '16:30:00', 100, 68, '2025-11-17 16:57:53', 'upcoming', 1, NULL, '[\"Nhận chứng nhận tham dự\",\"Tài liệu workshop chi tiết\",\"Cơ hội networking với HR các công ty\"]', 'Sinh viên năm 3, năm 4 hoặc chuẩn bị tốt nghiệp', 'sinhvien@ntt.edu.vn', '0123456789', '2025-11-17 04:57:53', '2025-11-17 05:18:36'),
(10, 'Hội thảo: Artificial Intelligence trong Y tế', 'Tìm hiểu ứng dụng AI, Machine Learning trong chẩn đoán bệnh, y học cá nhân hóa và nghiên cứu y khoa.', 'seminar', 'Khoa Y - Khoa Công nghệ thông tin', 'TS. Trần Thị B - Chuyên gia AI y tế', 'Phòng Hội thảo 301 - Tòa Y', '2025-11-22', '09:00:00', '11:30:00', 80, 45, '2025-11-20 04:57:53', 'upcoming', 1, NULL, '[\"Chứng nhận tham dự\",\"Slide bài giảng\",\"Tài liệu tham khảo\"]', 'Sinh viên Y khoa hoặc CNTT quan tâm AI', 'khoa.y@ntt.edu.vn', NULL, '2025-11-17 04:57:53', '2025-11-17 04:57:53'),
(11, 'Ngày hội việc làm NTT 2024', 'Gặp gỡ 50+ doanh nghiệp hàng đầu, cơ hội phỏng vấn trực tiếp, tìm việc làm part-time và full-time.', 'career_fair', 'Trung tâm Hỗ trợ sinh viên và Việc làm', NULL, 'Sân vận động NTT', '2025-11-27', '08:00:00', '17:00:00', NULL, 235, '2025-11-24 04:57:53', 'upcoming', 1, NULL, '[\"Phỏng vấn trực tiếp với nhà tuyển dụng\",\"Nhận quà tặng từ doanh nghiệp\",\"Tư vấn nghề nghiệp miễn phí\"]', NULL, 'career@ntt.edu.vn', '0987654321', '2025-11-17 04:57:53', '2025-11-17 05:18:31'),
(12, 'Cuộc thi Hackathon NTT 2024', '24 giờ coding marathon - Giải quyết thách thức thực tế từ doanh nghiệp. Giải thưởng tổng 50 triệu VNĐ.', 'competition', 'Khoa Công nghệ thông tin', 'Các mentor từ Google, Microsoft, FPT', 'LAB 401-405 - Tòa CNTT', '2025-12-01', '08:00:00', '08:00:00', 60, 60, '2025-11-22 04:57:53', 'upcoming', 1, NULL, '[\"Giải nhất: 20 triệu VNĐ\",\"Giải nhì: 15 triệu VNĐ\",\"Giải ba: 10 triệu VNĐ\",\"Chứng nhận tham dự\",\"Cơ hội thực tập tại doanh nghiệp\"]', 'Team 3-5 sinh viên, có kỹ năng lập trình', 'hackathon@ntt.edu.vn', NULL, '2025-11-17 04:57:53', '2025-11-17 04:57:53'),
(13, 'Đêm nhạc \"Sinh viên với dân ca\"', 'Chương trình văn nghệ truyền thống kết hợp hiện đại, thể hiện tài năng sinh viên NTT.', 'cultural', 'Đoàn thanh niên - Hội sinh viên', NULL, 'Nhà văn hóa sinh viên', '2025-12-07', '18:30:00', '21:00:00', 300, 156, NULL, 'upcoming', 0, NULL, '[\"Miễn phí vào cửa\",\"Phần quà may mắn\",\"Buffet miễn phí\"]', NULL, 'doantn@ntt.edu.vn', NULL, '2025-11-17 04:57:53', '2025-11-17 04:57:53'),
(14, 'Giải bóng đá Sinh viên NTT Cup 2024', 'Giải đấu bóng đá giao hữu giữa các khoa, thể hiện tinh thần đoàn kết và thể thao.', 'sports', 'Câu lạc bộ Thể thao NTT', NULL, 'Sân bóng NTT', '2025-12-12', '07:00:00', '12:00:00', 200, 145, '2025-12-02 04:57:53', 'upcoming', 1, NULL, '[\"Cúp vô địch\",\"Giải cá nhân: Vua phá lưới, Thủ môn xuất sắc\",\"Áo đấu miễn phí\"]', 'Team 7-12 thành viên, khỏe mạnh', 'sports@ntt.edu.vn', NULL, '2025-11-17 04:57:53', '2025-11-17 06:30:48'),
(15, 'Chiến dịch \"Mùa hè xanh 2025\"', 'Hoạt động tình nguyện tại vùng cao: Dạy học, khám bệnh, xây nhà tình thương.', 'volunteer', 'Đoàn thanh niên NTT', NULL, 'Huyện A - Tỉnh Sơn La', '2025-12-17', '06:00:00', '18:00:00', 50, 28, '2025-12-07 04:57:53', 'upcoming', 1, NULL, '[\"Chứng nhận hoạt động tình nguyện\",\"Chi phí đi lại, ăn ở được hỗ trợ\",\"Kinh nghiệm xã hội quý báu\"]', 'Sinh viên khỏe mạnh, có tinh thần tình nguyện', 'volunteer@ntt.edu.vn', NULL, '2025-11-17 04:57:53', '2025-11-17 04:57:53'),
(16, 'Định hướng nghề nghiệp: Con đường Data Science', 'Tư vấn lộ trình học tập, kỹ năng cần thiết và cơ hội việc làm trong lĩnh vực Data Science.', 'orientation', 'Khoa Công nghệ thông tin', 'Mr. Lê Văn C - Lead Data Scientist Viettel', 'Phòng 201 - Tòa CNTT', '2025-12-22', '15:00:00', '17:00:00', 120, 34, '2025-12-17 04:57:53', 'upcoming', 1, NULL, '[\"Roadmap học tập chi tiết\",\"Tài liệu khóa học online\",\"Q&A trực tiếp\"]', 'Sinh viên CNTT hoặc chuyên ngành liên quan', 'cntt@ntt.edu.vn', NULL, '2025-11-17 04:57:53', '2025-11-17 04:57:53');

-- --------------------------------------------------------

--
-- Table structure for table `event_registrations`
--

CREATE TABLE `event_registrations` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `event_id` int(11) NOT NULL,
  `registration_date` datetime NOT NULL,
  `status` enum('registered','attended','absent','cancelled') DEFAULT 'registered' COMMENT 'Trạng thái tham gia',
  `check_in_time` datetime DEFAULT NULL COMMENT 'Thời gian check-in',
  `notes` text DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `event_registrations`
--

INSERT INTO `event_registrations` (`id`, `student_id`, `event_id`, `registration_date`, `status`, `check_in_time`, `notes`, `created_at`, `updated_at`) VALUES
(1, 1, 11, '2025-11-17 05:18:31', 'registered', NULL, NULL, '2025-11-17 05:18:31', '2025-11-17 05:18:31'),
(2, 1, 9, '2025-11-17 05:18:36', 'registered', NULL, NULL, '2025-11-17 05:18:36', '2025-11-17 05:18:36'),
(3, 1, 14, '2025-11-17 06:30:48', 'registered', NULL, NULL, '2025-11-17 06:30:48', '2025-11-17 06:30:48');

-- --------------------------------------------------------

--
-- Table structure for table `exams`
--

CREATE TABLE `exams` (
  `id` int(11) NOT NULL,
  `course_id` int(11) NOT NULL,
  `exam_type` enum('midterm','final','practical','quiz','makeup') NOT NULL DEFAULT 'final',
  `exam_date` date NOT NULL,
  `exam_time` time NOT NULL,
  `duration` int(11) NOT NULL COMMENT 'Duration in minutes',
  `room` varchar(50) NOT NULL,
  `building` varchar(50) DEFAULT NULL,
  `max_students` int(11) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `status` enum('scheduled','completed','cancelled','postponed') DEFAULT 'scheduled',
  `semester` varchar(20) NOT NULL COMMENT 'e.g., HK1, HK2, HK3',
  `academic_year` int(11) NOT NULL COMMENT 'e.g., 2024',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `exams`
--

INSERT INTO `exams` (`id`, `course_id`, `exam_type`, `exam_date`, `exam_time`, `duration`, `room`, `building`, `max_students`, `notes`, `status`, `semester`, `academic_year`, `created_at`, `updated_at`) VALUES
(11, 9, 'final', '2025-12-12', '13:30:00', 90, 'A102', 'Nhà A', NULL, 'Thi cuối kỳ Kinh tế vi mô', 'scheduled', '1', 2024, '0000-00-00 00:00:00', '0000-00-00 00:00:00'),
(12, 10, 'final', '2025-12-13', '07:30:00', 120, 'F101', 'Nhà F', NULL, 'Thi cuối kỳ Quản trị học', 'scheduled', '1', 2024, '0000-00-00 00:00:00', '0000-00-00 00:00:00'),
(23, 1, 'midterm', '2025-11-17', '08:00:00', 90, 'A101', 'Tòa A', NULL, 'Exam happening TODAY - Test student should see this in \"Today\" section', 'scheduled', 'HK1', 2024, '2025-11-17 04:57:32', '2025-11-17 04:57:32'),
(24, 2, 'quiz', '2025-11-18', '10:00:00', 45, 'B202', 'Tòa B', NULL, 'URGENT - Tomorrow exam (daysUntil=1, isUrgent=true)', 'scheduled', 'HK1', 2024, '2025-11-17 04:57:32', '2025-11-17 04:57:32'),
(25, 3, 'practical', '2025-11-20', '14:00:00', 120, 'LAB301', 'Tòa C', NULL, 'URGENT - 3 days away (isUrgent=true)', 'scheduled', 'HK1', 2024, '2025-11-17 04:57:32', '2025-11-17 04:57:32'),
(26, 4, 'midterm', '2025-11-27', '08:00:00', 90, 'D401', 'Tòa D', NULL, 'CONFLICT - Same day as next exam (10 days away)', 'scheduled', 'HK1', 2024, '2025-11-17 04:57:32', '2025-11-17 04:57:32'),
(27, 5, 'final', '2025-11-27', '13:00:00', 120, 'E501', 'Tòa E', NULL, 'CONFLICT - Same day as previous exam (should trigger conflict warning)', 'scheduled', 'HK1', 2024, '2025-11-17 04:57:32', '2025-11-17 04:57:32'),
(28, 6, 'final', '2025-12-02', '08:00:00', 120, 'F601', 'Tòa F', NULL, 'UPCOMING - 15 days away (within 30-day window)', 'scheduled', 'HK1', 2024, '2025-11-17 04:57:32', '2025-11-17 04:57:32'),
(29, 7, 'final', '2025-12-12', '10:00:00', 120, 'G701', 'Tòa G', NULL, 'UPCOMING - 25 days away (near end of 30-day window)', 'scheduled', 'HK1', 2024, '2025-11-17 04:57:32', '2025-11-17 04:57:32'),
(30, 8, 'midterm', '2025-11-10', '08:00:00', 90, 'H801', 'Tòa H', NULL, 'PAST - Completed 7 days ago (should appear in \"Past\" section)', 'completed', 'HK1', 2024, '2025-11-17 04:57:32', '2025-11-17 04:57:32'),
(31, 1, 'final', '2026-02-15', '08:00:00', 120, 'A101', 'Tòa A', NULL, 'SEMESTER 2 - For semester filtering test (HK2)', 'scheduled', 'HK2', 2024, '2025-11-17 04:57:32', '2025-11-17 04:57:32'),
(32, 2, 'final', '2026-11-17', '10:00:00', 120, 'B202', 'Tòa B', NULL, 'NEXT YEAR - For academic year filtering test', 'scheduled', 'HK1', 2025, '2025-11-17 04:57:32', '2025-11-17 04:57:32');

-- --------------------------------------------------------

--
-- Table structure for table `exam_results`
--

CREATE TABLE `exam_results` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `exam_id` int(11) NOT NULL,
  `score` decimal(5,2) DEFAULT NULL,
  `status` enum('passed','failed','absent','pending') DEFAULT 'pending',
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Kết quả thi của sinh viên';

-- --------------------------------------------------------

--
-- Table structure for table `facilities`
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
-- Dumping data for table `facilities`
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
-- Table structure for table `faculties`
--

CREATE TABLE `faculties` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `code` varchar(20) NOT NULL,
  `description` text DEFAULT NULL,
  `dean_name` varchar(100) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `office_location` varchar(200) DEFAULT NULL,
  `website` varchar(200) DEFAULT NULL,
  `status` enum('active','inactive') DEFAULT 'active',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `faculties`
--

INSERT INTO `faculties` (`id`, `name`, `code`, `description`, `dean_name`, `email`, `phone`, `office_location`, `website`, `status`, `created_at`, `updated_at`) VALUES
(1, 'Khoa Công nghệ Thông tin', 'CNTT', 'Khoa đào tạo các chuyên ngành Công nghệ thông tin, An toàn thông tin, Khoa học dữ liệu, Trí tuệ nhân tạo với chương trình đào tạo chất lượng cao theo chuẩn quốc tế.', 'PGS.TS. Nguyễn Văn A', 'cntt@ntt.edu.vn', '0283123456', 'Cơ sở A, Tầng 3, Phòng 301', 'https://fit.ntt.edu.vn', 'active', '2025-11-11 17:03:11', '2025-11-11 17:03:11'),
(2, 'Khoa Kinh tế', 'KTE', 'Khoa đào tạo các chuyên ngành Kinh tế, Tài chính, Ngân hàng, Kế toán với đội ngũ giảng viên giàu kinh nghiệm thực tiễn.', 'TS. Trần Thị B', 'kinhtế@ntt.edu.vn', '0283123457', 'Cơ sở B, Tầng 2, Phòng 201', 'https://economics.ntt.edu.vn', 'active', '2025-11-11 17:03:11', '2025-11-11 17:03:11'),
(3, 'Khoa Quản trị Kinh doanh', 'QTKD', 'Khoa đào tạo Quản trị kinh doanh, Marketing, Quản trị nhân lực, Logistics với phương pháp giảng dạy hiện đại tích hợp thực tế doanh nghiệp.', 'TS. Lê Văn C', 'qtkd@ntt.edu.vn', '0283123458', 'Cơ sở A, Tầng 5, Phòng 501', 'https://business.ntt.edu.vn', 'active', '2025-11-11 17:03:11', '2025-11-11 17:03:11'),
(4, 'Khoa Ngoại ngữ', 'NN', 'Khoa đào tạo các ngôn ngữ: Tiếng Anh, Tiếng Trung, Tiếng Nhật, Tiếng Hàn với cơ sở vật chất phòng lab hiện đại và giảng viên bản ngữ.', 'ThS. Phạm Thị D', 'ngoaingu@ntt.edu.vn', '0283123459', 'Cơ sở C, Tầng 1, Phòng 101', 'https://languages.ntt.edu.vn', 'active', '2025-11-11 17:03:11', '2025-11-11 17:03:11'),
(5, 'Khoa Kỹ thuật', 'KTH', 'Khoa đào tạo các ngành Cơ khí, Điện - Điện tử, Tự động hóa, Xây dựng với phòng thí nghiệm và xưởng thực hành tiêu chuẩn.', 'TS. Hoàng Văn E', 'kythuat@ntt.edu.vn', '0283123460', 'Cơ sở D, Tầng 2, Phòng 201', 'https://engineering.ntt.edu.vn', 'active', '2025-11-11 17:03:11', '2025-11-11 17:03:11'),
(6, 'Khoa Luật', 'LUAT', 'Khoa đào tạo Luật kinh tế, Luật dân sự, Luật hình sự, Luật quốc tế với đội ngũ giảng viên là các luật sư, thẩm phán, kiểm sát viên giàu kinh nghiệm.', 'PGS.TS. Võ Thị F', 'luat@ntt.edu.vn', '0283123461', 'Cơ sở B, Tầng 4, Phòng 401', 'https://law.ntt.edu.vn', 'active', '2025-11-11 17:03:11', '2025-11-11 17:03:11'),
(7, 'Khoa Y dược', 'YD', 'Khoa Y dược đã tạm ngưng hoạt động từ năm 2020 do không đủ điều kiện theo quy định của Bộ Y tế.', 'TS. Đặng Văn G', 'yd@ntt.edu.vn', '0283123462', 'Cơ sở E, Tầng 1', NULL, 'active', '2025-11-11 17:03:11', '2025-11-11 13:04:14'),
(8, 'Khoa Du lịch và Khách sạn', 'DLKS', 'Khoa đào tạo Quản trị Du lịch, Quản trị Khách sạn với cơ sở thực hành mô phỏng khách sạn và nhà hàng thực tế.', 'ThS. Nguyễn Thị H', 'dulich@ntt.edu.vn', '0283123463', 'Cơ sở C, Tầng 3, Phòng 301', 'https://tourism.ntt.edu.vn', 'active', '2025-11-11 17:03:11', '2025-11-11 17:03:11');

-- --------------------------------------------------------

--
-- Table structure for table `faqs`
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
-- Table structure for table `instructors`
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
-- Table structure for table `leaders`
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
-- Dumping data for table `leaders`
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
-- Table structure for table `library_resources`
--

CREATE TABLE `library_resources` (
  `id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL COMMENT 'Tên tài liệu',
  `description` text DEFAULT NULL COMMENT 'Mô tả tài liệu',
  `category` enum('course_material','exam','video','ebook','lab_manual') NOT NULL DEFAULT 'course_material' COMMENT 'Loại tài liệu',
  `file_type` varchar(20) NOT NULL COMMENT 'Định dạng file (pdf, docx, mp4...)',
  `file_url` varchar(500) NOT NULL COMMENT 'Đường dẫn file',
  `file_size` bigint(20) NOT NULL DEFAULT 0 COMMENT 'Kích thước file (bytes)',
  `course_code` varchar(20) DEFAULT NULL COMMENT 'Mã môn học liên quan',
  `course_name` varchar(255) DEFAULT NULL COMMENT 'Tên môn học',
  `semester` varchar(20) DEFAULT NULL COMMENT 'Kỳ học (HK1, HK2...)',
  `upload_date` datetime NOT NULL COMMENT 'Ngày upload',
  `download_count` int(11) NOT NULL DEFAULT 0 COMMENT 'Số lượt tải xuống',
  `tags` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL COMMENT 'Tags (array JSON)' CHECK (json_valid(`tags`)),
  `uploaded_by` int(11) DEFAULT NULL COMMENT 'ID người upload (admin/giảng viên)',
  `is_active` tinyint(1) NOT NULL DEFAULT 1 COMMENT 'Trạng thái hoạt động',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `majors`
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
-- Dumping data for table `majors`
--

INSERT INTO `majors` (`id`, `faculty_id`, `name`, `code`, `description`, `duration`, `degree_type`, `status`, `created_at`, `updated_at`) VALUES
(51, NULL, 'Quản trị kinh doanh - Kinh doanh Tổng hợp - Kinh doanh Bất động sản - Kinh doanh Thương mại', '7340101', 'Quản trị kinh doanh - Kinh doanh Tổng hợp - Kinh doanh Bất động sản - Kinh doanh Thương mại', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(52, NULL, 'Quản trị kinh doanh (Chuẩn quốc tế)', '7340101_QT', 'Ngành Quản trị kinh doanh (Chuẩn quốc tế)', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(53, NULL, 'Quản trị kinh doanh dược mỹ phẩm và thực phẩm', '7340101_KDTP', 'Ngành Quản trị kinh doanh dược mỹ phẩm và thực phẩm', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(54, NULL, 'Kinh doanh sáng tạo', '7340101_KDST', 'Ngành Kinh doanh sáng tạo', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(55, NULL, 'Quản trị doanh nghiệp và công nghệ', '7340101_DNCN', 'Ngành Quản trị doanh nghiệp và công nghệ', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(56, NULL, 'Quản trị nhân lực', '7340404', 'Ngành Quản trị nhân lực', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(57, NULL, 'Marketing', '7340115', 'Ngành Marketing', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(58, NULL, 'Marketing Số và Truyền thông Xã hội', '7340115_DM', 'Ngành Marketing Số và Truyền thông Xã hội', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(59, NULL, 'Kinh doanh quốc tế', '7340120', 'Ngành Kinh doanh quốc tế', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(60, NULL, 'Thương mại điện tử', '7340122', 'Ngành Thương mại điện tử', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(61, NULL, 'Thương mại điện tử (Chuẩn quốc tế)', '7340122_QT', 'Ngành Thương mại điện tử (Chuẩn quốc tế)', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(62, NULL, 'Tài chính - Ngân hàng - Công nghệ tài chính', '7340201', 'Ngành Tài chính - Ngân hàng - Công nghệ tài chính', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(63, NULL, 'Kế toán', '7340301', 'Ngành Kế toán', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(64, NULL, 'Kế toán (Chuẩn quốc tế)', '7340301_QT', 'Ngành Kế toán (Chuẩn quốc tế)', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(65, NULL, 'Luật - Luật hành chính - Luật dân sự - Luật hình sự', '7380101', 'Luật - Luật hành chính - Luật dân sự - Luật hình sự', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(66, NULL, 'Luật kinh tế', '7380107', 'Ngành Luật kinh tế', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(67, NULL, 'Luật kinh tế (Chuẩn quốc tế)', '7380107_QT', 'Ngành Luật kinh tế (Chuẩn quốc tế)', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(68, NULL, 'Kinh tế số - Kinh doanh số', '7310109', 'Ngành Kinh tế số - Kinh doanh số', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(69, NULL, 'Công nghệ sinh học - CNSH y dược và động vật - Nông nghiệp Công nghệ cao - Quản trị công nghệ sinh h', '7420201', 'Công nghệ sinh học - CNSH y dược và động vật - Nông nghiệp Công nghệ cao - Quản trị công nghệ sinh học', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(70, NULL, 'Khoa học y sinh - Khoa học y sinh trong sức khỏe - Khoa học y sinh trong thẩm mỹ', '7420204', 'Khoa học y sinh - Khoa học y sinh trong sức khỏe - Khoa học y sinh trong thẩm mỹ', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(71, NULL, 'Mạng máy tính và truyền thông dữ liệu - Công nghệ kỹ thuật mạng - Quản trị hệ thống mạng - An ninh m', '7480102', 'Mạng máy tính và truyền thông dữ liệu - Công nghệ kỹ thuật mạng - Quản trị hệ thống mạng - An ninh mạng', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(72, NULL, 'Kỹ thuật phần mềm - Công nghệ kỹ thuật phần mềm - Quản trị dự án phần mềm - Thực tế ảo và Lập trình ', '7480103', 'Kỹ thuật phần mềm - Công nghệ kỹ thuật phần mềm - Quản trị dự án phần mềm - Thực tế ảo và Lập trình Games', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(73, NULL, 'Công nghệ thông tin - Khoa học máy tính - Hệ thống thông tin - Kỹ thuật Công nghệ thông tin', '7480201', 'Công nghệ thông tin - Khoa học máy tính - Hệ thống thông tin - Kỹ thuật Công nghệ thông tin', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(74, NULL, 'Công nghệ thông tin (Chuẩn quốc tế)', '7480201_QT', 'Ngành Công nghệ thông tin (Chuẩn quốc tế)', 4, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(75, NULL, 'Công nghệ và đổi mới sáng tạo', '7480201_CNST', 'Ngành Công nghệ và đổi mới sáng tạo', 4, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(76, NULL, 'CNTT và Dữ liệu Tài nguyên môi trường', '7480201_DLMT', 'Ngành CNTT và Dữ liệu Tài nguyên môi trường', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(77, NULL, 'Trí tuệ nhân tạo - Công nghệ Trí tuệ nhân tạo - Hệ thống thông minh - Thị giác máy tính', '7480107', 'Trí tuệ nhân tạo - Công nghệ Trí tuệ nhân tạo - Hệ thống thông minh - Thị giác máy tính', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(78, NULL, 'Khoa học dữ liệu - Công nghệ Khoa học dữ liệu - Dữ liệu tài nguyên môi trường - Quản lý và khai thác', '7460108', 'Khoa học dữ liệu - Công nghệ Khoa học dữ liệu - Dữ liệu tài nguyên môi trường - Quản lý và khai thác dữ liệu', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(79, NULL, 'Khoa học vật liệu - Vật liệu tiên tiến và Công nghệ nano', '7440122', 'Khoa học vật liệu - Vật liệu tiên tiến và Công nghệ nano', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(80, NULL, 'Kỹ thuật điện, điện tử', '751030101', 'Ngành Kỹ thuật điện, điện tử', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(81, NULL, 'Tự động hóa', '751030102', 'Ngành Tự động hóa', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(82, NULL, 'Công nghệ vi mạch bán dẫn', '751030103', 'Ngành Công nghệ vi mạch bán dẫn', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(83, NULL, 'Cơ điện tử', '751020301', 'Ngành Cơ điện tử', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(84, NULL, 'Robot và Trí tuệ nhân tạo', '751020302', 'Ngành Robot và Trí tuệ nhân tạo', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(85, NULL, 'Ngôn ngữ Anh - Phương pháp giảng dạy tiếng Anh - Biên phiên dịch - Tiếng Anh thương mại - Sư phạm mầ', '7220201', 'Ngôn ngữ Anh - Phương pháp giảng dạy tiếng Anh - Biên phiên dịch - Tiếng Anh thương mại - Sư phạm mầm non', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(86, NULL, 'Ngôn ngữ Trung Quốc', '7220204', 'Ngành Ngôn ngữ Trung Quốc', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(87, NULL, 'Tâm lý học - Tham vấn và trị liệu tâm lý - Tham vấn và quản trị nhân sự', '7310401', 'Tâm lý học - Tham vấn và trị liệu tâm lý - Tham vấn và quản trị nhân sự', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(88, NULL, 'Đông phương học - Hàn Quốc học - Nhật Bản học', '7310608', 'Ngành Đông phương học - Hàn Quốc học - Nhật Bản học', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(89, NULL, 'Truyền thông đa phương tiện - Kỹ thuật truyền thông đa phương tiện - Truyền thông doanh nghiệp - Sán', '7320104', 'Truyền thông đa phương tiện - Kỹ thuật truyền thông đa phương tiện - Truyền thông doanh nghiệp - Sáng tạo nội dung truyền thông số', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(90, NULL, 'Quan hệ công chúng', '7320108', 'Ngành Quan hệ công chúng', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(91, NULL, 'Du lịch - Quản lý du lịch - Hướng dẫn du lịch - Du lịch số', '7810101', 'Du lịch - Quản lý du lịch - Hướng dẫn du lịch - Du lịch số', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(92, NULL, 'Quản trị khách sạn', '7810201', 'Ngành Quản trị khách sạn', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(93, NULL, 'Quản trị khách sạn (Chuẩn quốc tế)', '7810201_QT', 'Ngành Quản trị khách sạn (Chuẩn quốc tế)', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(94, NULL, 'Quản trị nhà hàng và dịch vụ ăn uống', '7810202', 'Ngành Quản trị nhà hàng và dịch vụ ăn uống', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(95, NULL, 'Công nghệ giáo dục - Ứng dụng công nghệ vào giáo dục - Thiết kế và phát triển công nghệ giáo dục - Q', '7140103', 'Công nghệ giáo dục - Ứng dụng công nghệ vào giáo dục - Thiết kế và phát triển công nghệ giáo dục - Quản trị công nghệ giáo dục', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(96, NULL, 'Thanh nhạc', '7210205', 'Ngành Thanh nhạc', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(97, NULL, 'Piano', '7210208', 'Ngành Piano', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(98, NULL, 'Diễn viên kịch - điện ảnh truyền hình', '7210234', 'Ngành Diễn viên kịch - điện ảnh truyền hình', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(99, NULL, 'Thiết kế đồ họa', '7210403', 'Ngành Thiết kế đồ họa', 4, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(100, NULL, 'Thiết kế thời trang', '7210404', 'Ngành Thiết kế thời trang', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(101, NULL, 'Biên đạo múa', '7210243', 'Ngành Biên đạo múa', 3, 'bachelor', 'active', '2025-11-10 02:14:33', '2025-11-10 02:14:33'),
(102, NULL, 'Y khoa', '7720101', 'Ngành Y khoa', 6, 'bachelor', 'active', '2025-11-10 02:18:51', '2025-11-19 16:41:25'),
(103, NULL, 'Y học dự phòng', '7720110', 'Ngành Y học dự phòng', 6, 'bachelor', 'active', '2025-11-10 02:18:51', '2025-11-10 02:18:51'),
(104, NULL, 'Răng - Hàm - Mặt', '7720501', 'Ngành Răng - Hàm - Mặt', 6, 'bachelor', 'active', '2025-11-10 02:18:51', '2025-11-10 02:18:51'),
(105, NULL, 'Dược học (Quản lý và cung ứng thuốc / Sản xuất và phát triển thuốc / Dược lâm sàng)', '7720201', 'Dược học (Quản lý và cung ứng thuốc / Sản xuất và phát triển thuốc / Dược lâm sàng)', 5, 'bachelor', 'active', '2025-11-10 02:18:51', '2025-11-10 02:18:51'),
(106, NULL, 'Điều dưỡng (Điều dưỡng đa khoa / Hộ sinh / Gây mê hồi sức / Răng Hàm Mặt)', '772030101', 'Điều dưỡng (Điều dưỡng đa khoa / Hộ sinh / Gây mê hồi sức / Răng Hàm Mặt)', 4, 'bachelor', 'active', '2025-11-10 02:18:51', '2025-11-10 02:18:51'),
(107, NULL, 'Kỹ thuật xét nghiệm y học', '7720601', 'Ngành Kỹ thuật xét nghiệm y học', 4, 'bachelor', 'active', '2025-11-10 02:18:51', '2025-11-10 02:18:51'),
(108, NULL, 'Quản lý bệnh viện (Quản trị bệnh viện / Thư ký y khoa / Công tác xã hội bệnh viện / Marketing bệnh v', '7720802', 'Quản lý bệnh viện (Quản trị bệnh viện / Thư ký y khoa / Công tác xã hội bệnh viện / Marketing bệnh viện / Quản lý chất lượng bệnh viện)', 3, 'bachelor', 'active', '2025-11-10 02:18:51', '2025-11-10 02:18:51'),
(109, NULL, 'Kỹ thuật Phục hồi chức năng', '7720603', 'Ngành Kỹ thuật Phục hồi chức năng', 4, 'bachelor', 'active', '2025-11-10 02:18:51', '2025-11-10 02:18:51'),
(110, NULL, 'Y học cổ truyền', '7720115', 'Ngành Y học cổ truyền', 6, 'bachelor', 'active', '2025-11-10 02:18:51', '2025-11-11 12:45:56'),
(111, NULL, 'Thú y (Bệnh học Động vật / Dược Thú y / Thú y thủy sản / Thú cưng)', '7640101', 'Thú y (Bệnh học Động vật / Dược Thú y / Thú y thủy sản / Thú cưng)', 4, 'bachelor', 'active', '2025-11-10 02:18:51', '2025-11-11 12:45:56');

-- --------------------------------------------------------

--
-- Table structure for table `major_admission_methods`
--

CREATE TABLE `major_admission_methods` (
  `id` int(11) NOT NULL,
  `major_id` int(11) NOT NULL,
  `method_name` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `major_career_opportunities`
--

CREATE TABLE `major_career_opportunities` (
  `id` int(11) NOT NULL,
  `major_id` int(11) NOT NULL,
  `opportunity_description` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `major_specializations`
--

CREATE TABLE `major_specializations` (
  `id` int(11) NOT NULL,
  `major_id` int(11) NOT NULL,
  `specialization_name` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `news`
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `news`
--

INSERT INTO `news` (`id`, `title`, `slug`, `summary`, `content`, `category`, `author_id`, `image_url`, `status`, `published_at`, `views`, `created_at`, `updated_at`) VALUES
(1, 'Th??ng b??o l???ch ngh??? T???t Nguy??n ????n 2025', 'thong-bao-lich-nghi-tet-nguyen-dan-2025', 'Tr?????ng ?????i h???c Nguy???n T???t Th??nh th??ng b??o l???ch ngh??? T???t Nguy??n ????n ???t T??? 2025 v?? th???i gian tr??? l???i h???c t???p.', '<h2>K??nh g???i: To??n th??? sinh vi??n, gi???ng vi??n v?? c??n b??? nh??n vi??n</h2>\n<p>Nh?? tr?????ng th??ng b??o l???ch ngh??? T???t Nguy??n ????n ???t T??? 2025 nh?? sau:</p>\n<ul>\n<li><strong>Th???i gian ngh???:</strong> T??? 25/01/2025 ?????n 02/02/2025</li>\n<li><strong>Ng??y tr??? l???i h???c t???p:</strong> 03/02/2025</li>\n</ul>\n<p>M???i ho???t ?????ng h???c t???p v?? c??ng t??c s??? tr??? l???i b??nh th?????ng t??? ng??y 03/02/2025.</p>\n<p><em>Ban Gi??m hi???u k??nh ch??c to??n th??? c??n b???, gi???ng vi??n v?? sinh vi??n m???t n??m m???i an khang, th???nh v?????ng!</em></p>', 'announcement', 5, 'https://images.unsplash.com/photo-1548438294-1ad5d5f4f063?w=800', 'published', '2025-01-10 10:00:00', 235, '2025-11-11 22:10:49', '2025-11-14 16:58:21'),
(2, 'L???ch thi cu???i k??? h???c k??? I n??m h???c 2024-2025', 'lich-thi-cuoi-ky-hoc-ky-i-nam-hoc-2024-2025', 'Ph??ng ????o t???o c??ng b??? l???ch thi cu???i k??? h???c k??? I n??m h???c 2024-2025. Sinh vi??n vui l??ng xem chi ti???t v?? chu???n b???.', '<h2>L???ch thi cu???i k??? h???c k??? I - 2024/2025</h2>\n<p><strong>Th???i gian:</strong> T??? 15/01/2025 ?????n 25/01/2025</p>\n<h3>L??u ?? quan tr???ng:</h3>\n<ol>\n<li>Sinh vi??n ph???i c?? m???t tr?????c gi??? thi 30 ph??t</li>\n<li>Mang theo th??? sinh vi??n v?? CMND/CCCD</li>\n<li>Kh??ng mang t??i li???u, ??i???n tho???i v??o ph??ng thi</li>\n<li>Xem l???ch thi chi ti???t tr??n Portal sinh vi??n</li>\n</ol>\n<p>M???i th???c m???c li??n h???: <strong>Ph??ng ????o t???o - Email: daotao@ntt.edu.vn</strong></p>', 'announcement', 5, 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800', 'published', '2025-01-05 09:00:00', 567, '2025-11-11 22:10:49', '2025-11-11 22:10:49'),
(3, 'Th??ng b??o tuy???n sinh Th???c s?? n??m 2025', 'thong-bao-tuyen-sinh-thac-si-nam-2025', 'Tr?????ng ?????i h???c Nguy???n T???t Th??nh tri???n khai tuy???n sinh ch????ng tr??nh Th???c s?? n??m 2025. H???n ch??t n???p h??? s??: 30/03/2025.', '<h2>Tuy???n sinh Th???c s?? 2025</h2>\n<p>Nh?? tr?????ng th??ng b??o tuy???n sinh c??c ch????ng tr??nh Th???c s??:</p>\n<ul>\n<li>Th???c s?? Qu???n tr??? Kinh doanh (MBA)</li>\n<li>Th???c s?? C??ng ngh??? Th??ng tin</li>\n<li>Th???c s?? T??i ch??nh</li>\n<li>Th???c s?? Lu???t h???c</li>\n</ul>\n<h3>??i???u ki???n d??? tuy???n:</h3>\n<ul>\n<li>T???t nghi???p ?????i h???c (b???ng c??? nh??n ho???c t????ng ??????ng)</li>\n<li>IELTS 5.5 ho???c TOEIC 650 (n???u c??)</li>\n<li>C?? kinh nghi???m l??m vi???c (??u ti??n)</li>\n</ul>\n<p><strong>H???n n???p h??? s??:</strong> 30/03/2025</p>\n<p>Chi ti???t: <a href=\"https://ntt.edu.vn/tuyen-sinh\">ntt.edu.vn/tuyen-sinh</a></p>', 'admission', 5, 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800', 'published', '2025-01-08 14:00:00', 893, '2025-11-11 22:10:49', '2025-11-14 03:37:29'),
(4, 'H???i th???o Khoa h???c \"AI v?? T????ng lai Gi??o d???c\"', 'hoi-thao-khoa-hoc-ai-va-tuong-lai-giao-duc', 'Khoa C??ng ngh??? Th??ng tin t??? ch???c h???i th???o v??? ???ng d???ng AI trong gi??o d???c. Th???i gian: 20/01/2025 t???i H???i tr?????ng A.', '<h2>H???i th???o Khoa h???c: AI v?? T????ng lai Gi??o d???c</h2>\n<p><strong>Th???i gian:</strong> 8h00 - 12h00, Th??? S??u 20/01/2025</p>\n<p><strong>?????a ??i???m:</strong> H???i tr?????ng A - C?? s??? ??i???n Bi??n Ph???</p>\n<h3>N???i dung ch??nh:</h3>\n<ul>\n<li>T???ng quan v??? AI trong gi??o d???c</li>\n<li>Chatbot AI h??? tr??? sinh vi??n</li>\n<li>Machine Learning trong ????nh gi?? h???c t???p</li>\n<li>Demo s???n ph???m t??? sinh vi??n</li>\n</ul>\n<p><strong>Di???n gi???:</strong></p>\n<ul>\n<li>TS. Nguy???n V??n A - Tr?????ng khoa CNTT</li>\n<li>ThS. Tr???n Th??? B - Chuy??n gia AI</li>\n</ul>\n<p>????ng k?? tham d???: <a href=\"mailto:cntt@ntt.edu.vn\">cntt@ntt.edu.vn</a></p>', 'event', 5, 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800', 'published', '2025-01-15 10:00:00', 445, '2025-11-11 22:10:49', '2025-11-11 22:10:49'),
(5, 'Ng??y h???i Vi???c l??m 2025', 'ngay-hoi-viec-lam-2025', 'Tr?????ng ?????i h???c Nguy???n T???t Th??nh t??? ch???c Ng??y h???i Vi???c l??m v???i s??? tham gia c???a 50+ doanh nghi???p. Ng??y 25/01/2025.', '<h2>Ng??y h???i Vi???c l??m 2025 - K???t n???i Sinh vi??n & Doanh nghi???p</h2>\n<p><strong>Th???i gian:</strong> 8h00 - 17h00, Th??? B???y 25/01/2025</p>\n<p><strong>?????a ??i???m:</strong> S??n v???n ?????ng Tr?????ng ??H NTT</p>\n<h3>C??c doanh nghi???p tham gia:</h3>\n<ul>\n<li>FPT Software, Viettel, VNPT</li>\n<li>Sacombank, Vietcombank, BIDV</li>\n<li>Unilever, P&G, Coca-Cola</li>\n<li>V?? 40+ doanh nghi???p kh??c</li>\n</ul>\n<h3>Ho???t ?????ng:</h3>\n<ul>\n<li>Ph???ng v???n tr???c ti???p</li>\n<li>T?? v???n ngh??? nghi???p</li>\n<li>Workshop k??? n??ng</li>\n<li>Networking</li>\n</ul>\n<p><strong>Mi???n ph?? tham gia!</strong> Mang theo CV v?? h??? s?? xin vi???c.</p>', 'event', 5, 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=800', 'published', '2025-01-12 09:00:00', 678, '2025-11-11 22:10:49', '2025-11-11 22:10:49'),
(6, 'Gi???i b??ng ???? sinh vi??n NTT Cup 2025', 'giai-bong-da-sinh-vien-ntt-cup-2025', 'Kh???i tranh gi???i b??ng ???? sinh vi??n NTT Cup 2025 v???i 16 ?????i tham gia. Th???i gian: T??? 01/02 ?????n 15/02/2025.', '<h2>Gi???i b??ng ???? NTT Cup 2025</h2>\n<p>Sau th??nh c??ng c???a c??c m??a gi???i tr?????c, NTT Cup 2025 ch??nh th???c kh???i tranh!</p>\n<h3>Th??ng tin gi???i ?????u:</h3>\n<ul>\n<li><strong>Th???i gian:</strong> 01/02 - 15/02/2025</li>\n<li><strong>S??? ?????i:</strong> 16 ?????i ?????i di???n c??c khoa</li>\n<li><strong>H??nh th???c:</strong> ???? v??ng tr??n + Knockout</li>\n<li><strong>?????a ??i???m:</strong> S??n b??ng Tr?????ng ??H NTT</li>\n</ul>\n<h3>Gi???i th?????ng:</h3>\n<ul>\n<li>???? V?? ?????ch: 10 tri???u VN?? + Cup v??ng</li>\n<li>???? ?? qu??n: 5 tri???u VN??</li>\n<li>???? H???ng Ba: 3 tri???u VN??</li>\n<li>C???u th??? xu???t s???c nh???t, Vua ph?? l?????i</li>\n</ul>\n<p>????ng k?? ?????i: Li??n h??? ??o??n tr?????ng - 028.1234.5678</p>', 'event', 5, 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800', 'published', '2025-01-18 15:00:00', 321, '2025-11-11 22:10:49', '2025-11-11 22:10:49'),
(7, 'Sinh vi??n NTT ?????t gi???i Nh???t cu???c thi L???p tr??nh ACM ICPC 2024', 'sinh-vien-ntt-dat-giai-nhat-acm-icpc-2024', '?????i tuy???n Khoa CNTT xu???t s???c gi??nh gi???i Nh???t cu???c thi L???p tr??nh ACM ICPC khu v???c mi???n Nam 2024.', '<h2>Th??nh t??ch xu???t s???c c???a sinh vi??n NTT t???i ACM ICPC 2024</h2>\n<p>Ng??y 15/12/2024, ?????i tuy???n \"NTT Coders\" g???m 3 sinh vi??n Khoa C??ng ngh??? Th??ng tin ???? xu???t s???c gi??nh <strong>Gi???i Nh???t</strong> cu???c thi L???p tr??nh ACM ICPC khu v???c mi???n Nam.</p>\n<h3>Th??nh vi??n ?????i tuy???n:</h3>\n<ul>\n<li>Nguy???n V??n A - K19 CNTT</li>\n<li>Tr???n Th??? B - K19 CNTT</li>\n<li>L?? V??n C - K20 CNTT</li>\n</ul>\n<h3>Gi???i ph??p n???i b???t:</h3>\n<p>?????i ???? gi???i quy???t 8/10 b??i to??n trong th???i gian 5 gi???, v???i ??i???m s??? cao nh???t trong 45 ?????i tham gia. ?????c bi???t, b??i to??n kh?? nh???t v??? Dynamic Programming ???????c ?????i gi???i quy???t ch??? trong 45 ph??t.</p>\n<p><em>\"Th??nh c??ng n??y l?? k???t qu??? c???a s??? n??? l???c kh??ng ng???ng ngh??? v?? s??? h??? tr??? t???n t??nh t??? th???y c?? Khoa CNTT\"</em> - Nguy???n V??n A chia s???.</p>\n<p>Nh?? tr?????ng ch??c m???ng c??c em v?? hy v???ng c??c em s??? ti???p t???c ph??t huy trong c??c cu???c thi qu???c t??? s???p t???i.</p>', 'academic', 5, 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800', 'published', '2024-12-16 11:00:00', 1234, '2025-11-11 22:10:49', '2025-11-11 22:10:49'),
(8, 'H???p t??c ????o t???o v???i ??H Tokyo - Nh???t B???n', 'hop-tac-dao-tao-voi-dh-tokyo-nhat-ban', 'Tr?????ng ??H NTT k?? k???t h???p t??c v???i ?????i h???c Tokyo trong ????o t???o v?? nghi??n c???u. M??? ra c?? h???i h???c b???ng cho sinh vi??n.', '<h2>K?? k???t h???p t??c chi???n l?????c v???i ?????i h???c Tokyo</h2>\n<p>Ng??y 10/01/2025, Tr?????ng ?????i h???c Nguy???n T???t Th??nh ???? ch??nh th???c k?? k???t Bi??n b???n ghi nh??? (MoU) v???i ?????i h???c Tokyo - Nh???t B???n.</p>\n<h3>N???i dung h???p t??c:</h3>\n<ul>\n<li>Trao ?????i sinh vi??n v?? gi???ng vi??n</li>\n<li>Nghi??n c???u khoa h???c chung</li>\n<li>Chuy???n giao c??ng ngh???</li>\n<li>H???c b???ng du h???c ng???n h???n</li>\n</ul>\n<h3>C?? h???i cho sinh vi??n NTT:</h3>\n<ul>\n<li>10 su???t h???c b???ng to??n ph???n/n??m</li>\n<li>20 su???t h???c b???ng ng???n h???n (3-6 th??ng)</li>\n<li>Tham gia d??? ??n nghi??n c???u</li>\n<li>Th???c t???p t???i c??c c??ng ty Nh???t B???n</li>\n</ul>\n<p><strong>??i???u ki???n:</strong> GPA ??? 3.0, JLPT N3 ho???c t????ng ??????ng</p>\n<p>Chi ti???t: Ph??ng H???p t??c Qu???c t??? - Email: international@ntt.edu.vn</p>', 'academic', 5, 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800', 'published', '2025-01-11 13:00:00', 987, '2025-11-11 22:10:49', '2025-11-11 22:10:49'),
(9, 'Tuy???n sinh ?????i h???c 2025 - Nhi???u ??u ????i h???p d???n', 'tuyen-sinh-dai-hoc-2025-nhieu-uu-dai-hap-dan', 'Nh?? tr?????ng c??ng b??? ch??nh s??ch tuy???n sinh ?????i h???c 2025 v???i nhi???u ??u ????i h???c b???ng v?? mi???n gi???m h???c ph??.', '<h2>Tuy???n sinh ?????i h???c 2025</h2>\n<p>Tr?????ng ?????i h???c Nguy???n T???t Th??nh th??ng b??o tuy???n sinh n??m 2025 v???i <strong>3000 ch??? ti??u</strong> cho 30+ ng??nh h???c.</p>\n<h3>Ph????ng th???c x??t tuy???n:</h3>\n<ol>\n<li><strong>X??t ??i???m thi THPT:</strong> T??? h???p A, A1, B, D1...</li>\n<li><strong>X??t h???c b???:</strong> ??i???m trung b??nh 3 n??m THPT</li>\n<li><strong>X??t k???t qu??? ??GNL:</strong> ??GNL ??HQG, TP.HCM</li>\n<li><strong>Tuy???n th???ng:</strong> H???c sinh gi???i, HSG c???p t???nh tr??? l??n</li>\n</ol>\n<h3>Ch??nh s??ch h???c b???ng:</h3>\n<ul>\n<li>???? H???c b???ng 100% (??i???m ??? 27/30)</li>\n<li>???? H???c b???ng 75% (??i???m 25-27/30)</li>\n<li>???? H???c b???ng 50% (??i???m 23-25/30)</li>\n<li>???? Mi???n gi???m h???c ph?? cho h??? ngh??o, c???n ngh??o</li>\n</ul>\n<p><strong>H???n n???p h??? s??:</strong> 30/07/2025</p>\n<p>Hotline t?? v???n: <strong>1900.1234</strong></p>', 'admission', 5, 'https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?w=800', 'published', '2025-01-07 08:00:00', 1567, '2025-11-11 22:10:49', '2025-11-11 22:10:49'),
(10, 'K??? ho???ch n??ng c???p th?? vi???n s???', 'ke-hoach-nang-cap-thu-vien-so', 'Tr?????ng d??? ki???n n??ng c???p h??? th???ng th?? vi???n s??? v???i 100,000+ t??i li???u ??i???n t???.', '<p>D??? th???o k??? ho???ch...</p>', 'announcement', 5, NULL, 'draft', NULL, 0, '2025-11-11 22:10:49', '2025-11-11 22:10:49');

-- --------------------------------------------------------

--
-- Table structure for table `partners`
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
-- Dumping data for table `partners`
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
-- Table structure for table `platform_features`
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
-- Dumping data for table `platform_features`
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
-- Table structure for table `programs`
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

--
-- Dumping data for table `programs`
--

INSERT INTO `programs` (`id`, `code`, `name`, `description`, `faculty_id`, `level`, `duration_years`, `total_credits`, `tuition_per_credit`, `admission_quota`, `status`, `created_at`, `updated_at`) VALUES
(1, 'CNTT01', 'Công nghệ thông tin', 'chương trình đào tạo Công Nghệ Thông Tin', 1, 'bachelor', 4, 120, NULL, NULL, 'active', '2025-11-11 21:39:32', '2025-11-14 01:45:25'),
(2, 'KTPM', 'K??? thu???t Ph???n m???m', 'Ch????ng tr??nh ????o t???o k??? s?? Ph???n m???m', 1, 'bachelor', 4, 120, NULL, NULL, 'active', '2025-11-11 21:39:32', '2025-11-11 21:39:32'),
(3, 'HTTT', 'H??? th???ng Th??ng tin', 'Qu???n tr??? v?? ph??t tri???n h??? th???ng th??ng tin', 1, 'bachelor', 4, 120, NULL, NULL, 'active', '2025-11-11 21:39:32', '2025-11-11 21:39:32'),
(4, 'KHMT', 'Khoa h???c M??y t??nh', 'Nghi??n c???u v?? ???ng d???ng m??y t??nh', 1, 'bachelor', 4, 120, NULL, NULL, 'active', '2025-11-11 21:39:32', '2025-11-11 21:39:32'),
(5, 'MMT', 'An to??n M???ng v?? Th??ng tin', 'B???o m???t v?? an to??n th??ng tin', 1, 'bachelor', 4, 120, NULL, NULL, 'active', '2025-11-11 21:39:32', '2025-11-11 21:39:32'),
(6, 'QTKD', 'Qu???n tr??? Kinh doanh', '????o t???o chuy??n gia qu???n tr??? doanh nghi???p', 2, 'bachelor', 4, 120, NULL, NULL, 'active', '2025-11-11 21:39:32', '2025-11-11 21:39:32'),
(7, 'KT', 'Kinh t???', 'Kinh t??? h???c v?? ph??n t??ch kinh t???', 2, 'bachelor', 4, 120, NULL, NULL, 'active', '2025-11-11 21:39:32', '2025-11-11 21:39:32'),
(8, 'TCNH', 'T??i ch??nh - Ng??n h??ng', 'Chuy??n vi??n t??i ch??nh v?? ng??n h??ng', 2, 'bachelor', 4, 120, NULL, NULL, 'active', '2025-11-11 21:39:32', '2025-11-11 21:39:32'),
(9, 'KT-TM', 'Kinh t??? Th????ng m???i', 'Th????ng m???i qu???c t??? v?? marketing', 2, 'bachelor', 4, 120, NULL, NULL, 'active', '2025-11-11 21:39:32', '2025-11-11 21:39:32'),
(10, 'KTDL', 'Kinh t??? Du l???ch', 'Qu???n tr??? du l???ch v?? kh??ch s???n', 2, 'bachelor', 4, 120, NULL, NULL, 'active', '2025-11-11 21:39:32', '2025-11-13 16:51:43'),
(11, 'QTKD-DL', 'Qu???n tr??? Du l???ch & Kh??ch s???n', 'Chuy??n gia qu???n tr??? trong l??nh v???c du l???ch', 3, 'bachelor', 4, 120, NULL, NULL, 'active', '2025-11-11 21:39:32', '2025-11-11 21:39:32'),
(12, 'QTKD-NN', 'Qu???n tr??? Nh?? h??ng', 'Qu???n l?? v?? ??i???u h??nh nh?? h??ng', 3, 'bachelor', 4, 120, NULL, NULL, 'active', '2025-11-11 21:39:32', '2025-11-11 21:39:32'),
(13, 'QTKD-SK', 'Qu???n tr??? S??? ki???n', 'T??? ch???c v?? qu???n l?? s??? ki???n', 3, 'bachelor', 4, 120, NULL, NULL, 'active', '2025-11-11 21:39:32', '2025-11-11 21:39:32'),
(14, 'MARKETING', 'Marketing', 'Chi???n l?????c marketing v?? th????ng hi???u', 3, 'bachelor', 4, 120, NULL, NULL, 'active', '2025-11-11 21:39:32', '2025-11-11 21:39:32'),
(15, 'NNTA', 'Ng??n ng??? Anh', '????o t???o gi??o vi??n v?? chuy??n vi??n ti???ng Anh', 4, 'bachelor', 4, 120, NULL, NULL, 'active', '2025-11-11 21:39:32', '2025-11-11 21:39:32'),
(16, 'NNTA-TMQT', 'Ti???ng Anh Th????ng m???i Qu???c t???', 'Ti???ng Anh trong kinh doanh qu???c t???', 4, 'bachelor', 4, 120, NULL, NULL, 'active', '2025-11-11 21:39:32', '2025-11-11 21:39:32'),
(17, 'NNTA-DL', 'Ti???ng Anh Du l???ch', 'Ti???ng Anh chuy??n ng??nh du l???ch', 4, 'bachelor', 4, 120, NULL, NULL, 'active', '2025-11-11 21:39:32', '2025-11-11 21:39:32'),
(18, 'NNNH', 'Ng??n ng??? Nh???t', '????o t???o chuy??n vi??n ti???ng Nh???t', 4, 'bachelor', 4, 120, NULL, NULL, 'active', '2025-11-11 21:39:32', '2025-11-11 21:39:32'),
(19, 'NNTRUNG', 'Ng??n ng??? Trung Qu???c', '????o t???o chuy??n vi??n ti???ng Trung', 4, 'bachelor', 4, 120, NULL, NULL, 'active', '2025-11-11 21:39:32', '2025-11-11 21:39:32'),
(20, 'KTHH', 'K??? thu???t H??a h???c', 'K??? s?? h??a h???c c??ng nghi???p', 5, 'bachelor', 4, 135, NULL, NULL, 'active', '2025-11-11 21:39:32', '2025-11-11 21:39:32'),
(21, 'KHMT-MT', 'Khoa h???c M??i tr?????ng', 'Qu???n l?? v?? b???o v??? m??i tr?????ng', 5, 'bachelor', 4, 120, NULL, NULL, 'active', '2025-11-11 21:39:32', '2025-11-11 21:39:32'),
(22, 'CNSH', 'C??ng ngh??? Sinh h???c', '???ng d???ng c??ng ngh??? sinh h???c', 5, 'bachelor', 4, 135, NULL, NULL, 'active', '2025-11-11 21:39:32', '2025-11-11 21:39:32'),
(23, 'CNTP', 'C??ng ngh??? Th???c ph???m', 'Ch??? bi???n v?? ki???m ?????nh th???c ph???m', 5, 'bachelor', 4, 135, NULL, NULL, 'active', '2025-11-11 21:39:32', '2025-11-11 21:39:32'),
(24, 'LUAT', 'Lu???t', '????o t???o c??? nh??n lu???t', 6, 'bachelor', 4, 135, NULL, NULL, 'active', '2025-11-11 21:39:32', '2025-11-11 21:39:32'),
(25, 'LUATKT', 'Lu???t Kinh t???', 'Lu???t th????ng m???i v?? kinh doanh', 6, 'bachelor', 4, 135, NULL, NULL, 'active', '2025-11-11 21:39:32', '2025-11-11 21:39:32'),
(26, 'LUATHC', 'Lu???t H??nh ch??nh', 'Lu???t h??nh ch??nh v?? c??ng quy???n', 6, 'bachelor', 4, 135, NULL, NULL, 'active', '2025-11-11 21:39:32', '2025-11-11 21:39:32'),
(27, 'DTVT', '??i???n t??? Vi???n th??ng', 'K??? s?? ??i???n t??? v?? vi???n th??ng', 8, 'bachelor', 4, 135, NULL, NULL, 'active', '2025-11-11 21:39:32', '2025-11-11 21:39:32'),
(28, 'TDHT', 'T??? ?????ng h??a', 'H??? th???ng t??? ?????ng h??a c??ng nghi???p', 8, 'bachelor', 4, 135, NULL, NULL, 'active', '2025-11-11 21:39:32', '2025-11-11 21:39:32'),
(29, 'DKTDD', '??i???u khi???n T??? ?????ng', 'Thi???t k??? h??? th???ng ??i???u khi???n', 8, 'bachelor', 4, 135, NULL, NULL, 'active', '2025-11-11 21:39:32', '2025-11-11 21:39:32'),
(30, 'CNTT-DT', 'C??ng ngh??? Th??ng tin - ??i???n t???', 'K???t h???p CNTT v?? ??i???n t???', 8, 'bachelor', 4, 135, NULL, NULL, 'active', '2025-11-11 21:39:32', '2025-11-11 21:39:32'),
(31, 'MSIT', 'Th???c s?? C??ng ngh??? Th??ng tin', 'Ch????ng tr??nh th???c s?? CNTT', 1, 'master', 2, 60, NULL, NULL, 'active', '2025-11-11 21:39:32', '2025-11-11 21:39:32'),
(32, 'MSBA', 'Th???c s?? Qu???n tr??? Kinh doanh', 'MBA - Master of Business Administration', 2, 'master', 2, 60, NULL, NULL, 'active', '2025-11-11 21:39:32', '2025-11-11 21:39:32'),
(33, 'MSFIN', 'Th???c s?? T??i ch??nh', 'Chuy??n gia t??i ch??nh doanh nghi???p', 2, 'master', 2, 60, NULL, NULL, 'active', '2025-11-11 21:39:32', '2025-11-11 21:39:32'),
(34, 'MSLAW', 'Th???c s?? Lu???t', 'Th???c s?? Lu???t h???c', 6, 'master', 2, 60, NULL, NULL, 'active', '2025-11-11 21:39:32', '2025-11-11 21:39:32'),
(35, 'PHDCS', 'Ti???n s?? Khoa h???c M??y t??nh', 'Nghi??n c???u chuy??n s??u v??? m??y t??nh', 1, 'phd', 4, 90, NULL, NULL, 'active', '2025-11-11 21:39:32', '2025-11-11 21:39:32'),
(36, 'PHDECON', 'Ti???n s?? Kinh t???', 'Nghi??n c???u kinh t??? h???c', 2, 'phd', 4, 90, NULL, NULL, 'active', '2025-11-11 21:39:32', '2025-11-11 21:39:32');

-- --------------------------------------------------------

--
-- Table structure for table `program_details`
--

CREATE TABLE `program_details` (
  `id` int(11) NOT NULL,
  `major_id` int(11) NOT NULL,
  `major_code` varchar(20) NOT NULL COMMENT 'Mã ngành',
  `major_name` varchar(255) NOT NULL COMMENT 'Tên ngành',
  `faculty_name` varchar(100) DEFAULT NULL COMMENT 'Tên khoa',
  `faculty_phone` varchar(20) DEFAULT NULL COMMENT 'Số điện thoại khoa',
  `faculty_website` varchar(255) DEFAULT NULL COMMENT 'Website khoa',
  `degree_type` varchar(50) DEFAULT NULL COMMENT 'Loại văn bằng',
  `duration` varchar(50) DEFAULT NULL COMMENT 'Thời gian đào tạo',
  `campus_location` varchar(100) DEFAULT NULL COMMENT 'Địa điểm học',
  `tuition_fee` varchar(100) DEFAULT NULL COMMENT 'Học phí trung bình',
  `introduction` text DEFAULT NULL COMMENT 'Giới thiệu chung',
  `program_description` text DEFAULT NULL COMMENT 'Mô tả chương trình',
  `specializations` text DEFAULT NULL COMMENT 'Các chuyên ngành (JSON)',
  `career_opportunities` text DEFAULT NULL COMMENT 'Cơ hội nghề nghiệp',
  `learning_environment` text DEFAULT NULL COMMENT 'Môi trường học tập',
  `admission_methods` text DEFAULT NULL COMMENT 'Phương thức xét tuyển (JSON)',
  `admission_criteria` text DEFAULT NULL COMMENT 'Tiêu chí xét tuyển',
  `images` text DEFAULT NULL COMMENT 'Danh sách hình ảnh (JSON)',
  `videos` text DEFAULT NULL COMMENT 'Danh sách video (JSON)',
  `status` enum('active','inactive','draft') DEFAULT 'active',
  `views_count` int(11) DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `program_details`
--

INSERT INTO `program_details` (`id`, `major_id`, `major_code`, `major_name`, `faculty_name`, `faculty_phone`, `faculty_website`, `degree_type`, `duration`, `campus_location`, `tuition_fee`, `introduction`, `program_description`, `specializations`, `career_opportunities`, `learning_environment`, `admission_methods`, `admission_criteria`, `images`, `videos`, `status`, `views_count`, `created_at`, `updated_at`) VALUES
(1, 73, '7480201', 'Công nghệ thông tin', 'Khoa Công nghệ thông tin', NULL, 'https://tuyensinh.ntt.edu.vn/template/images/ic-27.png', 'Cử nhân/Kĩ sư', 'CN: 3 năm - KS: 3.5 năm', 'Q12', '46.3 triệu/năm', 'Giới thiệu chung\nTrong doanh nghiệp các nhân viên IT luôn đóng vai trò rất quan trọng trong việc quản lý, truyền dẫn, lưu trữ và xử lý các thông tin, hệ thống và dây chuyền sản xuất. CNTT được sử dụng trong nhiều lĩnh vực. Giúp vận hành từ: quá trình kinh doanh, kết nối khách hàng,…', 'Sinh viên sẽ có vốn kiến thức chuyên sâu, năng lực thực hành nghề nghiệp tốt, kỹ năng chuyên môn và kỹ năng mềm giỏi; Có khả năng thích nghi với nền kinh tế thị trường đa dạng và luôn biến động; Thích nghi với sự phát triển của công nghệ trong khu vực và trên thế giới; Có trình độ chuyên môn vững vàng để có thể tự nghiên cứu và học lên các bậc học cao hơn.\n\nChương trình đào tạo\nChương trình đào tạo: Cử nhân\n\nChương trình đào tạo: Kỹ sư\n\nSinh viên được đào tạo theo các chuyên ngành:\n\n. KHOA HỌC MÁY TÍNH\nNhững người làm việc trong lĩnh vực khoa học máy tính thường được gọi là các nhà khoa học máy tính. Họ là người nghiên cứu, phát triển, áp dụng các phương pháp và công nghệ trong lĩnh vực máy tính.\n\n. KHOA HỌC DỮ LIỆU\nNhà khoa học dữ liệu phân tích dữ liệu doanh nghiệp để chuyển đổi thông tin chi tiết về dữ liệu thành hành động, tạo ra các đồ thị và biểu đồ để thể hiện những xu hướng và dự đoán, tóm tắt dữ liệu giúp các bên liên quan hiểu rõ và triển khai kết quả một cách hữu hiệu.\n\n. KỸ THUẬT CÔNG NGHỆ THÔNG TIN\nChuyên gia kỹ thuật CNTT chịu trách nhiệm xây dựng, duy trì và quản lý các hệ thống CNTT trong tổ chức. Họ có kiến thức sâu rộng về công nghệ thông tin, kỹ năng quản lý dự án, khả năng làm việc hiệu quả với người dùng và các đội ngũkhác trong tổ chức.\n\n. DỮ LIỆU TÀI NGUYÊN VÀ MÔI TRƯỜNG\nCử nhân Dữ liệu tài nguyên và môi trường có kiến thức từ cơ bản đến nâng cao về lĩnh vực công nghệ thông tin, khoa học dữ liệu tài nguyên\nmôi trường, phân tích rủi ro ảnh hưởng và đánh giá chất lượng môi trường dựa trên các công cụ công nghệ, qua đó đề xuất các giải pháp quản lý và giảm thiểu tác động phù hợp, hiệu quả hướng đến mục tiêu phát triển bền vững. \n\n. TRÍ TUỆ NHÂN TẠO\nNgười làm AI là người thiết kế và phát triển các mô hình AI, huấn luyện và đánh giá các mô hình học máy, phối hợp với các kỹ sư phần mềm, nhà khoa học dữ liệu và các chuyên gia khác.\n\n. KỸ THUẬT MÁY TÍNH\nKỹ sư máy tính/chuyên gia kỹ thuật máy tính chịu trách nhiệm về thiết kế, triển khai và duy trì hệ thống máy tính. Họ có thể làm việc trong nhiều lĩnh vực khác nhau, bao gồm công nghiệp, nghiên cứu, dịch vụ tư vấn...', '[\"KHOA HỌC MÁY TÍNH\", \"KHOA HỌC DỮ LIỆU\", \"KỸ THUẬT CÔNG NGHỆ THÔNG TIN\", \"DỮ LIỆU TÀI NGUYÊN VÀ MÔI TRƯỜNG\", \"TRÍ TUỆ NHÂN TẠO\", \"KỸ THUẬT MÁY TÍNH\"]', 'https://tuyensinh.ntt.edu.vn/upload/cntt/4.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/cntt/20862916288-ef905f9bef-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/cntt/33141439832-4d1ea59a90-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/cntt/33141541972-8c32f50a30-k.jpg', 'Toàn bộ phòng học, phòng làm việc và các phòng chức năng có đầy đủ trang thiết bị phù hợp để hỗ trợ các hoạt động đào tạo và nghiên cứu phục vụ CTĐT như: hệ thống lạnh, chiếu sáng, thông gió, an toàn.\nhttps://tuyensinh.ntt.edu.vn/upload/cntt/20862916288-ef905f9bef-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/cntt/33141439832-4d1ea59a90-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/cntt/33141541972-8c32f50a30-k.jpg', 'Phương thức xét tuyển\n\n\nTiêu chí xét tuyển\nPhương thức	200 - Xét tuyển Học Bạ THPT\nTiêu chí 1	Tổng ĐTB môn học cả năm lớp 12 theo tổ hợp môn (DTB)\nTiêu chí 2	Điểm TB Cả năm lớp 12/ Điểm xét tốt nghiệp THPT (CN12)\nPhương thức	100 - Xét tuyển kết quả thi tốt nghiệp THPT\nPhương thức	402 - Xét tuyển kết quả thi ĐGNL\nPhương thức	Xét Ưu tiên/Tuyển thẳng\nĐăng ký ngay\nLiên hệ để được tư vấn\nChương trình tuyển sinh\nEmail\ntuyensinh@ntt.edu.vn\nHotline\nHotline tuyển sinh: 0902 298 300\n0912 298 300\nHọ và tên', NULL, '[\"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/upload/cntt/4.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/cntt/20862916288-ef905f9bef-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/cntt/33141439832-4d1ea59a90-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/cntt/33141541972-8c32f50a30-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/cntt/20862916288-ef905f9bef-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/cntt/33141439832-4d1ea59a90-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/cntt/33141541972-8c32f50a30-k.jpg\"]', NULL, 'active', 0, '2025-11-10 02:31:56', '2025-11-10 02:31:56'),
(2, 105, '7720201', 'Dược học', 'Khoa Dược', NULL, 'https://tuyensinh.ntt.edu.vn/template/images/ic-27.png', 'Dược sĩ', '5 năm - 5,5 năm', 'Q4, Q7', '52.9 triệu/năm', 'Giới thiệu Chung\nKhoa Dược là một trong những khoa trọng điểm của khối ngành Sức khỏe thuộc Trường Đại học Nguyễn Tất Thành, Khoa Dược ra đời từ Quyết định số 232/2008/QĐ-PHC do Hiệu trưởng Trường Cao đẳng Nguyễn Tất Thành ký ngày 08/08/2008 với chức năng đào tạo Dược sĩ trung cấp. Ngày 18/08/2011, Bộ Giáo dục và Đào tạo ra Quyết định số 3381/QĐ-BGDĐT ký ngày 18/08/2011, Khoa được phép đào tạo Dược sĩ cao đẳng.', 'CHƯƠNG TRÌNH ĐÀO TẠO\n\nCÁC CHUYÊN NGÀNH ĐÀO TẠO:\n\n. QUẢN LÝ VÀ CUNG ỨNG THUỐC:\nDược sĩ đại học chuyên ngành Quản lý và cung ứng thuốc là người tham gia vào quá trình đưa thuốc từ nơi sản xuất đến tận người sử dụng.\n\n. SẢN XUẤT VÀ PHÁT TRIỂN THUỐC:\nSinh viên chuyên ngành Sản xuất và phát triển thuốc được trang bị đầy đủ kiến thức, kỹ năng về cơ sở lý luận cũng như thao tác thực hành trong việc sản xuất thuốc nhằm chế tạo ra các dạng thuốc hiệu quả, an toàn, đáp ứng nhu cầu điều trị.\n\n. DƯỢC LÂM SÀNG:\nDược lâm sàng là hoạt động nghiên cứu khoa học và thực hành dược về tư vấn sử dụng thuốc hợp lý, an toàn, hiệu quả nhằm tối ưu hóa việc sử dụng thuốc. Sau tốt nghiệp, Dược sĩ Dược lâm sàng sẽ có đủ năng lực tham gia vào các hoạt động dược lâm sàng đáp ứng nhu cầu công việc thực tế khi hành nghề dược.', '[\"QUẢN LÝ VÀ CUNG ỨNG THUỐC\", \"SẢN XUẤT VÀ PHÁT TRIỂN THUỐC\", \"DƯỢC LÂM SÀNG\"]', 'Quản lý và cung ứng thuốc\nSản xuất và phát triển thuốc\nDược lâm sàng\nhttps://tuyensinh.ntt.edu.vn/upload/duoc/4.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/duoc/5.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/duoc/6.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/duoc/7.jpg', 'Khoa có tổng số 28 phòng thí nghiệm cho 15 bộ môn với nhiều thiết bị máy móc hiện đại. Ngoài ra, Khoa cũng có một vườn cây dược liệu riêng với trên 120 loại cây thuốc phục vụ cho các môn học chuyên ngành.\nhttps://tuyensinh.ntt.edu.vn/upload/duoc/5.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/duoc/6.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/duoc/7.jpg', 'Phương thức xét tuyển\n\n\nCác ngành thuộc khối khoa học sức khỏe (Y khoa, Dược học, Y học cổ truyền, Y học dự phòng, Điều dưỡng, Kỹ thuật xét nghiệm y học, Kỹ thuật phục hồi chức năng) xét theo quy định về ngưỡng đảm bảo chất lượng đầu vào của Bộ GD&ĐT.\n\n⇒ Xét tuyển kết quả thi tốt nghiệp THPT 2025 theo tổ hợp môn:\n\nTham khảo điểm sàn xét tuyển năm 2024:\n \nY khoa: 23 đ\nRăng, Hàm, Mặt: 22.5 đ\nY học cổ truyền, Dược học: 21 đ\nY học dự phòng, Xét nghiệm, Điều dưỡng, Kỹ thuật Phục hồi chức năng : 19 đ\n', NULL, '[\"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/upload/duoc/4.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/duoc/5.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/duoc/6.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/duoc/7.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/duoc/5.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/duoc/6.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/duoc/7.jpg\"]', NULL, 'active', 4, '2025-11-10 02:31:56', '2025-11-19 06:57:50'),
(3, 72, '7480103', 'Kỹ thuật phần mềm', 'Khoa Công nghệ thông tin', NULL, 'https://tuyensinh.ntt.edu.vn/template/images/ic-27.png', 'Cử nhân/Kĩ sư', 'CN: 3 năm - KS: 3.5 năm', 'Q12', '46.3 triệu/năm', 'Giới thiệu chung\nKỹ thuật phần mềm là ngành chuyên nghiên cứu về quy trình, cách thức hoạt động và kiểm thử các chương trình máy tính nhằm đáp ứng nhu cầu của người sử dụng.', 'Chương trình đào tạo: Kỹ sư\n\nChương trình đào tạo: Cử nhân\n\nSinh viên được học từ Chương trình đào tạo đạt chuẩn quốc tế với kỹ thuật công nghệ mới nhất bằng những phương thức tích cực, học tại giảng đường, học trực tuyến, học từ hướng dẫn, học từ thực tiễn, …\n\nChương trình đào tạo được thực hiện trong 4 năm, với 12 kỳ, trong đó 10 học kỳ tích lũy kiến thức, rèn luyện kỹ năng tại cơ sở đào tạo và 1 kỳ thực tập tại các địa phương và cơ sở, 01 kỳ làm khóa luận hoặc học các học phần thay thế. Bao gồm 3 chuyên ngành: \n\nCông nghệ kỹ thuật phần mềm\nQuản trị dự án phần mềm\nThực tế ảo và lập trình game\nSinh viên được đào tạo theo Qui chế đào tạo đại học và cao đẳng hệ chính qui theo hệ thống tín chỉ của Bộ Giáo dục và Đào tạo (Ban hành theo quyết định số 43/2007/QĐ-BGD&ĐT ngày 15/08/2007; sửa đổi bổ sung theo thông tư số 57/2012/TT – BGD&ĐT ngày 27/12/2012).', NULL, 'Công nghệ kỹ thuật phần mềm\nQuản trị dự án phần mềm\nThực tế ảo và lập trình game\nhttps://tuyensinh.ntt.edu.vn/upload/ky-thuat-phan-mem/4.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/ky-thuat-phan-mem/32313189178-9e9715d9ac-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/ky-thuat-phan-mem/45272756675-8d640646c0-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/ky-thuat-phan-mem/44367996230-47f9d9b646-k.jpg', 'Toàn bộ phòng học, phòng làm việc và các phòng chức năng có đầy đủ trang thiết bị phù hợp để hỗ trợ các hoạt động đào tạo và nghiên cứu phục vụ CTĐT như: hệ thống lạnh, chiếu sáng, thông gió, an toàn.\nhttps://tuyensinh.ntt.edu.vn/upload/ky-thuat-phan-mem/32313189178-9e9715d9ac-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/ky-thuat-phan-mem/45272756675-8d640646c0-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/ky-thuat-phan-mem/44367996230-47f9d9b646-k.jpg', 'Phương thức xét tuyển\n\n\nTiêu chí xét tuyển\nPhương thức	200 - Xét tuyển Học Bạ THPT\nTiêu chí 1	Tổng ĐTB môn học cả năm lớp 12 theo tổ hợp môn (DTB)\nTiêu chí 2	Điểm TB Cả năm lớp 12/ Điểm xét tốt nghiệp THPT (CN12)\nPhương thức	100 - Xét tuyển kết quả thi tốt nghiệp THPT\nPhương thức	402 - Xét tuyển kết quả thi ĐGNL\nPhương thức	Xét Ưu tiên/Tuyển thẳng\nĐăng ký ngay\nLiên hệ để được tư vấn\nChương trình tuyển sinh\nEmail\ntuyensinh@ntt.edu.vn\nHotline\nHotline tuyển sinh: 0902 298 300\n0912 298 300\nHọ và tên', NULL, '[\"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/upload/ky-thuat-phan-mem/4.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/ky-thuat-phan-mem/32313189178-9e9715d9ac-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/ky-thuat-phan-mem/45272756675-8d640646c0-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/ky-thuat-phan-mem/44367996230-47f9d9b646-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/ky-thuat-phan-mem/32313189178-9e9715d9ac-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/ky-thuat-phan-mem/45272756675-8d640646c0-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/ky-thuat-phan-mem/44367996230-47f9d9b646-k.jpg\"]', NULL, 'active', 0, '2025-11-10 02:31:56', '2025-11-10 02:31:56'),
(4, 71, '7480102', 'Mạng máy tính và Truyền thông dữ liệu', 'Khoa Công nghệ thông tin', NULL, 'https://tuyensinh.ntt.edu.vn/template/images/ic-27.png', 'Cử nhân/Kĩ sư', 'CN:3 năm - KS: 3.5 năm', 'Q12', '46.3 triệu/năm', 'Giới thiệu chung\nNgành Mạng máy tính & Truyền thông dữ liệu là ngành chuyên phân tích, thiết kế, xây dựng, bảo mật, an ninh, quản trị một hệ thống công nghệ thông tin, bao gồm: phần mềm, phần cứng và phần dẻo. Đến với ngành học này, sinh viên sẽ hiểu hết được những công nghệ phổ biến và tiên tiến nhất như điện toán đám mây, truyền thông thông tin, xây dựng và vận hành data center, an toàn và bảo mật thông tin. Tại Trường ĐH Nguyễn Tất Thành, ngành Mạng máy tính và Truyền thông dữ liệu sẽ được đào tạo 03 chuyên ngành chính gồm: Công nghệ kỹ thuật mạng, Quản trị hệ thống mạng và An ninh không gian mạng.\nNgành Mạng máy tính & Truyền thông dữ liệu là một ngành phù hợp cho những bạn nào ham thích khám phá công nghệ, khả năng tập trung tốt trong phân tích thông tin, tìm giải pháp và giải quyết vấn đề. Do đó, với những hiểu biết về mạng máy tính và truyền thông dữ liệu, các bạn có thể xây dựng được cho mình một nền tảng tốt của bộ môn khoa học máy tính này.', 'Chương trình đào tạo: Cử nhân\n\nChương trình đào tạo: Kỹ sư\n\nTại trường Đại học Nguyễn Tất Thành, ngành Mạng máy tính và Truyền thông dữ liệu sẽ được đào tạo trong vòng 3,5 năm. Người học sẽ được trang bị kiến thức nền tảng và chuyên sâu cùng với kỹ năng và đạo đức nghề nghiệp về lĩnh vực phần cứng máy tính, truyền dữ liệu trên các thiết bị, kết nối mạng hữu tuyến và vô tuyến, mạng di động, tính toán lưới, điện toán đám mây, kết nối vạn vật, phát triển các ứng dụng và dịch vụ trên các hệ thống mạng…\n\nChương trình đào tạo sẽ được kết hợp chặt chẽ giữa lý thuyết và thực hành, cùng với hệ sinh thái học tập đa dạng, sinh viên được tiếp cận với Hệ thống học liệu số phong phú; kết nối với mạng lưới doanh nghiệp và tập đoàn công nghệ; Các hiệp hội công nghệ thông tin; Các tổ chức mạng truyền thông quốc gia và quốc tế; Các hội đồng chuyên gia công nghệ thông tin… Mỗi học phần sẽ có 50% lý thuyết và 50% thực hành xây dựng sản phẩm công nghệ thông tin; Chương trình đào tạo theo yêu cầu đặc thù của Chính phủ và có trên 30% thời lượng trải nghiệm thực tiễn tại doanh nghiệp.', NULL, 'Công nghệ kỹ thuật mạng\nQuản trị hệ thống mạng\nAn ninh không gian mạng\nhttps://tuyensinh.ntt.edu.vn/upload/mang-may-tinh/4.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/mang-may-tinh/32481944423-62a8ba236b-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/mang-may-tinh/33256143486-d3bafa71c2-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/mang-may-tinh/46134623502-01c6616ad1-k.jpg', 'Toàn bộ phòng học, phòng làm việc và các phòng chức năng có đầy đủ trang thiết bị phù hợp để hỗ trợ các hoạt động đào tạo và nghiên cứu phục vụ CTĐT như: hệ thống lạnh, chiếu sáng, thông gió, an toàn.\nhttps://tuyensinh.ntt.edu.vn/upload/mang-may-tinh/32481944423-62a8ba236b-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/mang-may-tinh/33256143486-d3bafa71c2-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/mang-may-tinh/46134623502-01c6616ad1-k.jpg', 'Phương thức xét tuyển\n\n\nTiêu chí xét tuyển\nPhương thức	200 - Xét tuyển Học Bạ THPT\nTiêu chí 1	Tổng ĐTB môn học cả năm lớp 12 theo tổ hợp môn (DTB)\nTiêu chí 2	Điểm TB Cả năm lớp 12/ Điểm xét tốt nghiệp THPT (CN12)\nPhương thức	100 - Xét tuyển kết quả thi tốt nghiệp THPT\nPhương thức	402 - Xét tuyển kết quả thi ĐGNL\nPhương thức	Xét Ưu tiên/Tuyển thẳng\nĐăng ký ngay\nLiên hệ để được tư vấn\nChương trình tuyển sinh\nEmail\ntuyensinh@ntt.edu.vn\nHotline\nHotline tuyển sinh: 0902 298 300\n0912 298 300\nHọ và tên', NULL, '[\"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/upload/mang-may-tinh/4.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/mang-may-tinh/32481944423-62a8ba236b-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/mang-may-tinh/33256143486-d3bafa71c2-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/mang-may-tinh/46134623502-01c6616ad1-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/mang-may-tinh/32481944423-62a8ba236b-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/mang-may-tinh/33256143486-d3bafa71c2-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/mang-may-tinh/46134623502-01c6616ad1-k.jpg\"]', NULL, 'active', 0, '2025-11-10 02:31:56', '2025-11-10 02:31:56'),
(5, 77, '7480107', 'Trí tuệ nhân tạo', 'Khoa Công nghệ thông tin', NULL, 'https://tuyensinh.ntt.edu.vn/template/images/ic-27.png', 'Cử nhân/Kĩ sư', 'CN: 3 năm - KS: 3.5 năm', 'Q12', '46.3 triệu/năm', 'Giới thiệu chung\nNgành Trí tuệ Nhân tạo tập trung vào việc phát triển các hệ thống có khả năng tự học và tự thích nghi.', 'Chương trình đào tạo: Cử nhân\n\nChương trình đào tạo: Kỹ sư\n\nNgành Robot & Trí tuệ nhân tạo: “Cánh cửa tương lai” cho gen Z đam mê công nghệ\n\nChào mừng bạn đến với thế giới Robot & AI – nơi công nghệ không ngừng biến những điều không thể thành có thể! Trong thời đại cách mạng 4.0, đây là lĩnh vực “đầu sóng” giúp thế giới chuyển mình mạnh mẽ, từ nhà máy sản xuất thông minh đến những trợ lý AI trong cuộc sống hàng ngày.\n\nMã CTĐT: 751020302\n\nThời gian đào tạo: cử nhân 3,5 năm – kỹ sư 4 năm\n\n1. Có gì “hot” ở ngành này?\n\nAI và cảm biến: Là “chiếc chìa khóa vạn năng” của công nghệ hiện đại, mở ra vô số cơ hội.\nThuật toán xịn sò: Machine learning, deep learning, và hệ điều hành ROS (Robot Operating System) đang bùng nổ!\nThiết bị đỉnh cao: Công nghệ cảm biến ngày càng hoàn thiện, giúp robot thông minh hơn bao giờ hết.\n2. Ai sẽ “đỉnh” trong lĩnh vực này?\n\nNếu bạn:\n\nĐam mê khám phá công nghệ mới và các chú robot “thông minh như người”.\nSở hữu tư duy logic, sáng tạo và kỹ năng làm việc nhóm “chuẩn không cần chỉnh”.\nCó tinh thần “thép”, dám đối đầu với thử thách.\nThì ngành Robot & AI chắc chắn sẽ là nơi bạn tỏa sáng.\n3. Điểm mạnh của chương trình đào tạo\n\n     – CTĐT hiện đại, cập nhật công nghệ IoT, xử lý ảnh và AI, tập trung đào tạo ứng dụng với trang thiết bị tiên tiến, đầy đủ và đáp ứng nhu cầu thực hành và nghiên cứu.\n     – Đội ngũ giảng viên giàu kinh nghiệm giảng dạy và nghiên cứu, giúp sinh viên tiếp cận kiến thức chuyên sâu.\n     – Sinh viên không chỉ nắm vững lý thuyết mà còn có cơ hội thực hành thực tế, sẵn sàng hòa nhập và phát triển trong môi trường công nghệ cao.\n\n4. Các công ty nhận sinh viên thực tập và làm việc\n\n     1. Công ty TNHH Sailun Vietnam\n     2. Công Ty TNHH Kỹ Thuật Công Nghệ Điện Tự Động Biển Đông (ESTEC)\n     3. Công ty Cổ phần Đầu tư – Thương mại – Kỹ thuật và Xây dựng VÂN KHÁNH\n     4. Công ty TNHH BATECH VN\n     5. Công ty CP Quản lý và Khai thác tòa nhà VNPT (PMC)\n     6. Công Ty TNHH TECHK\n     7. Công ty TNHH ITO VIệt Nam\n     8. Phân viện nghiên cứu điện tử, tin học, tự động hóa tại Tp.HCM\n     9. Công Ty TNHH Tư Vấn Đầu Tư Và Dịch Vụ Kỹ Thuật HHT\n\n5. Tại sao gen Z không thể bỏ qua ngành này?\n\nRobot & AI không chỉ là ngành học, mà là cánh cửa đưa bạn vào thế giới tương lai – nơi mọi giới hạn đều được phá vỡ. Nếu bạn sẵn sàng, hãy bắt đầu hành trình khám phá ngay hôm nay!', NULL, 'Kỹ sư/ Cử nhân Trí tuệ nhân tạo ; Lập trình viên trí tuệ nhân tạo và quản trị hệ thống trí tuệ nhân tạo.\nChuyên viên phân tích, thiết kế và xây dựng hệ thống phần cứng, phần mềm và hệ thống mạng có liên quan đến trí tuệ nhân tạo\nChuyên viên quản trị hệ thống mạng và phần mềm có liên quan đến trí tuệ nhân tạo\nChuyên viên quản trị dự án trí tuệ nhân tạo và các lĩnh vực liên quan ; Chuyên viên bảo trì và phát triển hệ thống trí tuệ nhân tạo, hệ thống thông minh\nCán bộ nghiên cứu, giảng dạy về trí tuệ nhân tạo tại các cơ sở đào tạo.\nhttps://tuyensinh.ntt.edu.vn/upload/cntt/4.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/cntt/20862916288-ef905f9bef-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/cntt/33141439832-4d1ea59a90-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/cntt/33141541972-8c32f50a30-k.jpg', 'Toàn bộ phòng học, phòng làm việc và các phòng chức năng có đầy đủ trang thiết bị phù hợp để hỗ trợ các hoạt động đào tạo và nghiên cứu phục vụ CTĐT như: hệ thống lạnh, chiếu sáng, thông gió, an toàn.\nhttps://tuyensinh.ntt.edu.vn/upload/cntt/20862916288-ef905f9bef-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/cntt/33141439832-4d1ea59a90-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/cntt/33141541972-8c32f50a30-k.jpg', 'Phương thức xét tuyển\n\n\nTiêu chí xét tuyển\nPhương thức	200 - Xét tuyển Học Bạ THPT\nTiêu chí 1	Tổng ĐTB môn học cả năm lớp 12 theo tổ hợp môn (DTB)\nTiêu chí 2	Điểm TB Cả năm lớp 12/ Điểm xét tốt nghiệp THPT (CN12)\nPhương thức	100 - Xét tuyển kết quả thi tốt nghiệp THPT\nPhương thức	402 - Xét tuyển kết quả thi ĐGNL\nPhương thức	Xét Ưu tiên/Tuyển thẳng\nĐăng ký ngay\nLiên hệ để được tư vấn\nChương trình tuyển sinh\nEmail\ntuyensinh@ntt.edu.vn\nHotline\nHotline tuyển sinh: 0902 298 300\n0912 298 300\nHọ và tên', NULL, '[\"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/upload/cntt/4.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/cntt/20862916288-ef905f9bef-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/cntt/33141439832-4d1ea59a90-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/cntt/33141541972-8c32f50a30-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/cntt/20862916288-ef905f9bef-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/cntt/33141439832-4d1ea59a90-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/cntt/33141541972-8c32f50a30-k.jpg\"]', NULL, 'active', 0, '2025-11-10 02:31:56', '2025-11-10 02:31:56'),
(6, 78, '7460108', 'Khoa học dữ liệu', 'Khoa Công nghệ thông tin', NULL, 'https://tuyensinh.ntt.edu.vn/template/images/ic-27.png', 'Cử nhân/Kĩ sư', 'CN: 3 năm - KS: 3.5 năm', 'Q12', '46.3 triệu/năm', 'Giới thiệu chung\nNgành khoa học dữ liệu tập trung khám phá, phân tích, hiểu và rút trích thông tin từ dữ liệu.', 'CHƯƠNG TRÌNH ĐÀO TẠO: CỬ NHÂN\nCHƯƠNG TRÌNH ĐÀO TẠO: KỸ SƯ\n+ Tên tiếng Anh: Data Science\n+ Tên tiếng Việt: Khoa học dữ liệu\n• Các chuyên ngành:\n     + Chuyên ngành 1: Công nghệ Khoa học dữ liệu\nKỹ sư/cử nhân công nghệ khoa học dữ liệu là người chuyên nghiên cứu, phát triển và triển khai các giải pháp sử dụng khoa học dữ liệu để giải quyết các vấn đề phức tạp, bao gồm: Thu thập dữ liệu, Tiền xử lý dữ liệu, Phân tích và khám phá dữ liệu, Xây dựng mô hình dự đoán, Tối ưu hóa mô hình, Triển khai mô hình. Họ thường làm việc trong nhiều lĩnh vực như tài chính, y tế, quảng cáo, công nghiệp, và nhiều lĩnh vực khác nơi có nhu cầu sử dụng dữ liệu để đưa ra quyết định thông minh và cải thiện hiệu suất.\n     + Chuyên ngành 2: Dữ liệu tài nguyên môi trường\nKỹ sư/cử nhân dữ liệu tài nguyên môi trường là một chuyên gia trong lĩnh vực kết hợp giữa khoa học dữ liệu và môi trường. Người này sử dụng kỹ thuật và công cụ khoa học dữ liệu để thu thập, quản lý, và phân tích dữ liệu liên quan đến tài nguyên môi trường như nước, không khí, đất đai, động và thực vật, và các yếu tố môi trường khác.\n     + Chuyên ngành 3: Quản lý và khai thác dữ liệu\nKỹ sư/cử nhân quản lý và khai thác dữ liệu thường là những người có kiến thức sâu rộng về cơ sở dữ liệu, ngôn ngữ truy vấn SQL, các công nghệ lưu trữ dữ liệu, cũng như kỹ năng lập trình và xử lý dữ liệu. Trong môi trường công nghiệp ngày nay, vị trí này đóng vai trò quan trọng trong việc xây dựng cơ sở hạ tầng dữ liệu mạnh mẽ và linh hoạt để hỗ trợ quá trình ra quyết định và phân tích dữ liệu.\n• Trình độ đào tạo: Đại học\n• Loại hình đào tạo: Chính quy\n• Khóa học áp dụng: 2024\n• Thời gian đào tạo: 3.5- 4 năm\n• Định hướng đào tạo: Định hướng ứng dụng\n• Tên văn bằng tốt nghiệp:\n+ Tên tiếng Việt: Bằng Kỹ sư/ Cử nhân Khoa học dữ liệu\n+ Tên tiếng Anh: The Degree of Engineer/ Bachelor in Data Science\nĐơn vị đào tạo:\n+ Khoa Công nghệ thông tin.\n+ Địa chỉ văn phòng: Lầu 1, số 331 Quốc lộ 1A, P. An Phú Đông, Quận 12, Tp.HCM (cơ sở 4).', NULL, 'Kỹ sư/ Cử nhân Khoa học dữ liệu ; Lập trình viên xây dựng phần mềm\nChuyên viên thu thập và xử lý dữ liệu ; Chuyên viên phân tích dữ liệu\nChuyên viên đưa ra dự đoán và hỗ trợ quyết định ; Chuyên viên xây dựng và triển khai mô hình dữ liệu\nChuyên viên trực quan hóa dữ liệu ; Đưa ra khuyến nghị và áp dụng dữ liệu\nCán bộ nghiên cứu, giảng dạy về khoa học dữ liệu tại các cơ sở đào tạo\nhttps://tuyensinh.ntt.edu.vn/upload/cntt/4.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/cntt/20862916288-ef905f9bef-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/cntt/33141439832-4d1ea59a90-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/cntt/33141541972-8c32f50a30-k.jpg', 'Toàn bộ phòng học, phòng làm việc và các phòng chức năng có đầy đủ trang thiết bị phù hợp để hỗ trợ các hoạt động đào tạo và nghiên cứu phục vụ CTĐT như: hệ thống lạnh, chiếu sáng, thông gió, an toàn.\nhttps://tuyensinh.ntt.edu.vn/upload/cntt/20862916288-ef905f9bef-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/cntt/33141439832-4d1ea59a90-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/cntt/33141541972-8c32f50a30-k.jpg', 'Phương thức xét tuyển\n\n\nTiêu chí xét tuyển\nPhương thức	200 - Xét tuyển Học Bạ THPT\nTiêu chí 1	Tổng ĐTB môn học cả năm lớp 12 theo tổ hợp môn (DTB)\nTiêu chí 2	Điểm TB Cả năm lớp 12/ Điểm xét tốt nghiệp THPT (CN12)\nPhương thức	100 - Xét tuyển kết quả thi tốt nghiệp THPT\nPhương thức	402 - Xét tuyển kết quả thi ĐGNL\nPhương thức	Xét Ưu tiên/Tuyển thẳng\nĐăng ký ngay\nLiên hệ để được tư vấn\nChương trình tuyển sinh\nEmail\ntuyensinh@ntt.edu.vn\nHotline\nHotline tuyển sinh: 0902 298 300\n0912 298 300\nHọ và tên', NULL, '[\"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/upload/cntt/4.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/cntt/20862916288-ef905f9bef-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/cntt/33141439832-4d1ea59a90-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/cntt/33141541972-8c32f50a30-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/cntt/20862916288-ef905f9bef-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/cntt/33141439832-4d1ea59a90-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/cntt/33141541972-8c32f50a30-k.jpg\"]', NULL, 'active', 0, '2025-11-10 02:31:56', '2025-11-10 02:31:56'),
(7, 75, '7480201_CNST', 'Công nghệ và đổi mới sáng tạo', NULL, NULL, 'https://tuyensinh.ntt.edu.vn/template/images/ic-27.png', 'Kĩ sư', '4 năm', 'Q7', '58.6 triệu/năm', 'Giới thiệu chung\nKhi theo học chương trình Chuẩn Quốc tế, sinh viên sẽ được trải nghiệm 5 điểm khác biệt:\n\n- Phát triển năng lực toàn diện: chuyên môn thành thạo, tiếng Anh lưu loát, kỹ năng vững vàng.\n\n- Tiếng Anh lưu loát: chương trình tiếng Anh tích hợp, đảm bảo sinh viên tốt nghiệp có trình độ tiếng Anh tương đương IELTS 5.5 - 6.0.\n\n- Hỗ trợ học tập: Mô hình lớp học nhỏ và các hoạt động hỗ trợ học tập đảm bảo sinh viên luôn nhận được sự quan tâm cá nhân trong quá trình học tập.\n\n- Học phí hợp lý và nhiều học bổng: nhiều chính sách học bổng hấp dẫn, từ học bổng đầu vào, học bổng khuyến học và học bổng doanh nghiệp. Học phí cam kết không tăng trong suốt quá trình học.\n\n- Bằng cấp uy tín: Sinh viên sẽ được cấp bằng của ĐH Nguyễn Tất Thành, một trong số ít trường Đại học tại Việt Nam đạt chuẩn quốc tế 4 sao do tổ chức kiểm định QS công nhận.', 'CHƯƠNG TRÌNH ĐÀO TẠO\n\nChương trình đào tạo Công nghệ và Đổi mới Sáng tạo được thiết kế nhằm trang bị cho sinh viên nền tảng vững chắc về công nghệ hiện đại kết hợp với tư duy sáng tạo và kỹ năng quản lý đổi mới. Sinh viên sẽ được học cách ứng dụng công nghệ như trí tuệ nhân tạo (AI), dữ liệu lớn (Big Data), Internet vạn vật (IoT), Blockchain, Fintech... vào việc phát triển sản phẩm, cải tiến quy trình, đổi mới mô hình kinh doanh và thúc đẩy khởi nghiệp sáng tạo trong doanh nghiệp và tổ chức. Đồng thời, sinh viên được học về chiến lược đổi mới, quản trị công nghệ và chuyển giao công nghệ, giúp họ trở thành những nhà lãnh đạo công nghệ trong tương lai.\n\nĐiểm khác biệt của chương trình tại NIIE là sử dụng giáo trình tiên tiến từ nước ngoài, giảng dạy song ngữ Anh - Việt, cùng mô hình đào tạo liên ngành-linh hoạt-thực tiễn cao, tích hợp tư duy đổi mới và khởi nghiệp sáng tạo, gắn kết với doanh nghiệp và hệ sinh thái, hướng đến các vị trí nghề nghiệp tương lai giúp sinh viên phát triển tư duy đổi mới và năng lực lãnh đạo công nghệ. Đồng thời, chương trình tích hợp 6 cấp độ tiếng Anh từ cơ bản đến chuẩn B2 (IELTS 5.5-6.0), giúp sinh viên tự tin làm việc trong môi trường quốc tế.', NULL, 'Sinh viên tốt nghiệp, thành thạo chuyên môn, lưu loát tiếng Anh, vững vàng kỹ năng với nhiều cơ hội tuyển dụng và mức lương cao hơn từ 25% đến 100% so với mức trung bình. Có thể tự tin đảm nhiệm nhiều vị trí sau:\nChuyên viên phát triển sản phẩm mới/Chuyên viên phân tích thị trường công nghệ\nChuyên viên tư vấn chiến lược đổi mới/Chuyên gia chuyển giao công nghệ\nChuyên gia Công nghệ thông tin/Chuyên gia đổi mới sáng tạo trong doanh nghiệp\nNhà quản lý công nghệ/Nhà sáng lập startup công nghệ\nGiảng viên hoặc nhà nghiên cứu về đổi mới sáng tạo\nhttps://tuyensinh.ntt.edu.vn/upload/cong-nghe-sang-tao/4.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/cntt-sang-tao/38.JPG\nhttps://tuyensinh.ntt.edu.vn/upload/cntt-sang-tao/42.JPG\nhttps://tuyensinh.ntt.edu.vn/upload/cntt-sang-tao/5.jpg', 'Chương trình được giảng dạy tại Viện Đào tạo Quốc tế NTT (NIIE) – Cơ sở quận 7 của Trường ĐH Nguyễn Tất Thành (458/3F Nguyễn Hữu Thọ, Phường Tân Hưng, Quận 7, TP. HCM). Cơ sở được trang bị hoàn chỉnh bao gồm hệ thống phòng học, phòng lab, phòng thực hành,\nhttps://tuyensinh.ntt.edu.vn/upload/cntt-sang-tao/38.JPG\nhttps://tuyensinh.ntt.edu.vn/upload/cntt-sang-tao/42.JPG\nhttps://tuyensinh.ntt.edu.vn/upload/cntt-sang-tao/5.jpg', 'Phương thức xét tuyển\n\n\nTiêu chí xét tuyển\nPhương thức	200 - Xét tuyển Học Bạ THPT\nTiêu chí 1	Tổng ĐTB môn học cả năm lớp 12 theo tổ hợp môn (DTB)\nTiêu chí 2	Điểm TB Cả năm lớp 12/ Điểm xét tốt nghiệp THPT (CN12)\nPhương thức	100 - Xét tuyển kết quả thi tốt nghiệp THPT\nPhương thức	402 - Xét tuyển kết quả thi ĐGNL\nPhương thức	Xét Ưu tiên/Tuyển thẳng\nĐăng ký ngay\nLiên hệ để được tư vấn\nChương trình tuyển sinh\nEmail\ntuyensinh@ntt.edu.vn\nHotline\nHotline tuyển sinh: 0902 298 300\n0912 298 300\nHọ và tên', NULL, '[\"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/upload/cong-nghe-sang-tao/4.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/cntt-sang-tao/5.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/cntt-sang-tao/5.jpg\"]', NULL, 'active', 0, '2025-11-10 02:31:56', '2025-11-10 02:31:56'),
(8, 76, '7480201_DLMT', 'Công nghệ thông tin và dữ liệu Tài nguyên môi trường', 'Khoa Khoa học Ứng dụng và Công nghệ', NULL, 'https://tuyensinh.ntt.edu.vn/template/images/ic-27.png', 'Cử nhân', '3.5 năm', 'Q12', '38 triệu/năm', 'Giới thiệu chung\nĐào tạo nguồn nhân lực có trình độ Cử nhân có đủ sức khỏe, kiến thức vững chắc, năng lực chuyên môn đáp ứng yêu cầu xã hội và nhu cầu của người học, phù hợp với tiến trình công nghiệp hoá, hiện đại hoá đất nước; Có phẩm chất đạo đức, khả năng tự học, tự nghiên cứu nhằm đạt được các chuẩn về kiến thức và học tập nâng cao trình độ chuyên môn; Đủ năng lực làm việc tại các cơ quan, các Trường, các Viện nghiên cứu và các công ty liên quan đến lĩnh vực công nghệ thông tin.', 'CHƯƠNG TRÌNH ĐÀO TẠO\n\nLà chuyên ngành đào tạo chỉ có ở Trường Đại học Nguyễn Tất Thành\n- Sinh viên được học các kiến thức và kỹ năng liên ngành gồm công nghệ thông tin và quản lý tài nguyên môi trường giúp nâng cao năng lực cạnh tranh việc làm sau khi tốt nghiệp.\n\n- Sinh viên được học thông qua trải nghiệm thực tế, nghiên cứu khoa học và dự án.\n\n- Sinh viên được tham gia kiến tập, thực tập tại các nhà máy, cơ quan nhà nước trong lĩnh vực công nghệ thông tin và quản lý tài nguyên môi trường.\n\n- Sinh viên được hỗ trợ kinh phí thực hiện nghiên cứu khoa học, hoạt động đổi mới sáng tạo và khởi nghiệp.\n\n- Các môn học được thiết kế cho SV áp dụng lý thuyết vừa học vào thực hành, phát triển kỹ năng nghề nghiệp.\n\n- Chuyên ngành đào tạo định hướng ứng dụng: khung chương trình phân bổ số tín chỉ thực hành, đồ án, trải nghiệm và thực tập, khóa luận tốt nghiệp phù hợp đảm bảo cho sinh viên phát triển tốt các kỹ năng, năng lực nghề nghiệp.', NULL, 'Sử dụng ngôn ngữ lập trình và công cụ tiên tiến để tạo ra các sản phẩm CNTT ứng dụng trong quản lý tài nguyên và môi trường cho các công ty tư nhân\nPhân tích dữ liệu lớn về tài nguyên và môi trường ở các sở ban ngành, cơ quan nhà nước\nPhân tích dữ liệu CNTT và môi trường ở các sở, cơ quan ban ngành\nNghiên cứu về lĩnh vực CNTT và dữ liệu về tài nguyên và môi trường tại các trường/ viện trong và ngoài nước\nhttps://tuyensinh.ntt.edu.vn/upload/cntt/4.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/cntt/20862916288-ef905f9bef-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/cntt/33141439832-4d1ea59a90-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/cntt/33141541972-8c32f50a30-k.jpg', 'Cơ sở vật chất phòng học và phòng thí nghiệm được nhà Trường đầu tư mới hàng năm đáp ứng được nhu cầu học, thực hành và nghiên cứu khoa học của sinh viên. Bên cạnh học tại Trường, sinh viên còn được tham gia các hoạt động ngoại khóa, tham quan, kiến tập\nhttps://tuyensinh.ntt.edu.vn/upload/cntt/20862916288-ef905f9bef-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/cntt/33141439832-4d1ea59a90-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/cntt/33141541972-8c32f50a30-k.jpg', 'Phương thức xét tuyển\n\n\nTiêu chí xét tuyển\nPhương thức	200 - Xét tuyển Học Bạ THPT\nTiêu chí 1	Tổng ĐTB môn học cả năm lớp 12 theo tổ hợp môn (DTB)\nTiêu chí 2	Điểm TB Cả năm lớp 12/ Điểm xét tốt nghiệp THPT (CN12)\nPhương thức	100 - Xét tuyển kết quả thi tốt nghiệp THPT\nPhương thức	402 - Xét tuyển kết quả thi ĐGNL\nPhương thức	Xét Ưu tiên/Tuyển thẳng\nĐăng ký ngay\nLiên hệ để được tư vấn\nChương trình tuyển sinh\nEmail\ntuyensinh@ntt.edu.vn\nHotline\nHotline tuyển sinh: 0902 298 300\n0912 298 300\nHọ và tên', NULL, '[\"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/upload/cntt/4.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/cntt/20862916288-ef905f9bef-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/cntt/33141439832-4d1ea59a90-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/cntt/33141541972-8c32f50a30-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/cntt/20862916288-ef905f9bef-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/cntt/33141439832-4d1ea59a90-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/cntt/33141541972-8c32f50a30-k.jpg\"]', NULL, 'active', 0, '2025-11-10 02:31:56', '2025-11-10 02:31:56'),
(9, 51, '7340101', 'Quản trị kinh doanh', 'Khoa Quản trị kinh doanh', NULL, 'https://tuyensinh.ntt.edu.vn/template/images/ic-27.png', 'Cử nhân', '3 năm - 3,5 năm', 'Q12', '55.7 triệu/năm', 'Giới thiệu chung\nBất kỳ doanh nghiệp nào cũng cần SV tốt nghiệp ngành Quản trị Kinh doanh, do đó SV khi ra trường không chỉ dễ dàng tìm kiếm việc làm mà còn có thể chọn cho mình một công việc thích hợp. Thật sự, kinh doanh và quản lý là một công việc năng động, sáng tạo và luôn thay đổi, rất thích hợp với các bạn trẻ có khát vọng trở thành doanh nhân, nhà quản lý nhằm khẳng định mình và làm giàu một cách chính đáng.', NULL, NULL, 'Tốt nghiệp ngành Quản trị Kinh doanh, bạn có thể làm việc trong nhiều lĩnh vực tại các doanh nghiệp, cơ quan tổ chức với các vị trí:\nKinh doanh bất động sản\nKinh doanh tổng hợp\nQuản trị kinh doanh thực phẩm\nKinh doanh thương mại\nhttps://tuyensinh.ntt.edu.vn/upload/qtkd/4.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/qtkd/45490297914-c1ef286d5a-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/qtkd/46214182831-2758c3857b-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/qtkd/44397047340-47e210c601-k.jpg', 'Lấy người học làm trung tâm với chương trình dạy học tiên tiến, cơ sở vật chất hiện đại, áp dụng nhiều phương pháp giảng dạy tích cực, liên minh chiến lược với nhiều DN đặc biệt là đội ngũ giảng viên doanh nhân tham gia vào quá trình đào tạo.\nhttps://tuyensinh.ntt.edu.vn/upload/qtkd/45490297914-c1ef286d5a-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/qtkd/46214182831-2758c3857b-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/qtkd/44397047340-47e210c601-k.jpg', 'Phương thức xét tuyển\n\n\nTiêu chí xét tuyển\nPhương thức	200 - Xét tuyển Học Bạ THPT\nTiêu chí 1	Tổng ĐTB môn học cả năm lớp 12 theo tổ hợp môn (DTB)\nTiêu chí 2	Điểm TB Cả năm lớp 12/ Điểm xét tốt nghiệp THPT (CN12)\nPhương thức	100 - Xét tuyển kết quả thi tốt nghiệp THPT\nPhương thức	402 - Xét tuyển kết quả thi ĐGNL\nPhương thức	Xét Ưu tiên/Tuyển thẳng\nĐăng ký ngay\nLiên hệ để được tư vấn\nChương trình tuyển sinh\nEmail\ntuyensinh@ntt.edu.vn\nHotline\nHotline tuyển sinh: 0902 298 300\n0912 298 300\nHọ và tên', NULL, '[\"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/upload/qtkd/4.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/qtkd/45490297914-c1ef286d5a-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/qtkd/46214182831-2758c3857b-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/qtkd/44397047340-47e210c601-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/qtkd/45490297914-c1ef286d5a-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/qtkd/46214182831-2758c3857b-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/qtkd/44397047340-47e210c601-k.jpg\"]', NULL, 'active', 1, '2025-11-10 02:31:56', '2025-11-09 20:51:22'),
(10, 57, '7340115', 'Marketing', 'Khoa Quản trị kinh doanh', NULL, 'https://tuyensinh.ntt.edu.vn/template/images/ic-27.png', 'Cử nhân', '3 năm - 3,5 năm', 'Q12', '55.7 triệu/năm', 'Giới thiệu chung\nNgành Marketing chuyên đào tạo các khía cạnh: nghiên cứu thị trường, xây dựng thương hiệu, truyền thông, quan hệ công chúng (PR), tổ chức sự kiện,…với các môn học chuyên ngành như: Nghiên cứu thị trường, Quản trị marketing, Truyền thông Marketing tích hợp (IMC), Marketing online, Hành vi người tiêu dùng, Quảng cáo và khuyến mãi, Marketing quốc tế, Marketing dịch vụ, PR,…Sinh viên có khả năng nắm bắt tâm lý và hành vi khách hàng, nghiên cứu thị trường; hành vi người tiêu dùng; hoạch định chiến lược Marketing, xây dựng thương hiệu, nhận biết cơ hội và thách thức trong bối cảnh hội nhập toàn cầu.', 'Chương trình đào tạo ngành Marketing tại Trường ĐH Nguyễn Tất Thành được xây dựng hướng đến chuẩn năng lực, nghĩa là người học được trang bị đầy đủ các năng lực của một chuyên viên Marketing như: Lập kế hoạch Marketing, Tổ chức các hoạt động Marketing, Quản lý các hoạt động Marketing, Kiểm soát các hoạt động Marketing. Đây là các năng lực cốt lõi của các nhà quản trị Marketing.\n\nHơn nữa, chương trình đào tạo có sự kết hợp hài hòa giữa lý thuyết và thực tiễn với sự tham gia của đội ngũ Giảng viên doanh nhân đến từ các Doanh nghiệp, các Tập đoàn lớn trọng và ngoài nước. Sinh viên Trường ĐH Nguyễn Tất Thành còn được trang bị Kỹ năng mềm, Kỹ năng hòa nhập xã hội, tiếng Anh và Tin học đáp ứng yêu cầu từ các Nhà tuyển dụng trong và ngoài nước.', NULL, 'Chuyên viên nghiên cứu phát triển thị trường, quảng cáo, quan hệ công chúng, chăm sóc khách hàng, quản lý và phát triển thương hiệu, quản lý mạng xã hội, chuyên viên SEO… tại các công ty liên doanh, tập đoàn đa quốc gia, các công ty quảng cáo - truyền thông\nGiảng dạy, chuyên gia nghiên cứu và tư vấn chiến lược marketing\nhttps://tuyensinh.ntt.edu.vn/upload/marketing/4.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/marketing/32342079488-f528b28cc1-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/marketing/45301268375-cd240abc4f-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/marketing/32342078108-1bd599461f-k.jpg', 'Lấy người học làm trung tâm với chương trình dạy học tiên tiến, cơ sở vật chất hiện đại, áp dụng nhiều phương pháp giảng dạy tích cực, liên minh chiến lược với nhiều DN đặc biệt là đội ngũ giảng viên doanh nhân tham gia vào quá trình đào tạo.\nhttps://tuyensinh.ntt.edu.vn/upload/marketing/32342079488-f528b28cc1-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/marketing/45301268375-cd240abc4f-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/marketing/32342078108-1bd599461f-k.jpg', 'Phương thức xét tuyển\n\n\nTiêu chí xét tuyển\nPhương thức	200 - Xét tuyển Học Bạ THPT\nTiêu chí 1	Tổng ĐTB môn học cả năm lớp 12 theo tổ hợp môn (DTB)\nTiêu chí 2	Điểm TB Cả năm lớp 12/ Điểm xét tốt nghiệp THPT (CN12)\nPhương thức	100 - Xét tuyển kết quả thi tốt nghiệp THPT\nPhương thức	402 - Xét tuyển kết quả thi ĐGNL\nPhương thức	Xét Ưu tiên/Tuyển thẳng\nĐăng ký ngay\nLiên hệ để được tư vấn\nChương trình tuyển sinh\nEmail\ntuyensinh@ntt.edu.vn\nHotline\nHotline tuyển sinh: 0902 298 300\n0912 298 300\nHọ và tên', NULL, '[\"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/upload/marketing/4.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/marketing/32342079488-f528b28cc1-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/marketing/45301268375-cd240abc4f-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/marketing/32342078108-1bd599461f-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/marketing/32342079488-f528b28cc1-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/marketing/45301268375-cd240abc4f-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/marketing/32342078108-1bd599461f-k.jpg\"]', NULL, 'active', 1, '2025-11-10 02:31:56', '2025-11-10 00:08:19'),
(11, 63, '7340301', 'Kế toán', 'Khoa Tài chính - Kế toán', NULL, 'https://tuyensinh.ntt.edu.vn/template/images/ic-27.png', 'Cử nhân', '3 năm', 'Q12', '53.9 triệu/năm', 'Giới thiệu chung\nĐược đánh giá cao trong nền kinh tế đầy thách thức hiện nay, Kế toán đem đến nhiều cơ hội nghề nghiệp và thăng tiến cho những người có chuyên môn cao trong ngành. Theo kết quả nghiên cứu của Navigos Group (Mạng việc làm và tuyển dụng uy tín tại Việt Nam) thì nhu cầu về ngành kế toán kiểm toán xếp thứ 3 trong số 5 bộ phận chức năng có nhu cầu tuyển dụng cao nhất.', 'CHƯƠNG TRÌNH ĐÀO TẠO\n\n10 lý do để chọn học ngành Kế toán tại trường Đại học Nguyễn Tất Thành (NTTU) để được trang bị kiến thức, kỹ năng và chứng chỉ được công nhận toàn cầu, trở thành ứng viên sáng giá trong các lĩnh vực đòi hỏi chuyên môn sâu về kế toán và phát triển bền vững.\n\nSinh viên ngành Kế toán tại trường Đại học Nguyễn Tất Thành có cơ hội đạt được chứng chỉ CSSCP từ ISCEA – US ( Tổ chức Chuỗi Cung Ứng Toàn Cầu tại Mỹ), giúp nâng cao giá trị bằng cấp với sự công nhận tại 47 quốc gia, mở rộng cơ hội làm việc ở môi trường quốc tế.\nSở hữu chứng chỉ ISCEA giúp sinh viên nổi bật hơn trên thị trường lao động nhờ vào kỹ năng và kiến thức đáp ứng tiêu chuẩn quốc tế, đặc biệt là trong các tập đoàn đa quốc gia.\nChứng chỉ CSSCP cung cấp cho sinh viên kiến thức chuyên sâu về tài chính xanh và quản lý chuỗi cung ứng bền vững, phù hợp với xu hướng phát triển bền vững của doanh nghiệp toàn cầu.\nChương trình đào tạo ngành Kế toán tại trường kết hợp các tiêu chuẩn IFRS và SASB, chuẩn bị cho sinh viên các kiến thức cập nhật và thực tế để đáp ứng nhu cầu của nhà tuyển dụng quốc tế.\nChứng chỉ của ISCEA - US trang bị cho sinh viên khả năng quản lý và báo cáo theo các tiêu chuẩn ESG (Môi trường, Xã hội và Quản trị), một yêu cầu quan trọng trong các doanh nghiệp hiện đại.\nVới chứng chỉ CSSCP, sinh viên không chỉ có cơ hội làm việc mà còn thăng tiến nhanh chóng trong các công ty quốc tế nhờ kỹ năng quản lý chuỗi cung ứng bền vững và tài chính toàn cầu.\nISCEA - US là tổ chức hàng đầu trong lĩnh vực cấp chứng chỉ chuỗi cung ứng, do đó sinh viên có chứng chỉ của ISCEA giúp sinh viên chứng minh năng lực và cam kết với phát triển bền vững.\nTrường đại học Nguyễn Tất Thành kết hợp với các doanh nghiệp lớn để sinh viên thực hành và ứng dụng kiến thức trong môi trường chuyên nghiệp.\nSinh viên có thể được giới thiệu mạng lưới đối tác quốc tế của ISCEA - US để tìm kiếm các cơ hội làm việc, thực tập và phát triển nghề nghiệp.\nSở hữu chứng chỉ của ISCEA - US giúp sinh viên không chỉ có kiến thức mà còn thể hiện uy tín cá nhân và khả năng đáp ứng các tiêu chuẩn toàn cầu, tạo sự khác biệt trong ngành Kế toán.', NULL, 'Tốt nghiệp ngành Kế toán, sinh viên có thể đảm nhận các vị trí quan trọng trong bộ máy kế toán, tài chính và kiểm soát của các tổ chức, doanh nghiệp:\nChuyên viên phụ trách kế toán, kiểm toán; phân tích tài chính doanh nghiệp\nChuyên viên giao dịch ngân hàng, thuế, kiểm soát viên, thủ quỹ, tư vấn tài chính\nNhân viên môi giới chứng khoán, quản lý dự án, nhân viên phòng giao dịch và ngân quỹ\nKế toán trưởng, trưởng phòng kế toán, quản lý tài chính\nNghiên cứu, giảng viên, thanh tra kinh tế\nhttps://tuyensinh.ntt.edu.vn/upload/ke-toan/4.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/ke-toan/28779241722-d431cb1015-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/ke-toan/28268914543-42f05e3f40-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/ke-toan/28599451930-189ebd6680-k.jpg', 'Cơ sở 331 đào tạo sinh viên các ngành về Kinh tế, Kỹ thuật Công nghệ, Xã hội Nhân Văn...được thiết kế với quy mô lớn cùng tổ hợp các khu tiện ích hỗ trợ học tập khác như Hệ thống trung tâm thư viện, phòng tập gym, khu tự học, xưởng thực hành…\nhttps://tuyensinh.ntt.edu.vn/upload/ke-toan/28779241722-d431cb1015-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/ke-toan/28268914543-42f05e3f40-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/ke-toan/28599451930-189ebd6680-k.jpg', 'Phương thức xét tuyển\n\n\nTiêu chí xét tuyển\nPhương thức	200 - Xét tuyển Học Bạ THPT\nTiêu chí 1	Tổng ĐTB môn học cả năm lớp 12 theo tổ hợp môn (DTB)\nTiêu chí 2	Điểm TB Cả năm lớp 12/ Điểm xét tốt nghiệp THPT (CN12)\nPhương thức	100 - Xét tuyển kết quả thi tốt nghiệp THPT\nPhương thức	402 - Xét tuyển kết quả thi ĐGNL\nPhương thức	Xét Ưu tiên/Tuyển thẳng\nĐăng ký ngay\nLiên hệ để được tư vấn\nChương trình tuyển sinh\nEmail\ntuyensinh@ntt.edu.vn\nHotline\nHotline tuyển sinh: 0902 298 300\n0912 298 300\nHọ và tên', NULL, '[\"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/upload/ke-toan/4.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/ke-toan/28779241722-d431cb1015-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/ke-toan/28268914543-42f05e3f40-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/ke-toan/28599451930-189ebd6680-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/ke-toan/28779241722-d431cb1015-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/ke-toan/28268914543-42f05e3f40-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/ke-toan/28599451930-189ebd6680-k.jpg\"]', NULL, 'active', 0, '2025-11-10 02:31:56', '2025-11-10 02:31:56');
INSERT INTO `program_details` (`id`, `major_id`, `major_code`, `major_name`, `faculty_name`, `faculty_phone`, `faculty_website`, `degree_type`, `duration`, `campus_location`, `tuition_fee`, `introduction`, `program_description`, `specializations`, `career_opportunities`, `learning_environment`, `admission_methods`, `admission_criteria`, `images`, `videos`, `status`, `views_count`, `created_at`, `updated_at`) VALUES
(12, 62, '7340201', 'Tài chính - Ngân hàng', 'Khoa Tài chính - Kế toán', NULL, 'https://tuyensinh.ntt.edu.vn/template/images/ic-27.png', 'Cử nhân', '3 năm', 'Q12', '53.5 triệu/năm', 'Giới thiệu chung\nNgành Tài chính - Ngân hàng cung cấp cho sinh viên khả năng phân tích và thẩm định được một dự án đầu tư trên thực tế, đánh giá được rủi ro, lợi nhuận và mức độ hiệu quả của dự án đầu tư. Bên cạnh đó, SV còn biết cách xác định cấu trúc vốn tối ưu trong doanh nghiệp và đánh giá doanh nghiệp, nắm vững được cách xác định thuế giá trị gia tăng, thuế thu nhập doanh nghiệp, thuế thu nhập cá nhân và thuế nhà thầu cho các doanh nghiệp; sử dụng kiến thức thống kê và kinh tế lượng để phân tích thực trạng và đưa ra các giải pháp phù hợp trong quá trình nghiên cứu các hoạt động liên quan đến lĩnh vực tài chính.', 'CHƯƠNG TRÌNH ĐÀO TẠO\n\n10 lý do nổi bật để chọn ngành Tài chính – Ngân hàng của Đại học Nguyễn Tất Thành để giúp người học không chỉ đáp ứng mà còn dẫn đầu trong những yêu cầu mới của ngành: \n\nSinh viên được học chương trình Tài chính – Ngân hàng kết hợp với các kiến thức chuỗi cung ứng bền vững, giúp họ hiểu sâu về quản lý tài chính trong bối cảnh kinh tế toàn cầu và bền vững.\nNTTU hợp tác với tổ chức ISCEA – US (chuỗi Cung ứng Toàn Cầu) để cung cấp chứng chỉ CSSCP, giúp sinh viên có lợi thế cạnh tranh lớn khi ứng tuyển vào các vị trí liên quan đến tài chính xanh và bền vững.\nVới chứng chỉ của ISCEA, sinh viên không chỉ có kiến thức sâu rộng về chuỗi cung ứng bền vững mà còn nắm vững các nguyên tắc tài chính xanh, khung đầu tư xanh và các quy chuẩn báo cáo quốc tế IFRS và SASB. Điều này giúp họ không chỉ hiểu mà còn thực thi các chiến lược phát triển bền vững, nâng cao giá trị lâu dài cho doanh nghiệp.\nChứng chỉ của ISCEA được công nhận trên toàn cầu, mở rộng phạm vi ứng tuyển của sinh viên đến các thị trường lớn và đa dạng, nơi nhu cầu về chuyên gia tài chính am hiểu về ESG ngày càng cao.\nViệc trang bị chứng chỉ này không chỉ là lợi thế cạnh tranh mà còn giúp sinh viên đáp ứng tốt các yêu cầu ngày càng khắt khe trong lĩnh vực tài chính – ngân hàng hiện nay.\nChương trình học chú trọng vào tính thực tiễn, giúp sinh viên dễ dàng áp dụng kiến thức vào thực tiễn, đặc biệt trong quản lý rủi ro và các hoạt động đầu tư bền vững.\nSinh viên có định hướng rõ ràng trong các lĩnh vực tài chính gắn với mục tiêu phát triển bền vững, một yếu tố quan trọng mà các doanh nghiệp hàng đầu đang tìm kiếm.\nSinh viên có cơ hội thực tập tại các doanh nghiệp tiên phong trong lĩnh vực tài chính và chuỗi cung ứng, giúp họ hiểu rõ hơn về môi trường làm việc thực tế.\nSinh viên ngành Tài Chính – ngân hàng được cấp chứng chỉ CSSCP của ISCEA – US ngay khi các em tốt nghiệp được công nhận toàn cầu, sinh viên có cơ hội phát triển sự nghiệp không chỉ trong nước mà còn ở các thị trường quốc tế.\nSinh viên ra trường có kỹ năng và kiến thức chuyên sâu về tài chính bền vững, giúp họ tạo sự khác biệt so với sinh viên các trường khác trên thị trường lao động.', NULL, 'Sinh viên tốt nghiệp ngành Tài chính – Ngân hàng sẽ dễ dàng tìm việc ở các vị trí sau:\nChuyên viên tại các định chế tài chính\nChuyên viên tài chính của các doanh nghiệp, cơ quan Nhà nước\nChuyên viên tư vấn và phân tích tài chính, kinh doanh tiền tệ\nNghiên cứu, giảng dạy trong lĩnh vực tài chính và ngân hàng\nhttps://tuyensinh.ntt.edu.vn/upload/tcnh/5.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/tcnh/5.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/tcnh/28779278592-23d6b88dd6-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/tcnh/28883965985-7384c3b8d4-k.jpg', 'Nhiều chương trình học của nhà trường được thiết kế tích hợp với thực tế thông qua các học phần mô phỏng, giúp SV hiểu rõ môi trường thực tế trong quá trình học.\nhttps://tuyensinh.ntt.edu.vn/upload/tcnh/5.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/tcnh/28779278592-23d6b88dd6-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/tcnh/28883965985-7384c3b8d4-k.jpg', 'Phương thức xét tuyển\n\n\nTiêu chí xét tuyển\nPhương thức	200 - Xét tuyển Học Bạ THPT\nTiêu chí 1	Tổng ĐTB môn học cả năm lớp 12 theo tổ hợp môn (DTB)\nTiêu chí 2	Điểm TB Cả năm lớp 12/ Điểm xét tốt nghiệp THPT (CN12)\nPhương thức	100 - Xét tuyển kết quả thi tốt nghiệp THPT\nPhương thức	402 - Xét tuyển kết quả thi ĐGNL\nPhương thức	Xét Ưu tiên/Tuyển thẳng\nĐăng ký ngay\nLiên hệ để được tư vấn\nChương trình tuyển sinh\nEmail\ntuyensinh@ntt.edu.vn\nHotline\nHotline tuyển sinh: 0902 298 300\n0912 298 300\nHọ và tên', NULL, '[\"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/upload/tcnh/5.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/tcnh/5.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/tcnh/28779278592-23d6b88dd6-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/tcnh/28883965985-7384c3b8d4-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/tcnh/5.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/tcnh/28779278592-23d6b88dd6-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/tcnh/28883965985-7384c3b8d4-k.jpg\"]', NULL, 'active', 0, '2025-11-10 02:31:56', '2025-11-10 02:31:56'),
(13, 65, '7380101', 'Luật', 'Khoa Luật', NULL, 'https://tuyensinh.ntt.edu.vn/template/images/ic-27.png', 'Cử nhân', '3.5 năm', 'Q12', '45.4 triệu/năm', 'Giới thiệu chung\nHiện nay, nhân lực ngành luật đang có nhu cầu lớn trên thị trường lao động do kết quả của quá trình phát triển kinh tế và đời sống nhân dân. Các doanh nghiệp, cá nhân có nhu cầu sử dụng dịch vụ pháp lý lớn hơn giai đoạn trước đây rất nhiều, do đó, ngành luật là một ngành có cơ hội nghề nghiệp rất lớn. Điều này cho thấy ngành luật là một ngành học ra đời nhằm đáp ứng nhu cầu về nhân lực của xã hội, một ngành học “đắt giá” trong thời điểm hiện tại.', 'Chương trình đào tạo: Chi tiết\n\nVới 10 năm kinh nghiệp trong lĩnh vực đào tạo trình độ cử nhân, Khoa Luật - Trường ĐH Nguyễn Tất Thành đã thiết kế chương trình đào tạo phù hợp với người học đáp ứng được nhu cầu của xã hội.\n\nSinh viên theo học sẽ được trang bị những kiến thức đại cương và khoa học cơ bản theo quy định của Bộ GD & ĐT, bên cạnh đó còn được tiếp cận với các môn học thuộc khối kiến thức cơ sở ngành như: Lý luận chung về Nhà nước và Pháp luật, Luật Hiến pháp, Luật Hành chính, Luật Hình sự, Luật Dân sự, Luật Lao động… Đây là nền tảng để sinh viên nghiên cứu các môn học chuyên sâu thuộc các chuyên ngành Luật Hành chính, Luật Dân sự và Luật Hình sự như: Pháp luật về chính quyền địa phương, Pháp luật về phòng chống tham nhũng, Tội phạm học, Khoa học điều tra hình sự, Luật sở hữu trí tuệ, Pháp luật về hợp đồng thương mại…\n\nBên cạnh những môn học trang bị kiến thức sinh viên còn được tiếp cận với các môn học kĩ năng trong suốt quá trình học để tăng cường kĩ năng năng nghề nghiệp với phương châm “học đi đôi với hành”, do đó, người học còn được tiếp cận với các hồ sơ vụ việc thực tế, đi thực hành tại các cơ sở liên kết của Khoa. Xuyên suốt quá trình đạo tạo hướng đến mục tiêu khi sinh viên ra trường bảo đảm “Vững kiến thức, chắc kĩ năng”.', NULL, 'Nhu cầu về nguồn nhân lực pháp luật của xã hội đang rất lớn, do vậy người học có nhiều cơ hội nghề nghiệp sau khi tốt nghiệp như:\nCông tác tại các cơ quan tư pháp (Toà án, Viện kiểm sát, Cơ quan thi hành án và các cơ quan bổ trợ tư pháp khác) ; Thi tuyển vào lực lượng công an nhân dân;\nCán bộ tư pháp, hộ tịch cấp xã, phường, cán bộ phòng tư pháp cấp huyện, sở tư pháp cấp tỉnh và bộ phận pháp chế của các đơn vị công lập;\nCông tác tại các văn phòng luật sư, công chứng, thừa phát lại, công ty dịch vụ pháp lý…;\nLàm việc tại bộ phận pháp chế, nhân sự của các doanh nghiệp;\nTiếp tục học lên lấy chứng chỉ hành nghề Luật sư, Thừa phát lại, Công chứng viên hoặc học tập, nghiên cứu tại các cơ sở đào tạo luật trong và ngoài công lập.\nhttps://tuyensinh.ntt.edu.vn/upload/luat-kinh-te/4.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/luat-kinh-te/46136815382-ec2115f6fa-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/luat-kinh-te/5.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/luat-kinh-te/6.jpg', NULL, 'Phương thức xét tuyển\n\n\nTiêu chí xét tuyển\nPhương thức	200 - Xét tuyển Học Bạ THPT\nTiêu chí 1	Tổng ĐTB môn học cả năm lớp 12 theo tổ hợp môn (DTB)\nTiêu chí 2	Điểm TB Cả năm lớp 12/ Điểm xét tốt nghiệp THPT (CN12)\nPhương thức	100 - Xét tuyển kết quả thi tốt nghiệp THPT\nPhương thức	402 - Xét tuyển kết quả thi ĐGNL\nPhương thức	Xét Ưu tiên/Tuyển thẳng\nĐăng ký ngay\nLiên hệ để được tư vấn\nChương trình tuyển sinh\nEmail\ntuyensinh@ntt.edu.vn\nHotline\nHotline tuyển sinh: 0902 298 300\n0912 298 300\nHọ và tên', NULL, '[\"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/upload/luat-kinh-te/4.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/luat-kinh-te/46136815382-ec2115f6fa-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/luat-kinh-te/5.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/luat-kinh-te/6.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/luat-kinh-te/46136815382-ec2115f6fa-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/luat-kinh-te/5.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/luat-kinh-te/6.jpg\"]', NULL, 'active', 0, '2025-11-10 02:31:56', '2025-11-10 02:31:56'),
(14, 66, '7380107', 'Luật kinh tế', 'Khoa Luật', NULL, 'https://tuyensinh.ntt.edu.vn/template/images/ic-27.png', 'Cử nhân', '4 năm', 'Q12', '43 triệu/năm', 'Giới thiệu chung\nViệc Việt Nam gia nhập các tổ chức kinh tế lớn như TPP, ASEAN, APEC, WTO không chỉ mở ra cơ hội cho các doanh nghiệp trong nước phát triển mà còn tạo điều kiện cho nhiều tổ chức doanh nghiệp, tập đoàn có vốn đầu tư nước ngoài tham gia đầu tư vào nền kinh tế nước ta. Trước thực trạng này, hành lang pháp lý và các vấn đề liên quan đến chính sách kinh tế cần được bảo đảm. Sự nhạy bén và am tường kiến thức của các chuyên gia về Luật Kinh tế sẽ góp phần đảm bảo quá trình vận hành bền vững cho doanh nghiệp, do đó rất nhiều doanh nghiệp cần đội ngũ nhân lực nắm rõ pháp chế để triển khai các hoạt động kinh doanh đúng pháp luật.', 'CHƯƠNG TRÌNH ĐÀO TẠO\n\nSV học ngành Luật Kinh tế không chỉ được đào tạo để theo đuổi nghề luật sư mà còn có thể hoạt động ở các lĩnh vực liên quan khác như kinh tế, dân sự, làm việc trong các cơ quan hành chính, tư pháp, viện kiểm sát, tòa án, các tổ chức quốc tế, tổ chức phi chính phủ.\n\nSau khi học kiến thức đại cương về khoa học xã hội, SV ngành Luật Kinh tế được truyền thụ kiến thức giáo dục chuyên nghiệp về Luật Dân sự, Luật Hình sự, Luật Tố tụng…Ngoài ra, nhà trường còn trang bị cho SV các kiến thức chuyên ngành như Luật Doanh nghiệp, Luật Cạnh tranh, Luật Đầu tư… cùng nhiều môn học chuyên sâu về pháp luật, thực tiễn pháp lý, pháp luật trong kinh doanh; nghiên cứu và xử lý những vấn đề pháp lý đặt ra trong thực tiễn hoạt động kinh doanh của doanh nghiệp, quản lý nhà nước đối với  doanh nghiệp…. \n\nNhằm đào tạo nguồn nhân lực chất lượng cao, đáp ứng được nhu cầu của xã hội, trường ĐH Nguyễn Tất Thành còn quan tâm và đầu tư rèn luyện cho sinh viên các kỹ năng về ngoại ngữ, tin học, kỹ năng giao tiếp, kỹ năng xử lý tình huống, kỹ năng giải quyết vấn đề, kỹ năng đàm phán…\n\nVới đội ngũ giảng viên giàu kinh nghiệm hiểu biết sâu về luật pháp và chương trình đào tạo được thiết kế phù hợp, SV đến với ngành Luật Kinh tế, trường ĐH Nguyễn Tất Thành, sẽ có cơ hội được thực hành và xử lý tình huống pháp luật thông qua phương pháp giáo dục “mô phỏng” phiên tòa giả định; tham dự, tập sự tại các phiên tòa, văn phòng luật sư để phát triển toàn diện kỹ năng chuyên môn và tiếp cận với nhiều cơ hội nghề nghiệp.\n\nTốt nghiệp ngành Luật Kinh tế trường ĐH Nguyễn Tất Thành, SV sẽ đủ chuẩn để theo học ở các bậc cao hơn về luật học như thạc sĩ, nghiên cứu sinh luật học tại các cơ sở đào tạo trong và ngoài nước hoặc tiếp tục học các khóa đào tạo nghiệp vụ chức danh tư pháp (thẩm phán, luật sư, thư kí tòa án, kiểm sát viên, công chứng viên…).', NULL, 'Công chức, viên chức, chuyên viên phụ trách pháp lý tại các cơ quan Nhà nước như: tòa án các cấp, các cơ quan của Quốc hội, Viện kiểm sát, ngành công an, các Bộ/Ban/ Ngành của Chính phủ, ủy ban nhân dân, sở, phòng, ban ở địa phương\nChuyên viên pháp lý doanh nghiệp phụ trách công việc liên quan đến đàm phán, soạn thảo, ký kết hợp đồng; đề xuất giải pháp xử lý tình huống pháp lý trong kinh doanh\nChuyên viên tư vấn pháp lý tại văn phòng luật sư, công ty luật, trung tâm hòa giải thương mại, văn phòng công chứng\nTham gia nghiên cứu, giảng dạy tại các cơ sở đào tạo luật\nhttps://tuyensinh.ntt.edu.vn/upload/luat-kinh-te/4.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/luat-kinh-te/46136815382-ec2115f6fa-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/luat-kinh-te/5.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/luat-kinh-te/6.jpg', 'Cơ sở 331 đào tạo sinh viên các ngành về Kinh tế, Kỹ thuật Công nghệ, Xã hội Nhân Văn...được thiết kế với quy mô lớn cùng tổ hợp các khu tiện ích hỗ trợ học tập khác như Hệ thống trung tâm thư viện, phòng tập gym, khu tự học, xưởng thực hành…\nhttps://tuyensinh.ntt.edu.vn/upload/luat-kinh-te/46136815382-ec2115f6fa-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/luat-kinh-te/5.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/luat-kinh-te/6.jpg', 'Phương thức xét tuyển\n\n\nTiêu chí xét tuyển\nPhương thức	200 - Xét tuyển Học Bạ THPT\nTiêu chí 1	Tổng ĐTB môn học cả năm lớp 12 theo tổ hợp môn (DTB)\nTiêu chí 2	Điểm TB Cả năm lớp 12/ Điểm xét tốt nghiệp THPT (CN12)\nPhương thức	100 - Xét tuyển kết quả thi tốt nghiệp THPT\nPhương thức	402 - Xét tuyển kết quả thi ĐGNL\nPhương thức	Xét Ưu tiên/Tuyển thẳng\nĐăng ký ngay\nLiên hệ để được tư vấn\nChương trình tuyển sinh\nEmail\ntuyensinh@ntt.edu.vn\nHotline\nHotline tuyển sinh: 0902 298 300\n0912 298 300\nHọ và tên', NULL, '[\"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/upload/luat-kinh-te/4.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/luat-kinh-te/46136815382-ec2115f6fa-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/luat-kinh-te/5.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/luat-kinh-te/6.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/luat-kinh-te/46136815382-ec2115f6fa-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/luat-kinh-te/5.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/luat-kinh-te/6.jpg\"]', NULL, 'active', 1, '2025-11-10 02:31:56', '2025-11-14 01:46:33'),
(15, 85, '7220201', 'Ngôn ngữ Anh', 'Khoa Ngoại ngữ', NULL, 'https://tuyensinh.ntt.edu.vn/template/images/ic-27.png', 'Cử nhân', '3.5 năm', 'Q12, Q7', '58.3 triệu/năm', 'Giới thiệu chung\nNếu bạn mong muốn sử dụng tiếng Anh một cách thành thạo và có niềm đam mê tìm hiểu chuyên sâu về ngôn ngữ, văn hoá và con người tại các quốc gia sử dụng tiếng Anh, thì ngành Ngôn ngữ Anh sẽ là một lựa chọn thú vị dành cho bạn! Tại trường Đại học Nguyễn Tất Thành, sinh viên ngành Ngôn ngữ Anh được tham gia các hoạt động trải nghiệm văn hoá nước ngoài giúp sinh viên có khả năng giao tiếp bằng tiếng Anh lưu loát, kỹ năng mềm linh hoạt, thích ứng nhanh với môi trường học tập và làm việc quốc tế.', 'Chương trình đào tạo\nCHƯƠNG TRÌNH ĐÀO TẠO\n\nCác chuyên ngành của ngành NNA:\n\nTiếng Anh thương mại: Theo học chuyên ngành này, sinh viên được đào tạo kiến thức tiếng Anh chuyên sâu thuộc lĩnh vực kinh doanh thương mại và quan hệ quốc tế. Ngoài ra, các bạn còn được chú trong rèn luyện những kỹ năng như: kỹ năng truyền thông và giao tiếp, kỹ năng thuyết trình, năng lực hợp tác, quản lý, thuyết phục, đàm phán.\nBiên – phiên dịch: Chuyên ngành này đào tạo những kiến thức chuyên sâu về ngôn ngữ Anh như văn phong, ngữ âm, cú pháp, ngữ nghĩa, phân tích so sánh đối chiếu, và văn hóa của các nước sử dụng tiếng Anh. Bên cạnh kiến thức ngôn ngữ và văn hoá, các bạn còn được trau dồi các kỹ năng như: biên phiên dịch, thủ thuật dịch thuật, vốn ngữ pháp đặc thù, các thuật ngữ cơ bản trong các lĩnh vực chuyên ngành để diễn đạt thông tin đầy đủ và chính xác với ngôn ngữ gốc.\nPhương pháp giảng dạy tiếng Anh: bên cạnh kiến thức chuyên sâu về tiếng Anh như ngữ âm, cú pháp, và ngữ nghĩa phục vụ cho nhu cầu giảng dạy, sinh viên còn được trang bị kiến thức về giảng dạy, kiểm tra đánh giá, thiết kế chương trình và tài liệu giảng dạy, kỹ thuật thuyết giảng, và tâm lý học để có thể giảng dạy tiếng Anh tại các trường trung học, cao đẳng, đại học.\nSư phạm mầm non: Với xu hướng quốc tế hóa trong các trường mầm non, cử nhân Ngôn ngữ Anh - chuyên ngành Sư phạm mầm non là ngành học sáng giá cho những bạn trẻ muốn trở thành giáo viên tiếng Anh tại các trường mầm non, trung tâm ngoại ngữ hoặc có mục tiêu nghiên cứu xa hơn về Ngôn ngữ Anh.', NULL, 'Giảng dạy tiếng Anh trong các trường học từ mầm non đến THPT, các trung tâm Anh ngữ, trường quốc tế\nTư vấn ngôn ngữ, du học, đào tạo kỹ năng giao tiếp tiếng Anh\nLàm trong lĩnh vực du lịch, khách sạn, tổ chức sự kiện, sales - marketing, truyền thông, chăm sóc khách hàng\nDịch giả, phiên dịch viên chuyên nghiệp\nTham gia công tác nghiên cứu ngôn ngữ, văn hóa\nhttps://tuyensinh.ntt.edu.vn/upload/ngon-ngu-anh/4.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/ngon-ngu-anh/gtk-1.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/ngon-ngu-anh/ngon-ngu-anh-2048x1365.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/ngon-ngu-anh/cc3a2u20le1baa1c20be1bb9920he1bb8dc20te1baadp20qua20tre1baa3i20nghie1bb87m20sinh20vic3aan20ngc3a0nh20ngc3b4n20nge1bbaf20anh20hc6b0e1bb9bng20de1baabn20khc3a1ch20nc6b0e1bb9b.jpg', 'Cơ sở 331 đào tạo sinh viên các ngành về Kinh tế, Kỹ thuật Công nghệ, Xã hội Nhân Văn...được thiết kế với quy mô lớn cùng tổ hợp các khu tiện ích hỗ trợ học tập khác như Hệ thống trung tâm thư viện, phòng tập gym, khu tự học, xưởng thực hành…\nhttps://tuyensinh.ntt.edu.vn/upload/ngon-ngu-anh/gtk-1.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/ngon-ngu-anh/ngon-ngu-anh-2048x1365.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/ngon-ngu-anh/cc3a2u20le1baa1c20be1bb9920he1bb8dc20te1baadp20qua20tre1baa3i20nghie1bb87m20sinh20vic3aan20ngc3a0nh20ngc3b4n20nge1bbaf20anh20hc6b0e1bb9bng20de1baabn20khc3a1ch20nc6b0e1bb9b.jpg', 'Phương thức xét tuyển\n\n\nTiêu chí xét tuyển\nPhương thức	200 - Xét tuyển Học Bạ THPT\nTiêu chí 1	Tổng ĐTB môn học cả năm lớp 12 theo tổ hợp môn (DTB)\nTiêu chí 2	Điểm TB Cả năm lớp 12/ Điểm xét tốt nghiệp THPT (CN12)\nPhương thức	100 - Xét tuyển kết quả thi tốt nghiệp THPT\nPhương thức	402 - Xét tuyển kết quả thi ĐGNL\nPhương thức	Xét Ưu tiên/Tuyển thẳng\nĐăng ký ngay\nLiên hệ để được tư vấn\nChương trình tuyển sinh\nEmail\ntuyensinh@ntt.edu.vn\nHotline\nHotline tuyển sinh: 0902 298 300\n0912 298 300\nHọ và tên', NULL, '[\"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/upload/ngon-ngu-anh/4.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/ngon-ngu-anh/gtk-1.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/ngon-ngu-anh/ngon-ngu-anh-2048x1365.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/ngon-ngu-anh/cc3a2u20le1baa1c20be1bb9920he1bb8dc20te1baadp20qua20tre1baa3i20nghie1bb87m20sinh20vic3aan20ngc3a0nh20ngc3b4n20nge1bbaf20anh20hc6b0e1bb9bng20de1baabn20khc3a1ch20nc6b0e1bb9b.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/ngon-ngu-anh/gtk-1.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/ngon-ngu-anh/ngon-ngu-anh-2048x1365.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/ngon-ngu-anh/cc3a2u20le1baa1c20be1bb9920he1bb8dc20te1baadp20qua20tre1baa3i20nghie1bb87m20sinh20vic3aan20ngc3a0nh20ngc3b4n20nge1bbaf20anh20hc6b0e1bb9bng20de1baabn20khc3a1ch20nc6b0e1bb9b.jpg\"]', NULL, 'active', 0, '2025-11-10 02:31:56', '2025-11-10 02:31:56'),
(16, 86, '7220204', 'Ngôn ngữ Trung Quốc', 'Khoa Ngoại ngữ', NULL, 'https://tuyensinh.ntt.edu.vn/template/images/ic-27.png', 'Cử nhân', '3.5 năm', 'Q12, Q7', '45.4 triệu/năm', 'Giới thiệu chung\nCùng với ngành Ngôn ngữ Anh, ngành Đông Phương học ( gồm phân ngành tiếng Nhật và tiếng Hàn), ngành Tiếng Việt và văn hóa Việt Nam, Ngành Ngôn ngữ Trung quốc là một trong năm ngành đào tạo của Khoa Ngoại ngữ trường ĐH Nguyễn Tất Thành. Với xu hướng hội nhập trong những năm gần đây, NNTQ là một ngành học “hot” được lựa chọn với tỷ lệ việc làm sau tốt nghiệp là 100%. Ngành NNTQ với định hướng chuyên ngành Biên phiên dịch là một chiếc chìa khóa đa năng giúp các bạn trẻ đam mê tiếng Trung mở ra nhiều hướng đi, nhiều sự lựa chọn khác nhau sau khi tốt nghiệp.', 'Chương trình đào tạo ngành NNTQ với 143 tín chỉ, thời gian học là 3 năm rưỡi (10 học kỳ) cung cấp cho sinh viên những kiến thức và kỹ năng cần thiết, mang tính ứng dụng , thực hành cao với các môn học thuộc khối kiến thức đại cương, khối kiến thức cơ sở ngành, khối kiến thức chuyên ngành và các kỹ năng mềm giúp sinh viên có một nền tảng vững chắc để bước tiếp trên những con đường khác nhau thuộc nhiều lĩnh vực khác nhau.\n\nTuân thủ triết lý đào tạo của nhà trường là Thực học-Thực hành-Thực danh-Thực nghiệp, các hình thức thực hành ngôn ngữ phong phú, đa dạng được lồng ghép sinh động trong các môn học như ghi âm, quay clip đối thoại theo tình huống, quay clip theo các chủ đề, lồng tiếng phim, thuyết trình…. giúp tạo môi trường thực hành và phát huy khả năng sáng tạo của sinh viên. Ngoài ra, sinh viên ngành NNTQ còn được tham gia vào Câu lạc bộ tiếng Trung với các nhiều hình thức phong phú như sinh hoạt theo chủ điểm văn hóa, giao lưu với sinh viên các khoa, các trường khác, tham gia các cuộc thi mang tính học thuật của ngành…Ngoài việc là sân chơi học thuật bổ ích, hoạt động Câu lạc bộ còn nâng cao tình đoàn kết, giúp đỡ nhau học tập cùng tiến bộ giữa sinh viên trong ngành. Bên cạnh đó, với sự gắn kết mật thiết với các doanh nghiệp có nhu cầu tuyển dụng nhân sự tiếng Trung ở TP.HCM cũng như các tỉnh lân cận, sinh viên còn được tham quan thực tế tại các doanh nghiệp, tìm hiểu và tìm kiếm cơ hội thực tập cũng như cơ hội việc làm sau khi tốt nghiệp.', NULL, 'Biên - phiên dịch viên, nhân viên, chuyên viên hành chính, thư ký văn phòng, trợ lý ở các bộ phận khác nhau trong các công ty Trung Quốc hoặc có hợp tác với Trung Quốc\nHướng dẫn viên du lịch hoặc làm việc trong các công ty lữ hành, khách sạn, nhà hàng\nPhóng viên, biên tập viên tại các cơ quan thông tấn báo chí\nTiếp viên hàng không, nhân viên tại các cảng hàng không\nGiảng dạy tiếng Trung Quốc tại các trường và trung tâm ngoại ngữ\nhttps://tuyensinh.ntt.edu.vn/upload/ngon-ngu-trung/4.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/ngon-ngu-trung/39137752-1011663478993849-9095953181954801664-n.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/ngon-ngu-trung/chc6b0c6a1ng20trc3acnh20du20he1bb8dc20nge1baafn20he1baa1n20te1baa1i20c490h20bc3a1ch20khoa20que1babf20lc3a2m-trung20que1bb91c.jpg', 'Cơ sở 331 đào tạo sinh viên các ngành về Kinh tế, Kỹ thuật Công nghệ, Xã hội Nhân Văn...được thiết kế với quy mô lớn cùng tổ hợp các khu tiện ích hỗ trợ học tập khác như Hệ thống trung tâm thư viện, phòng tập gym, khu tự học, xưởng thực hành…\nhttps://tuyensinh.ntt.edu.vn/upload/ngon-ngu-trung/39137752-1011663478993849-9095953181954801664-n.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/ngon-ngu-trung/chc6b0c6a1ng20trc3acnh20du20he1bb8dc20nge1baafn20he1baa1n20te1baa1i20c490h20bc3a1ch20khoa20que1babf20lc3a2m-trung20que1bb91c.jpg', 'Phương thức xét tuyển\n\n\nTiêu chí xét tuyển\nPhương thức	200 - Xét tuyển Học Bạ THPT\nTiêu chí 1	Tổng ĐTB môn học cả năm lớp 12 theo tổ hợp môn (DTB)\nTiêu chí 2	Điểm TB Cả năm lớp 12/ Điểm xét tốt nghiệp THPT (CN12)\nPhương thức	100 - Xét tuyển kết quả thi tốt nghiệp THPT\nPhương thức	402 - Xét tuyển kết quả thi ĐGNL\nPhương thức	Xét Ưu tiên/Tuyển thẳng\nĐăng ký ngay\nLiên hệ để được tư vấn\nChương trình tuyển sinh\nEmail\ntuyensinh@ntt.edu.vn\nHotline\nHotline tuyển sinh: 0902 298 300\n0912 298 300\nHọ và tên', NULL, '[\"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/upload/ngon-ngu-trung/4.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/ngon-ngu-trung/39137752-1011663478993849-9095953181954801664-n.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/ngon-ngu-trung/chc6b0c6a1ng20trc3acnh20du20he1bb8dc20nge1baafn20he1baa1n20te1baa1i20c490h20bc3a1ch20khoa20que1babf20lc3a2m-trung20que1bb91c.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/ngon-ngu-trung/39137752-1011663478993849-9095953181954801664-n.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/ngon-ngu-trung/chc6b0c6a1ng20trc3acnh20du20he1bb8dc20nge1baafn20he1baa1n20te1baa1i20c490h20bc3a1ch20khoa20que1babf20lc3a2m-trung20que1bb91c.jpg\"]', NULL, 'active', 0, '2025-11-10 02:31:56', '2025-11-10 02:31:56'),
(17, 91, '7810101', 'Du lịch', 'Khoa Du lịch', NULL, 'https://tuyensinh.ntt.edu.vn/template/images/ic-27.png', 'Cử nhân', '3 năm', 'Q12', '48.2 triệu/năm', 'Giới thiệu chung\nDu lịch là ngành kinh tế dịch vụ tổng hợp mang lại nội dung văn hoá sâu sắc, có tính liên ngành, liên vùng và xã hội hoá cao. Ngày nay, nhu cầu nhân lực của ngành ngày càng gia tăng, mở ra nhiều cơ hội nghề nghiệp vô cùng tiềm năng, thu hút được sự quan tâm của đông đảo học sinh, sinh viên. Tại Việt Nam, nguồn nhân lực lành nghề, chuyên môn cao cho ngành du lịch được đánh giá là khan hiếm.', 'CHƯƠNG TRÌNH ĐÀO TẠO\n\nNgành Du lịch là ngành kinh tế tổng hợp, liên quan đến lĩnh vực lưu trú, ăn uống, tham quan, giải trí,…Người học du lịch sẽ được tìm hiểu sâu về lịch sử, văn hóa, đia lý, tôn giáo, tín ngưỡng cũng như quản lý ngành.\n\nKiến thức: Sinh viên ngành Du lịch cung cấp các kiến thức nền tảng về ngành như lịch sử; văn hóa; địa lý; tôn giáo; tín ngưỡng cho đến kiến thức cốt lõi ngành như hướng dẫn du lịch nội địa và quốc tế; điều hành tour nội địa và quốc tế; tổ chức sự kiện; nghiệp vụ xuất nhập cảnh; quản trị dư án kinh doanh lữ hành; quản trị kinh doanh du lịch.\n\nKỹ năng: Sinh viên ngành Du lịch được rèn luyện các kỹ năng trực tiếp tham gia làm việc tại các cơ sở kinh doanh du lịch như doanh nghiệp lữ hành, khách sạn; tại các cơ quan quản lý nhà nước trong lĩnh vực Văn hóa, Thể thao và Du lịch từ trung ương đến địa phương hoăc tại các cơ sở nghiên cứu, đào tạo về du lịch; có năng lực để đảm nhận vai trò quản lý hoặc điều hành trong hoạt động du lịch cũng như giải quyết được những tình huống diễn ra trong thực tế; có kỹ năng giao tiếp, kỹ năng làm việc theo nhóm chuyên nghiệp, kỹ năng giải quyết vấn đề, kỹ năng quản lý thời gian hiệu quả trong phục vụ khách du lịch nội địa và quốc tế.\n\nThái độ tự chủ và chịu trách nhiệm: Thích ứng với sự thay đổi trong nhiều bối cảnh, định hướng tương lại rõ ràng, thể hiện động cơ khởi nghiệp.', NULL, 'Chuyên viên quản lý Nhà nước về du lịch\nChuyên viên làm việc tại các ban quản lý các khu và điểm du lịch\nNhân viên điều hành tour, tư vấn, bán hàng, xúc tiến và quảng bá du lịch tại các doanh nghiệp du lịch\nTham gia công tác nghiên cứu và giảng dạy\nhttps://tuyensinh.ntt.edu.vn/upload/du-lich/4.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/du-lich/28479071073-d7558ba4b2-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/du-lich/28479101883-4628e1ebd0-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/du-lich/28811006600-dcf0171968-k.jpg', 'Sinh viên được học tập trong môi trường năng động, đầy đủ với các thiết bị tiện nghi, hiện đại theo tiêu chuẩn 5 sao cùng tổ hợp các khu tiện ích hỗ trợ học tập khác như: Hệ thống trung tâm thư viện, phòng tập gym, khu tự học, xưởng thực hành\nhttps://tuyensinh.ntt.edu.vn/upload/du-lich/28479071073-d7558ba4b2-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/du-lich/28479101883-4628e1ebd0-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/du-lich/28811006600-dcf0171968-k.jpg', 'Phương thức xét tuyển\n\n\nTiêu chí xét tuyển\nPhương thức	200 - Xét tuyển Học Bạ THPT\nTiêu chí 1	Tổng ĐTB môn học cả năm lớp 12 theo tổ hợp môn (DTB)\nTiêu chí 2	Điểm TB Cả năm lớp 12/ Điểm xét tốt nghiệp THPT (CN12)\nPhương thức	100 - Xét tuyển kết quả thi tốt nghiệp THPT\nPhương thức	402 - Xét tuyển kết quả thi ĐGNL\nPhương thức	Xét Ưu tiên/Tuyển thẳng\nĐăng ký ngay\nLiên hệ để được tư vấn\nChương trình tuyển sinh\nEmail\ntuyensinh@ntt.edu.vn\nHotline\nHotline tuyển sinh: 0902 298 300\n0912 298 300\nHọ và tên', NULL, '[\"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/upload/du-lich/4.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/du-lich/28479071073-d7558ba4b2-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/du-lich/28479101883-4628e1ebd0-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/du-lich/28811006600-dcf0171968-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/du-lich/28479071073-d7558ba4b2-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/du-lich/28479101883-4628e1ebd0-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/du-lich/28811006600-dcf0171968-k.jpg\"]', NULL, 'active', 0, '2025-11-10 02:31:56', '2025-11-10 02:31:56'),
(18, 92, '7810201', 'Quản trị khách sạn', 'Khoa Du lịch', NULL, 'https://tuyensinh.ntt.edu.vn/template/images/ic-27.png', 'Cử nhân', '3 năm', 'Q12', '47.3 triệu/năm', 'Giới thiệu chung\nNgành quản trị khách sạn là một lĩnh vực quan trọng trong ngành du lịch và dịch vụ. Đây là lĩnh vực tập trung vào việc quản lý, giám sát và vận hành các khách sạn, resort và các cơ sở lưu trú khác để đảm bảo sự hài lòng của khách hàng và tạo ra trải nghiệm đáng nhớ cho du khách cũng như phát triển và thực hiện các chiến lược để cải thiện hiệu suất và lợi nhuận của khách sạn.', 'CHƯƠNG TRÌNH ĐÀO TẠO\n\nSinh viên ngành Quản trị khách sạn của Trường ĐH Nguyễn Tất Thành được trang bị những kiến thức chuyên môn về quản trị doanh nghiệp, phương pháp lập kế hoạch kinh doanh, tổ chức hoạt động kinh doanh và tạo lập nên các doanh nghiệp, đặc biệt là những doanh nghiệp trong lĩnh vực lưu trú với nhiều quy mô và cấp độ khác nhau. Chương trình đào tạo chuẩn mực được cập nhật theo xu hướng quốc tế.\n\nVới giáo trình tiến bộ được xây dựng từ những trường đại học danh tiếng và cập nhật liên tục theo nhu cầu thực tế của doanh nghiệp, sinh viên sẽ được học tập và thực hành các nghiệp vụ liên quan tại hệ thống phòng thực hành theo tiêu chuẩn 5 sao ngay tại trường.\n\nLà trường nằm trong doanh nghiệp, Trường ĐH Nguyễn Tất Thành đã kết nối thành công với 4 nhà: “nhà trường – nhà quản lý – nhà khoa học – nhà doanh nghiệp”. Bên cạnh đó trường còn thành lập các câu lạc bộ doanh nghiệp với hàng ngàn thành viên hoạt động đa lĩnh vực trong cả nước. Các doanh nghiệp này là cánh tay nối dài của nhà trường, hỗ trợ trường mở rộng thêm xưởng thực hành, kết nối với các nhà hàng, khách sạn này tạo cơ hội cho sinh viên tham quan, tìm hiểu môi trường, quy trình làm việc chuyên nghiệp thông qua quá trình kiến tập, thực tập tại khách sạn, khu nghỉ dưỡng và cơ sở lưu trú khác.\n\nSinh viên còn được trải nghiệm những công việc chuyên môn tại các bộ phận chức năng như: lễ tân, buồng, bar, ẩm thực… dưới sự hướng dẫn của các giảng viên và chuyên gia đầu ngành trong khuôn khổ các học phần và chương trình học kỳ doanh nghiệp. Ngoài ra, sinh viên Ngành quản trị khách sạn còn có cơ hội được trải nghiệm nghề nghiệp tại các khách sạn ở nước ngoài như: Nhật, Đức, Ý.\n\nSong song với kiến thức chuyên môn, sinh viên sẽ được đào tạo những kỹ năng nghề nghiệp thông qua tham quan và thực hành nghiệp vụ tại khách sạn nhằm năng cao năng lực quản lý và điều hành hoạt động khách sạn có kỹ năng giải quyết những tình huống do thực tế đặt ra, có kỹ năng giao tiếp chuyên nghiệp và kỹ năng làm việc theo nhóm…\n\nChương trình đào tạo ngành Quản trị Khách sạn tại Trường ĐH Nguyễn Tất Thành còn đặc biệt chú trọng rèn luyện trình độ Anh ngữ và nâng cao khả năng chuyên ngành của sinh viên qua các học phần: Quản trị lễ tân, Quản trị phòng, Quản trị ẩm thực, Quản trị nhân sự, Quản trị dự án, Quản trị khu resort, Marketing trong nhà hàng khách sạn, Thủ tục xuất nhập cảnh…', NULL, 'Chuyên viên kinh doanh hoặc phát triển các dịch vụ trong các khách sạn, khu nghỉ dưỡng, các cơ sở lưu trú khác từ 3-5*\nCán bộ điều hành, quản lý, giám sát điều hành khách sạn và các cơ sở lưu trú\nChuyên viên tại các sở, ban, ngành du lịch\nTham gia đào tạo về du lịch tại các cơ sở đào tạo - nghiên cứu, trường đại học và cao đẳng\nTham gia các dự án du lịch cộng đồng\nhttps://tuyensinh.ntt.edu.vn/upload/khach-san/4.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/khach-san/29020514691-f8d436a1f8-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/khach-san/28479143863-4dfd4fc1dd-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/khach-san/28479152673-62b577092f-k.jpg', 'SV được học tập trong môi trường năng động, có hệ thống phòng thực hành đầy đủ với các thiết bị tiện nghi, hiện đại theo tiêu chuẩn 5 sao. Ngoài ra, SV còn được tiếp xúc, trải nghiệm thực tế nghề nghiệp tại các doanh nghiệp lĩnh vực khách sạn.\nhttps://tuyensinh.ntt.edu.vn/upload/khach-san/29020514691-f8d436a1f8-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/khach-san/28479143863-4dfd4fc1dd-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/khach-san/28479152673-62b577092f-k.jpg', 'Phương thức xét tuyển\n\n\nTiêu chí xét tuyển\nPhương thức	200 - Xét tuyển Học Bạ THPT\nTiêu chí 1	Tổng ĐTB môn học cả năm lớp 12 theo tổ hợp môn (DTB)\nTiêu chí 2	Điểm TB Cả năm lớp 12/ Điểm xét tốt nghiệp THPT (CN12)\nPhương thức	100 - Xét tuyển kết quả thi tốt nghiệp THPT\nPhương thức	402 - Xét tuyển kết quả thi ĐGNL\nPhương thức	Xét Ưu tiên/Tuyển thẳng\nĐăng ký ngay\nLiên hệ để được tư vấn\nChương trình tuyển sinh\nEmail\ntuyensinh@ntt.edu.vn\nHotline\nHotline tuyển sinh: 0902 298 300\n0912 298 300\nHọ và tên', NULL, '[\"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/upload/khach-san/4.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/khach-san/29020514691-f8d436a1f8-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/khach-san/28479143863-4dfd4fc1dd-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/khach-san/28479152673-62b577092f-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/khach-san/29020514691-f8d436a1f8-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/khach-san/28479143863-4dfd4fc1dd-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/khach-san/28479152673-62b577092f-k.jpg\"]', NULL, 'active', 0, '2025-11-10 02:31:56', '2025-11-10 02:31:56'),
(19, 106, '772030101', 'Điều dưỡng', 'Khoa Điều dưỡng', NULL, 'https://tuyensinh.ntt.edu.vn/template/images/ic-27.png', 'Cử nhân', '4 năm', 'Q4', '47.9 triệu/năm', 'Giới thiệu chung\nTrường đại học Nguyễn Tất Thành là cơ sở đào tạo ngành Điều dưỡng uy tín tại TP. HCM. Theo học ngành này, sinh viên sẽ được trang bị kiến thức về Điều dưỡng cơ sở Sức khỏe – môi trường và vệ sinh nâng cao sức khỏe, Dược lý Điều dưỡng, Đạo đức Điều dưỡng, Pháp luật – Tổ chức Y tế, Giáo dục sức khỏe và thực hành Điều dưỡng, Điều dưỡng và kiểm soát nhiễm khuẩn, Chăm sóc sức khỏe người lớn bệnh Nội khoa, Chăm sóc người bệnh cấp cứu và chăm sóc tích cực, Chăm sóc sức khỏe người bệnh cao tuổi, Chăm sóc sức khỏe người bệnh ngoại khoa, Chăm sóc sức khỏe trẻ em, Quản lý Điều dưỡng, Nghiên cứu khoa học Điều dưỡng… Ngoài ra, SV còn được trang bị kiến thức bổ trợ như: Chẩn đoán và chăm sóc Điều dưỡng, Dược lâm sàng, Chăm sóc bệnh chuyên khoa, và các kỹ năng mềm khác như: Kỹ năng giao tiếp, kỹ năng làm việc nhóm… kỹ năng nghề nghiệp.', 'CHƯƠNG TRÌNH ĐÀO TẠO\n\nCÁC CHUYÊN NGÀNH ĐÀO TẠO:\n\n. GÂY MÊ HỒI SỨC:\nCử nhân Điều dưỡng gây mê hồi sức là người phụ giúp bác sĩ gây mê hồi sức trong việc chăm sóc, theo dõi và xử lý các vấn đề phát sinh cho bệnh nhân trước, trong và sau cuộc phẫu thuật.\n\n. HỘ SINH:\nCử nhân Điều dưỡng hộ sinh được trang bị đầy đủ kiến thức, chuyên môn, đảm bảo chất lượng chăm sóc toàn diện, nhất quán và liên tục đối với bà mẹ và trẻ sơ sinh, giáo dục sức khỏe trong chăm sóc cho phụ nữ, gia đình và cộng đồng.\n\n. ĐIỀU DƯỠNG ĐA KHOA:\nCử nhân Điều dưỡng là một nghề chuyên biệt liên quan trực tiếp đến việc chăm sóc, theo dõi, kiểm tra, tư vấn và phục hồi sức khỏe cho người bệnh, đóng vai trò quan trọng trong việc nâng cao chất lượng dịch vụ y tế.', '[\"GÂY MÊ HỒI SỨC\", \"HỘ SINH\", \"ĐIỀU DƯỠNG ĐA KHOA\"]', 'Gây mê hồi sức\nHộ sinh\nĐiều dưỡng đa khoa\nhttps://tuyensinh.ntt.edu.vn/upload/dieu-duong/2-1.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/dieu-duong/4.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/dieu-duong/5.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/dieu-duong/3.jpg', 'Môi trường học tập đa dạng trong các phòng học lý thuyết, các phòng thực hành kỹ năng điều dưỡng, các cơ sở y tế là bệnh viện đa khoa, chuyên khoa, trung tâm y tế, cộng đồng trong các quận, huyện, và thành phố\nhttps://tuyensinh.ntt.edu.vn/upload/dieu-duong/4.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/dieu-duong/5.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/dieu-duong/3.jpg', 'Phương thức xét tuyển\n\n\nCác ngành thuộc khối khoa học sức khỏe (Y khoa, Dược học, Y học cổ truyền, Y học dự phòng, Điều dưỡng, Kỹ thuật xét nghiệm y học, Kỹ thuật phục hồi chức năng) xét theo quy định về ngưỡng đảm bảo chất lượng đầu vào của Bộ GD&ĐT.\n\n⇒ Xét tuyển kết quả thi tốt nghiệp THPT 2025 theo tổ hợp môn:\n\nTham khảo điểm sàn xét tuyển năm 2024:\n \nY khoa: 23 đ\nRăng, Hàm, Mặt: 22.5 đ\nY học cổ truyền, Dược học: 21 đ\nY học dự phòng, Xét nghiệm, Điều dưỡng, Kỹ thuật Phục hồi chức năng : 19 đ\n', NULL, '[\"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/upload/dieu-duong/2-1.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/dieu-duong/4.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/dieu-duong/5.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/dieu-duong/3.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/dieu-duong/4.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/dieu-duong/5.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/dieu-duong/3.jpg\"]', NULL, 'active', 1, '2025-11-10 02:31:56', '2025-11-09 20:47:20'),
(20, 104, '7720501', 'Răng - Hàm - Mặt', 'Khoa Răng Hàm Mặt', NULL, 'https://khoaranghammat.ntt.edu.vn/', 'Bác Sĩ Răng Hàm Mặt', '6 năm', 'LT:Q4/Q7-TH:Q9', '157 triệu/năm', 'Giới thiệu chung\nNgành Răng - Hàm - Mặt thuộc khối ngành sức khỏe, tập trung vào dự phòng, cấp cứu, chẩn đoán và điều trị các bệnh, tật, tình trạng và các vấn đề liên quan đến sức khỏe răng miệng và hàm mặt. Đây là ngành học đào tạo Bác sĩ Răng Hàm Mặt đáp ứng nhu cầu nguồn nhân lực, cơ hội việc làm và thu nhập trong bối cảnh nhu cầu chăm sóc sức khỏe, thẩm mỹ và chất lượng cuộc sống ngày càng cao. Tại Việt Nam, hơn 90% dân số mắc các bệnh lý răng miệng, do đó nhu cầu về Bác sĩ Răng Hàm Mặt hiện nay là rất lớn. Tuy nhiên trên thực tế, số bác sĩ được đào tạo mỗi năm vẫn còn quá ít.\n\nĐể đáp ứng nhu cầu chăm sóc sức khỏe răng miệng cho gần 100 triệu người dân Việt Nam, Trường Đại học Nguyễn Tất Thành đào tạo Bác sĩ Răng Hàm Mặt theo chương trình định hướng ứng dụng và chuẩn quốc tế, góp phần phát triển nguồn nhân lực chất lượng cao, hội nhập khu vực và thế giới. Bên cạnh đó, ngành này còn mang lại nhiều trải nghiệm thực tế phong phú, nhiều cơ hội nghề nghiệp hấp dẫn và sự nghiệp phát triển bền vững.', 'Chương trình đào tạo chi tiết\n\nĐây là nhóm ZALO tư vấn thí sinh 2025.QR-Code \n\nQuý phụ huynh và các em học sinh nếu có thắc mắc hay cần tư vấn chi tiết về chương trình học, vui lòng nhắn tin vào nhóm để được các thầy/cô đang trực tiếp giảng dạy tại Khoa Răng Hàm Mặt – Trường Đại học Nguyễn Tất Thành hỗ trợ nhanh nhất nhé!\n\n \n\nChương trình đào tạo ngành Răng - Hàm - Mặt của Trường Đại học Nguyễn Tất Thành là chương trình chất lượng cao hội nhập. Chương trình có những điểm nổi bật, ưu việt sau:\n\nChương trình đào tạo chất lượng cao, được xây dựng dựa trên chuẩn năng lực cơ bản Bác sĩ Răng Hàm Mặt Việt Nam, chuẩn đầu ra trong nước và quốc tế.\nChương trình đào tạo định hướng ứng dụng.\nChương trình đào tạo theo hệ thống tín chỉ, trên nguyên tắc người học là trung tâm, thể hiện tính mềm dẻo và tính liên thông.\nChương trình đào tạo có tính hội nhập quốc tế.\nChương trình đào tạo thể hiện tính khoa học, tính hệ thống, sự tích hợp và tính toàn diện.\nTrường đã ký kết hợp đồng nguyên tắc bệnh viện thực hành với nhiều bệnh viện đa khoa và chuyên khoa hạng 1, giúp sinh viên thực hành lâm sàng tại bệnh viện ngoài thực hành lâm sàng ở trường, cũng như thuận lợi thực hành bệnh viện sau tốt nghiệp theo quy định để có được chứng chỉ hành nghề.\nTrường ký kết hợp tác với nhiều đại học ở nước ngoài. Mỗi sinh viên có cơ hội trải nghiệm du học ngắn hạn trong môi trường học tập chuẩn quốc tế để định hướng đúng mục tiêu và phương pháp học tập, sớm tiếp cận với nền Nha khoa tiên tiến trên thế giới.\nChương trình chú trọng đào tạo các kỹ năng mềm nghề nghiệp và hội nhập: Với lợi thế lớn của một trường đa ngành uy tín, việc giảng dạy các kỹ năng mềm cho sinh viên có rất nhiều thuận lợi. Tiếp cận đa ngành, sinh hoạt nhiều câu lạc bộ sẽ giúp sinh viên rèn luyện các kỹ năng mềm nghề nghiệp và tạo mạng lưới kết nối thuận lợi cho nghề nghiệp sau này.\nTrường ký kết hợp tác, liên kết với nhiều tổ chức, cơ quan, doanh nghiệp, công ty trong lĩnh vực Răng Hàm Mặt nhằm giúp sinh viên đi thực tập - thực địa, thuận lợi có được việc làm sau khi tốt nghiệp.\nNhằm tạo điều kiện để sinh viên hội nhập quốc tế, Trường Đại học Nguyễn Tất Thành công bố Học bổng du học dành cho toàn bộ sinh viên ngành Răng - Hàm - Mặt khóa 2025 \n\nVOUCHER HỌC BỔNG 30.000.000Đ\nSinh viên du học được học các học phần/tín chỉ tại Trường hợp tác với Trường Đại học Nguyễn Tất Thành ở nước ngoài.', NULL, 'Bác sĩ Răng Hàm Mặt\nMở Phòng khám, Bệnh viện Răng Hàm Mặt tư nhân (nếu đủ điều kiện)\nhttps://tuyensinh.ntt.edu.vn/upload/rhm/nttu-190-scaled.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/rhm/a7407248-scaled.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/rhm/a7409062-scaled.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/rhm/a7409213-scaled.jpg', 'NTTU đầu tư mạnh vào hệ thống phòng thực hành mô phỏng, phòng thí nghiệm hiện đại với các công nghệ tiên tiến: Máy scan 3D, Máy in răng sứ CAD/CAM, Hệ thống ghế nha khoa điện tử...\nhttps://tuyensinh.ntt.edu.vn/upload/rhm/a7407248-scaled.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/rhm/a7409062-scaled.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/rhm/a7409213-scaled.jpg', 'Phương thức xét tuyển\n\n\nCác ngành thuộc khối khoa học sức khỏe (Y khoa, Dược học, Y học cổ truyền, Y học dự phòng, Điều dưỡng, Kỹ thuật xét nghiệm y học, Kỹ thuật phục hồi chức năng) xét theo quy định về ngưỡng đảm bảo chất lượng đầu vào của Bộ GD&ĐT.\n\n⇒ Xét tuyển kết quả thi tốt nghiệp THPT 2025 theo tổ hợp môn:\n\nTham khảo điểm sàn xét tuyển năm 2024:\n \nY khoa: 23 đ\nRăng, Hàm, Mặt: 22.5 đ\nY học cổ truyền, Dược học: 21 đ\nY học dự phòng, Xét nghiệm, Điều dưỡng, Kỹ thuật Phục hồi chức năng : 19 đ\n', NULL, '[\"https://tuyensinh.ntt.edu.vn/upload/rhm/nttu-190-scaled.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/rhm/a7407248-scaled.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/rhm/a7409062-scaled.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/rhm/a7409213-scaled.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/rhm/a7407248-scaled.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/rhm/a7409062-scaled.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/rhm/a7409213-scaled.jpg\"]', NULL, 'active', 1, '2025-11-10 02:31:56', '2025-11-09 20:49:27'),
(21, 107, '7720601', 'Kỹ thuật xét nghiệm y học', 'Khoa Kỹ thuật xét nghiệm y học', NULL, 'https://tuyensinh.ntt.edu.vn/template/images/ic-27.png', 'Cử nhân', '4 năm - 4.5 năm', 'Q4', '47 triệu/năm', 'Giới thiệu chung\nKỹ thuật viên xét nghiệm là những người làm việc trong ngành y tế, sử dụng các máy móc, trang thiết bị công nghệ hiện đại để phân tích các mẫu bệnh phẩm thu được nhằm phát hiện và cung cấp chính xác thông tin về tình trạng sức khỏe của người bệnh, làm căn cứ để bác sĩ đưa ra chẩn đoán và điều trị hiệu quả nhất.', 'CHƯƠNG TRÌNH ĐÀO TẠO\n\nVới mục tiêu đào tạo các cử nhân xét nghiệm y học đạt chuẩn kiến thức, kỹ năng, thái độ trong các lĩnh vực: huyết học, hóa sinh, vi sinh, ký sinh, giải phẫu bệnh, sinh học phân tử, quản lý chất lượng,… có thể thực hành tại các bệnh viện, các cơ sở y tế, các trung tâm nghiên cứu, các tổ chức y tế cộng đồng, y tế dự phòng hay các doanh nghiệp tư nhân; chương trình đào tạo được xây dựng bởi đội ngũ chuyên gia nhiều kinh nghiệm và tâm huyết trong lĩnh vực.\n\nChương trình đào tạo theo hệ tín chỉ với thời gian 4 năm từ các học phần kiến thức đại cương, cơ sở ngành đến chuyên ngành cùng điều kiện học thực tế tại các phòng lab và cơ sở thực hành, sinh viên sẽ nắm vững các kỹ thuật phân tích và ứng dụng thực tế lẫn cách thức xử lí mẫu nhằm đem lại kết quả tốt nhất trong hành nghề thực tế.', NULL, 'Kỹ thuật viên xét nghiệm tại các bệnh viện, phòng xét nghiệm\nChuyên viên tư vấn, hướng dẫn xét nghiệm tại các cơ sở y tế từ Trung ương đến địa phương\nNhân viên kinh doanh thiết bị xét nghiệm y tế\nHoạt động y tế dự phòng tại địa phương\nTham gia công tác nghiên cứu và giảng dạy\nhttps://tuyensinh.ntt.edu.vn/upload/ktxnyh/2.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/ktxnyh/3.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/ktxnyh/7.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/ktxnyh/6.jpg', 'Khoa có văn phòng tại cơ sở 300A Nguyễn Tất Thành, P.13, Q.4 cùng các phòng thực hành tại cơ sở 458/3F Nguyễn Hữu Thọ, P.Tân Hưng, Q.7 và các cơ sở liên kết tại các phòng khám, bệnh viện lớn trong nước\nhttps://tuyensinh.ntt.edu.vn/upload/ktxnyh/3.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/ktxnyh/7.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/ktxnyh/6.jpg', 'Phương thức xét tuyển\n\n\nCác ngành thuộc khối khoa học sức khỏe (Y khoa, Dược học, Y học cổ truyền, Y học dự phòng, Điều dưỡng, Kỹ thuật xét nghiệm y học, Kỹ thuật phục hồi chức năng) xét theo quy định về ngưỡng đảm bảo chất lượng đầu vào của Bộ GD&ĐT.\n\n⇒ Xét tuyển kết quả thi tốt nghiệp THPT 2025 theo tổ hợp môn:\n\nTham khảo điểm sàn xét tuyển năm 2024:\n \nY khoa: 23 đ\nRăng, Hàm, Mặt: 22.5 đ\nY học cổ truyền, Dược học: 21 đ\nY học dự phòng, Xét nghiệm, Điều dưỡng, Kỹ thuật Phục hồi chức năng : 19 đ\n', NULL, '[\"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/upload/ktxnyh/2.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/ktxnyh/3.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/ktxnyh/7.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/ktxnyh/6.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/ktxnyh/3.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/ktxnyh/7.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/ktxnyh/6.jpg\", \"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\"]', NULL, 'active', 0, '2025-11-10 02:31:56', '2025-11-10 02:31:56');
INSERT INTO `program_details` (`id`, `major_id`, `major_code`, `major_name`, `faculty_name`, `faculty_phone`, `faculty_website`, `degree_type`, `duration`, `campus_location`, `tuition_fee`, `introduction`, `program_description`, `specializations`, `career_opportunities`, `learning_environment`, `admission_methods`, `admission_criteria`, `images`, `videos`, `status`, `views_count`, `created_at`, `updated_at`) VALUES
(22, 108, '7720802', 'Quản lý bệnh viện', 'Khoa Y học cổ truyền - Quản lý Y tế', NULL, 'https://tuyensinh.ntt.edu.vn/template/images/ic-27.png', 'Cử nhân', '3 năm-4 năm', 'Q4, Q7', '45.5 triệu/năm', 'Giới thiệu chung\nNgành Quản lý bệnh viện là ngành nghề đào tạo sinh viên cách thức quản lý cơ sở chăm sóc sức khỏe hay bệnh viện một cách hiệu quả, bao gồm: quản lý tài chính, quản lý nhân lực, cơ sở hạ tầng, quản lý hệ thống điều phối chính sách,… Tuy nhiên, đặc thù của ngành học này liên quan trực tiếp đến sức khỏe và sự sống của con người nên yêu cầu trình độ chuyên môn cao, tương ứng với đó là mức độ đãi ngộ và chế độ lương bổng vô cùng hấp dẫn. Do đó, theo học chuyên ngành này tại NTTU sẽ mở ra nhiều tiềm năng và triển vọng nghề nghiệp trong tương lai.\n\nĐội ngũ giảng viên gồm những ai?\n\nĐội ngũ giảng viên là những nhà lãnh đạo, quản lý, có năng lực giảng dạy đại học, sau đại học ngành QLBV gồm thầy GS.TS.BS. Nguyễn Văn Tập chuyên gia cố vấn quản lý và đánh giá chất lượng tại các bệnh viện, đánh giá và kiểm định chất lượng Giáo dục Đại học, giảng viên cao cấp tham gia giảng dạy tại ĐH Y Dược TP. HCM, Đại học Quốc gia, ĐH Trà Vinh; TS.BS. Phí Vĩnh Bảo, Trưởng Bộ môn Quản lý Y tế; TS.BS. Lê Thanh Chiến, nguyên Giám đốc bệnh viện Trưng Vương; TS.BS. Phạm Văn An, nguyên Giám đốc BV ĐKKV Củ Chi,… Trong quá trình học, sinh viên được các thầy cô dày dặn kinh nghiệm, trực tiếp hướng dẫn, giảng dạy giúp các em khi ra trường có những kỹ năng nghề thực hiện công việc, đáp ứng nhu cầu tuyển dụng của các cơ sở y tế, bệnh viện trong và ngoài công lập.', 'Chương trình đào tạo: Xem chi tiết tại đây\n\nNgành Quản lý Bệnh viện (QLBV) đào tạo thời gian 3 năm-4 năm, có 121 tín chỉ. Sinh viên học lý thuyết và ứng dụng vào thực hành tại Bệnh viện Chợ Rẫy, BV Từ Dũ, BV Trưng Vương, BV Nguyễn Tri Phương, BV TP. Thủ Đức, BV Lê Văn Thịnh, BV Chấn Thương Chỉnh hình, BV Quân Y 175, BV Răng Hàm Mặt, Bệnh viện quận 8.\n\nNgành Quản lý Bệnh viện bao gồm 2 chuyên ngành:\n\n. QUẢN TRỊ BỆNH VIỆN:\nCử nhân chuyên ngành Quản trị bệnh viện có kiến thức khoa học cơ bản, kiến thức y học cơ sở vững chắc, có kiến thức và kỹ năng cơ bản về quản trị lĩnh vực y học lâm sàng, y học dự phòng, có khả năng nghiên cứu khoa học, tự đào tạo nâng cao, đáp ứng nhu cầu chăm sóc, bảo vệ và nâng cao sức khỏe cộng đồng, đủ tự tin tiếp cận, giao lưu và hội nhập thế giới. \n\n. THƯ KÝ Y KHOA:\nCử nhân chuyên ngành Thư ký Y khoa có đủ phẩm chất, kiến thức, kỹ năng nghề nghiệp để làm việc hiệu quả trong lĩnh vực quản trị hành chính văn phòng tại các bệnh viện, phòng khám, các cơ sở cung cấp dịch vụ y tế với quy mô và loại hình khác nhau, đáp ứng nhu cầu chăm sóc sức khỏe ngày càng cao của xã hội.', '[\"QUẢN TRỊ BỆNH VIỆN\", \"THƯ KÝ Y KHOA\"]', 'Quản trị bệnh viện\nThư ký y khoa\nhttps://tuyensinh.ntt.edu.vn/upload/quan-ly-benh-vien/4.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/quan-ly-benh-vien/5.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/quan-ly-benh-vien/6.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/quan-ly-benh-vien/38486857215-984eddccb7-k.jpg', 'https://tuyensinh.ntt.edu.vn/upload/quan-ly-benh-vien/5.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/quan-ly-benh-vien/6.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/quan-ly-benh-vien/38486857215-984eddccb7-k.jpg', 'Phương thức xét tuyển\n\n\nTiêu chí xét tuyển\nPhương thức	200 - Xét tuyển Học Bạ THPT\nTiêu chí 1	Tổng ĐTB môn học cả năm lớp 12 theo tổ hợp môn (DTB)\nTiêu chí 2	Điểm TB Cả năm lớp 12/ Điểm xét tốt nghiệp THPT (CN12)\nPhương thức	100 - Xét tuyển kết quả thi tốt nghiệp THPT\nPhương thức	402 - Xét tuyển kết quả thi ĐGNL\nPhương thức	Xét Ưu tiên/Tuyển thẳng\nĐăng ký ngay\nLiên hệ để được tư vấn\nChương trình tuyển sinh\nEmail\ntuyensinh@ntt.edu.vn\nHotline\nHotline tuyển sinh: 0902 298 300\n0912 298 300\nHọ và tên', NULL, '[\"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/upload/quan-ly-benh-vien/4.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/quan-ly-benh-vien/5.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/quan-ly-benh-vien/6.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/quan-ly-benh-vien/38486857215-984eddccb7-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/quan-ly-benh-vien/5.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/quan-ly-benh-vien/6.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/quan-ly-benh-vien/38486857215-984eddccb7-k.jpg\"]', NULL, 'active', 0, '2025-11-10 02:31:56', '2025-11-10 02:31:56'),
(23, 109, '7720603', 'Kỹ thuật Phục hồi chức năng', 'Khoa Y', NULL, 'https://tuyensinh.ntt.edu.vn/template/images/ic-27.png', 'Cử nhân', '4 năm', 'Q4, Q7', '55.8 triệu/năm', 'Giới thiệu chung\nSinh viên theo học ngành Kỹ thuật PHCN (được gọi là những kỹ thuật viên trong tương lai) sẽ được đào tạo những nguyên tắc cơ bản từ giải phẫu chức năng, khoa học thần kinh đến thực hành những kỹ thuật thăm khám, vận động trị liệu, điện trị liệu cho các bệnh nhân bị di chứng sau bệnh lý chấn thương hoặc bệnh lý nội khoa hoặc dị tật bẩm sinh…', 'CHƯƠNG TRÌNH ĐÀO TẠO\n\nCử nhân Kỹ thuật phục hồi chức năng chuyên ngành Vật lý trị liệu là những “chuyên gia” giúp người bệnh hồi phục các chức năng của cơ thể bị suy giảm hoặc bị mất, giúp bệnh nhân có thể tham gia học tập, làm việc, vui chơi, cải thiện chất lượng cuộc sống…\n\nĐào tạo Cử nhân Vật lý trị liệu có kiến thức khoa học cơ bản, kiến thức chuyên ngành và kỹ năng thực hành cơ bản để giải quyết các vấn đề trên lâm sàng, phục hồi chức năng cộng đồng, có khả năng thực hiện một số kỹ thuật cơ bản của chuyên ngành để phục vụ cho công tác dự phòng và chăm sóc PHCN cho người bệnh; có phẩm chất đạo đức nghề nghiệp, tinh thần trách nhiệm cao, tác phong thận trọng, chính xác; có khả năng tự học và nghiên cứu khoa học, áp dụng khoa học dựa trên chứng cứ đáp ứng nhu cầu chăm sóc và bảo vệ sức khoẻ cộng đồng.', NULL, 'Kỹ thuật viên, bác sĩ chăm sóc và điều trị phục hồi chức năng cho người bệnh tại các viện, bệnh viện, trung tâm điều dưỡng - phục hồi hồi chức năng; các cơ sở y tế công lập, ngoài công lập; các trường chuyên biệt dành cho trẻ em khuyết tật; các cơ sở chăm sóc người khuyết tật, người cao tuổi…\nNhân viên tư vấn chuyên môn cho các công ty kinh doanh dụng cụ, thiết bị phục hồi chức năng\nGiảng dạy tại các cơ sở giáo dục có đào tạo ngành Kỹ thuật phục hồi chức năng\nhttps://tuyensinh.ntt.edu.vn/upload/kt-phuc-hoi-chuc-nang/4.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/kt-phuc-hoi-chuc-nang/ntt-phuchoichucnang-10-1024x683.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/kt-phuc-hoi-chuc-nang/anh-1-16897531746352146435129.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/kt-phuc-hoi-chuc-nang/5-1-scaled.jpg', 'Ngoài hệ thống phòng Labo thực hành, phòng skill lab được trang bị hiện đại ngay tại Trường, sinh viên ngành Kỹ thuật PHCN còn cơ hội được đi thực tập – thực tế tại nhiều bệnh viện lớn uy tín trên địa bàn TP.HCM\nhttps://tuyensinh.ntt.edu.vn/upload/kt-phuc-hoi-chuc-nang/ntt-phuchoichucnang-10-1024x683.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/kt-phuc-hoi-chuc-nang/anh-1-16897531746352146435129.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/kt-phuc-hoi-chuc-nang/5-1-scaled.jpg', 'Phương thức xét tuyển\n\n\nCác ngành thuộc khối khoa học sức khỏe (Y khoa, Dược học, Y học cổ truyền, Y học dự phòng, Điều dưỡng, Kỹ thuật xét nghiệm y học, Kỹ thuật phục hồi chức năng) xét theo quy định về ngưỡng đảm bảo chất lượng đầu vào của Bộ GD&ĐT.\n\n⇒ Xét tuyển kết quả thi tốt nghiệp THPT 2025 theo tổ hợp môn:\n\nTham khảo điểm sàn xét tuyển năm 2024:\n \nY khoa: 23 đ\nRăng, Hàm, Mặt: 22.5 đ\nY học cổ truyền, Dược học: 21 đ\nY học dự phòng, Xét nghiệm, Điều dưỡng, Kỹ thuật Phục hồi chức năng : 19 đ\n', NULL, '[\"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/upload/kt-phuc-hoi-chuc-nang/4.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/kt-phuc-hoi-chuc-nang/ntt-phuchoichucnang-10-1024x683.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/kt-phuc-hoi-chuc-nang/anh-1-16897531746352146435129.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/kt-phuc-hoi-chuc-nang/5-1-scaled.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/kt-phuc-hoi-chuc-nang/ntt-phuchoichucnang-10-1024x683.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/kt-phuc-hoi-chuc-nang/anh-1-16897531746352146435129.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/kt-phuc-hoi-chuc-nang/5-1-scaled.jpg\"]', NULL, 'active', 2, '2025-11-10 02:31:56', '2025-11-11 12:39:33'),
(24, 69, '7420201', 'Công nghệ sinh học', 'Khoa Khoa học Ứng dụng và Công nghệ', NULL, 'https://tuyensinh.ntt.edu.vn/template/images/ic-27.png', 'Kĩ sư', '3.5 năm - 4 năm', 'Q12', '39.3 triệu/năm', 'Giới thiệu chung\nCông nghệ Sinh học là một trong những lĩnh vực công nghệ cao sử dụng công nghệ hiện đại tạo ra các sản phẩm có nguồn gốc từ sinh vật để phục vụ cuộc sống như: giống cây trồng và vật nuôi chất lượng cao, protein (dùng làm thuốc, vắc xin, chẩn đoán, enzyme…), chủng vi sinh vật có lợi dùng tạo chế phẩm sinh học trong nông nghiệp, chủng vi sinh vật và ký sinh trùng gây bệnh dùng trong nghiên cứu thuốc, tế bào gốc dùng trong thẩm mỹ và điều trị bệnh hiểm nghèo, tế bào ung thư dùng trong sàng lọc thuốc, các công nghệ cao trong nông nghiệp (công nghệ tưới nhỏ giọt, khí canh, aquaponic, trang trại khép kín), thực phẩm chức năng...\n\nĐầu năm 2022, chương trình Kỹ sư Công nghệ Sinh học của Ngành CNSH đã được đánh giá kiểm định Chất lượng cơ sở giáo dục theo Tiêu chuẩn của Mạng lưới các trường Đại học ASEAN (ASEAN University Network) hay gọi tắt là AUN-QA.\n\nĐây là một bộ tiêu chuẩn khắt khe nhằm đánh giá toàn diện các chương trình đào tạo, từ khung chương trình, cơ sở vật chất, đội ngũ giảng viên, công tác đảm bảo chất lượng, cho tới sự kết nối giữa cơ sở đào tạo và các bên liên quan (cựu sinh viên, doanh nghiệp).', NULL, NULL, 'Cán bộ quản lý tại các viện, trung tâm nghiên cứu về CNSH hoặc các lĩnh vực liên quan như Dược phẩm, Thực phẩm, Môi trường và Nông nghiệp\nCán bộ R&D tại các công ty sản xuất – kinh doanh sản phẩm CNSH, hóa chất, thiết bị công nghệ\nLàm việc tại các cơ quan quản lý nhà nước trong lĩnh vực CNSH, Nông nghiệp, Môi trường, Thủy sản, Thực phẩm, Dược phẩm\nKhởi nghiệp: tự kinh doanh, quản lý và vận hành quy trình trong lĩnh vực CNSH và các ngành liên quan. Chương trình học cũng trang bị kiến thức quản trị phù hợp với sinh viên đam mê kinh doanh\nTham gia giảng dạy tại các cơ sở đào tạo về CNSH và các ngành có liên quan\nhttps://tuyensinh.ntt.edu.vn/upload/vlyk/4-1.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/cnsh/7.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/cnsh/6.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/cnsh/5.jpg', 'Hiện nay Ngành CNSH đang có 7 phòng thí nghiệm tại cơ sở 1165 QL1A phục vụ giảng dạy thực hành và nghiên cứu. Ngoài ra Ngành CNSH sẽ tiếp tục mở thêm các phòng thí nghiệm tại cơ sở Khu Công nghệ cao TPHCM.\nhttps://tuyensinh.ntt.edu.vn/upload/cnsh/7.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/cnsh/6.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/cnsh/5.jpg', 'Phương thức xét tuyển\n\n\nTiêu chí xét tuyển\nPhương thức	200 - Xét tuyển Học Bạ THPT\nTiêu chí 1	Tổng ĐTB môn học cả năm lớp 12 theo tổ hợp môn (DTB)\nTiêu chí 2	Điểm TB Cả năm lớp 12/ Điểm xét tốt nghiệp THPT (CN12)\nPhương thức	100 - Xét tuyển kết quả thi tốt nghiệp THPT\nPhương thức	402 - Xét tuyển kết quả thi ĐGNL\nPhương thức	Xét Ưu tiên/Tuyển thẳng\nĐăng ký ngay\nLiên hệ để được tư vấn\nChương trình tuyển sinh\nEmail\ntuyensinh@ntt.edu.vn\nHotline\nHotline tuyển sinh: 0902 298 300\n0912 298 300\nHọ và tên', NULL, '[\"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/upload/vlyk/4-1.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/cnsh/7.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/cnsh/6.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/cnsh/5.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/cnsh/7.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/cnsh/6.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/cnsh/5.jpg\"]', NULL, 'active', 1, '2025-11-10 02:31:56', '2025-11-11 08:53:38'),
(25, 70, '7420204', 'Khoa học y sinh', 'Khoa Khoa học Ứng dụng và Công nghệ', NULL, 'https://tuyensinh.ntt.edu.vn/template/images/ic-27.png', 'Cử nhân', '3 năm - 3,5 năm', 'Q12', '48 triệu/năm', 'Giới thiệu chung', NULL, NULL, 'Sau khi tốt nghiệp, bạn có thể làm ở các vị trí:\nChuyên viên nghiên cứu tại các viện nghiên cứu y sinh, khoa học sức khỏe, các bệnh viện có đơn vị nghiên cứu\nChuyên viên kỹ thuật làm việc tại các phòng xét nghiệm, phân tích di truyền, các đơn vị sản xuất tế bào gốc\nChuyên viên phát triển sản phẩm tại các công ty dược phẩm, sinh dược\nChuyên viên tư vấn di truyền, sàng lọc bệnh di truyền, bệnh dinh dưỡng\nChuyên viên kinh doanh, phát triển thị trường ngành hàng trang thiết bị, vật tư y tế, y sinh, khoa học sự sống\nhttps://tuyensinh.ntt.edu.vn/upload/khoa-hoc-y-sinh/ggggggggggggggggggg-1536x1024-1-768x512.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/kt-ysinh/25495126938-4b4a4117e2-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/kt-ysinh/27587369809-3c327da53e-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/kt-ysinh/xet-tuyen-vao-nganh-ky-thuat-y-sinh.jpg', 'Cơ sở vật chất phòng học và phòng thí nghiệm được nhà Trường đầu tư mới hàng năm đáp ứng được nhu cầu học, thực hành và nghiên cứu khoa học của sinh viên.\nhttps://tuyensinh.ntt.edu.vn/upload/kt-ysinh/25495126938-4b4a4117e2-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/kt-ysinh/27587369809-3c327da53e-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/kt-ysinh/xet-tuyen-vao-nganh-ky-thuat-y-sinh.jpg', NULL, NULL, '[\"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/upload/khoa-hoc-y-sinh/ggggggggggggggggggg-1536x1024-1-768x512.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/kt-ysinh/25495126938-4b4a4117e2-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/kt-ysinh/27587369809-3c327da53e-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/kt-ysinh/xet-tuyen-vao-nganh-ky-thuat-y-sinh.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/kt-ysinh/25495126938-4b4a4117e2-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/kt-ysinh/27587369809-3c327da53e-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/kt-ysinh/xet-tuyen-vao-nganh-ky-thuat-y-sinh.jpg\"]', NULL, 'active', 0, '2025-11-10 02:31:56', '2025-11-10 02:31:56'),
(26, 80, '751030101', 'Kỹ thuật điện, điện tử', NULL, NULL, 'https://tuyensinh.ntt.edu.vn/template/images/ic-27.png', NULL, NULL, NULL, NULL, 'Giới thiệu chung\nCuộc cách công nghệ 4.0 hay nhà máy thông minh đã và đang diễn ra một cách nhanh chóng ở Việt Nam và trên thế giới. Ngành Công nghệ kỹ thuật điện, điện tử có mặt trong mọi dây chuyền sản xuất của tất cả các nhà máy thông minh. Chuyên ngành Công nghệ kỹ thuật điện, điện tử đào tạo theo định hướng ứng dụng, có nhiều thời gian học thực hành trên các thiết bị hiện đại, có khả năng thiết kế và thi công các hệ thống điện, hệ thống điện tử ứng dụng trong các lĩnh vực dân dụng, công nghiệp, y sinh.', 'Chương trình đào tạo chuyên ngành Kỹ thuật điện - điện tử được thiết kế gồm 2 phần:\n\nPhần cơ sở cung cấp cho người học các khái niệm cơ bản như điện áp, dòng điện, điện trở và công suất; các kỹ thuật phân tích mạch điện DC và AC trong miền thời gian và miền tần số; phân tích đặc tính, chức năng của các thành phần trong mạch điện, điện tử tương tự và mạch điện tử số.\nPhần chuyên sâu cung cấp cho người học các kiến thức về lĩnh vực điện công nghiệp, bao gồm thiết kế và thi công các hệ thống điện; hệ thống truyền thông trong công nghiệp.\nChương trình đào tạo: CỬ nhân\n\nChương trình đào tạo: Kỹ sư\n\nCơ hội nghệ nghiệp\nChuyên ngành Kỹ thuật Điện - Điện tử hệ cử nhân\nChuyên ngành Kỹ thuật Điện - Điện tử hệ kỹ sư\nhttps://tuyensinh.ntt.edu.vn/upload/dien/4.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/dien/28268102653-2c76582aac-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/dien/28268112953-c578f0db56-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/dien/28268176593-829ef199bb-k.jpg', NULL, NULL, 'Cơ sở Q.12 được thiết kế với quy mô lớn cùng tổ hợp các khu tiện ích hiện đại hỗ trợ học tập khác như Hệ thống trung tâm thư viện, phòng tập gym, khu tự học, xưởng thực hành…phục vụ 100% các học phần thực hành và thí nghiệm.\nhttps://tuyensinh.ntt.edu.vn/upload/dien/28268102653-2c76582aac-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/dien/28268112953-c578f0db56-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/dien/28268176593-829ef199bb-k.jpg', 'Phương thức xét tuyển\n\n\nĐăng ký ngay\nLiên hệ để được tư vấn\nChương trình tuyển sinh\nEmail\ntuyensinh@ntt.edu.vn\nHotline\nHotline tuyển sinh: 0902 298 300\n0912 298 300\nHọ và tên\n*\nSố điện thoại\n*\nEmail\n*\n\nChương trình đào tạo\n\nNgành đào tạo\nCâu hỏi của bạn\nGửi thông tin\nNTTU - Trung tâm Tư vấn Tuyển sinh Đại học Nguyễn Tất Thành\nic-28.png\n1900 2039 (bấm phím 6 hoặc 305)\nic-29.png\ntuyensinh@ntt.edu.vn\nic-30.png\nHotline tuyển sinh: 0902 298 300 – 0912 298 300 – 0914 298 300\nCơ sở Chính\nic-30.png\n300A', NULL, '[\"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/upload/dien/4.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/dien/28268102653-2c76582aac-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/dien/28268112953-c578f0db56-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/dien/28268176593-829ef199bb-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/dien/28268102653-2c76582aac-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/dien/28268112953-c578f0db56-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/dien/28268176593-829ef199bb-k.jpg\"]', NULL, 'active', 0, '2025-11-10 02:31:56', '2025-11-10 02:31:56'),
(27, 83, '751020301', 'Cơ điện tử', NULL, NULL, 'https://tuyensinh.ntt.edu.vn/template/images/ic-27.png', NULL, NULL, NULL, NULL, 'Giới thiệu chung\nCông nghệ kỹ thuật cơ điện tử được xác định là một ngành mũi nhọn trong chiến lược phát triển khoa học – công nghệ của Việt Nam hiện nay và trong nhiều năm tới. Về cơ bản, Cơ Điện tử là sự kết hợp của các ngành cơ khí, điện tử, và công nghệ thông tin. Bản chất của Cơ Điện tử là sự liên kết của nhiều lĩnh vực để tạo ra sản phẩm mới có những tính năng vượt trội, mang lại nhiều cơ hội cho tương lai phát triển của ngành và cho chính những sinh viên đã và đang chọn ngành Cơ điện tử để theo học. Hiện tại, nguồn nhân lực ngành Cơ điện tử chỉ có thể đáp ứng được 35% nhu cầu tuyển dụng của các công ty. Do vậy, nhu cầu đào tạo nhân lực cho ngành này còn rất lớn. Với đặc trưng là một ngành học liên ngành, hầu như mọi nhà máy, xí nghiệp đều luôn cần sự có mặt của các kỹ sư cơ điện tử.', 'Hiện tại bộ môn Cơ điện tử đang thực hiện đào tạo ngành công nghệ kỹ thuật cơ điện tử với 02 lĩnh vực trọng tâm là cơ điện tử, robot và trí tuệ nhân tạo. Trong đó, chuyên ngành cơ điện tử hệ cử nhân gồm 140 tín chỉ, hệ kỹ sư gồm 170 tín chỉ (bao gồm cả Quốc phòng an nình và Giáo dục thể chất). Chương trình này tập trình vào việc thiết kế, chế tạo và vận hành các hệ thống cơ điện tử.\n\nChương trình đào tạo: Cử nhân\n\nChương trình đào tạo: Kỹ sư\n\nCơ hội nghệ nghiệp\nChuyên ngành Cơ điện tử hệ cử nhân\nhttps://tuyensinh.ntt.edu.vn/upload/co-dien-tu/4.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/co-dien-tu/28852146726-9a88290dc0-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/co-dien-tu/28852185026-f282d7e0b6-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/co-dien-tu/28852200356-408ba4bc98-k.jpg', NULL, NULL, 'Cơ sở Q.12 được thiết kế với quy mô lớn cùng tổ hợp các khu tiện ích hiện đại hỗ trợ học tập khác như Hệ thống trung tâm thư viện, phòng tập gym, khu tự học, xưởng thực hành…phục vụ 100% các học phần thực hành và thí nghiệm.\nhttps://tuyensinh.ntt.edu.vn/upload/co-dien-tu/28852146726-9a88290dc0-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/co-dien-tu/28852185026-f282d7e0b6-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/co-dien-tu/28852200356-408ba4bc98-k.jpg', 'Phương thức xét tuyển\n\n\nĐăng ký ngay\nLiên hệ để được tư vấn\nChương trình tuyển sinh\nEmail\ntuyensinh@ntt.edu.vn\nHotline\nHotline tuyển sinh: 0902 298 300\n0912 298 300\nHọ và tên\n*\nSố điện thoại\n*\nEmail\n*\n\nChương trình đào tạo\n\nNgành đào tạo\nCâu hỏi của bạn\nGửi thông tin\nNTTU - Trung tâm Tư vấn Tuyển sinh Đại học Nguyễn Tất Thành\nic-28.png\n1900 2039 (bấm phím 6 hoặc 305)\nic-29.png\ntuyensinh@ntt.edu.vn\nic-30.png\nHotline tuyển sinh: 0902 298 300 – 0912 298 300 – 0914 298 300\nCơ sở Chính\nic-30.png\n300A', NULL, '[\"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/upload/co-dien-tu/4.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/co-dien-tu/28852146726-9a88290dc0-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/co-dien-tu/28852185026-f282d7e0b6-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/co-dien-tu/28852200356-408ba4bc98-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/co-dien-tu/28852146726-9a88290dc0-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/co-dien-tu/28852185026-f282d7e0b6-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/co-dien-tu/28852200356-408ba4bc98-k.jpg\"]', NULL, 'active', 0, '2025-11-10 02:31:56', '2025-11-10 02:31:56'),
(28, 84, '751020302', 'Robot và Trí tuệ nhân tạo', NULL, NULL, 'https://tuyensinh.ntt.edu.vn/template/images/ic-27.png', NULL, NULL, NULL, NULL, 'Giới thiệu chung\nHiện nay, nhân loại đang ở trong giai đoạn đầu của cuộc cách mạng 4.0 và chúng ta đang chứng kiến sự vươn mình mạnh mẽ của hầu hết các lĩnh vực dưới sự hỗ trợ của công nghệ số. Mặc dù từ thập kỷ 70 của thế kỷ trước công nghệ robot đã có những bước chuyển mình đáng kể và đóng góp rất lớn vào sự phát triển chung của nhân loại, nhưng “trí thông minh” của robot vẫn là một rào cản đáng kể trong giai đoạn đó.', 'Chương trình đào tạo\nHiện tại bộ môn Cơ điện tử đang thực hiện đào tạo ngành công nghệ kỹ thuật cơ điện tử với 02 lĩnh vực trọng tâm là cơ điện tử, robot và trí tuệ nhân tạo. Trong đó, chuyên ngành robot và trí tuệ nhân tạo hệ cử nhân gồm 140 tín chỉ, hệ kỹ sư gồm 170 tín chỉ (bao gồm cả Quốc phòng an nình và Giáo dục thể chất). Chương trình này tập trình vào việc thiết kế, chế tạo và điều khiển robot với sự hỗ trợ của các thuật toán điều khiển và trí tuệ nhân tạo.\n\nĐiểm mạnh của chương trình đào tạo\n\n     – CTĐT hiện đại, cập nhật công nghệ IoT, xử lý ảnh và AI, tập trung đào tạo ứng dụng với trang thiết bị tiên tiến, đầy đủ và đáp ứng nhu cầu thực hành và nghiên cứu.\n     – Đội ngũ giảng viên giàu kinh nghiệm giảng dạy và nghiên cứu, giúp sinh viên tiếp cận kiến thức chuyên sâu.\n     – Sinh viên không chỉ nắm vững lý thuyết mà còn có cơ hội thực hành thực tế, sẵn sàng hòa nhập và phát triển trong môi trường công nghệ cao.\n\nCác công ty nhận sinh viên thực tập và làm việc\n\n     1. Công ty TNHH Sailun Vietnam\n     2. Công Ty TNHH Kỹ Thuật Công Nghệ Điện Tự Động Biển Đông (ESTEC)\n     3. Công ty Cổ phần Đầu tư – Thương mại – Kỹ thuật và Xây dựng VÂN KHÁNH\n     4. Công ty TNHH BATECH VN\n     5. Công ty CP Quản lý và Khai thác tòa nhà VNPT (PMC)\n     6. Công Ty TNHH TECHK\n     7. Công ty TNHH ITO VIệt Nam\n     8. Phân viện nghiên cứu điện tử, tin học, tự động hóa tại Tp.HCM\n     9. Công Ty TNHH Tư Vấn Đầu Tư Và Dịch Vụ Kỹ Thuật HHT\n\nCơ hội nghệ nghiệp\nRa trường, bạn sẽ trở thành những “ngôi sao” trong lĩnh vực công nghệ với nhiều vị trí hấp dẫn:\nChuyên ngành Robot và trí tuệ nhân tạo trình độ cử nhân\nChuyên ngành Robot và trí tuệ nhân tạo trình độ kỹ sư\nhttps://tuyensinh.ntt.edu.vn/upload/co-dien-tu/4.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/co-dien-tu/28852146726-9a88290dc0-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/co-dien-tu/28852185026-f282d7e0b6-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/co-dien-tu/28852200356-408ba4bc98-k.jpg', NULL, NULL, 'Cơ sở Q.12 được thiết kế với quy mô lớn cùng tổ hợp các khu tiện ích hiện đại hỗ trợ học tập khác như Hệ thống trung tâm thư viện, phòng tập gym, khu tự học, xưởng thực hành…phục vụ 100% các học phần thực hành và thí nghiệm.\nhttps://tuyensinh.ntt.edu.vn/upload/co-dien-tu/28852146726-9a88290dc0-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/co-dien-tu/28852185026-f282d7e0b6-k.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/co-dien-tu/28852200356-408ba4bc98-k.jpg', NULL, NULL, '[\"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/upload/co-dien-tu/4.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/co-dien-tu/28852146726-9a88290dc0-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/co-dien-tu/28852185026-f282d7e0b6-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/co-dien-tu/28852200356-408ba4bc98-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/co-dien-tu/28852146726-9a88290dc0-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/co-dien-tu/28852185026-f282d7e0b6-k.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/co-dien-tu/28852200356-408ba4bc98-k.jpg\"]', NULL, 'active', 0, '2025-11-10 02:31:56', '2025-11-10 02:31:56'),
(29, 95, '7140103', 'Công nghệ Giáo dục', 'Khoa Tâm lý - Giáo dục', NULL, 'https://tuyensinh.ntt.edu.vn/template/images/ic-27.png', 'Cử nhân', '3.5 năm', 'Q4, Q7', '40.5 triệu/năm', 'Giới thiệu chung\nNgành Công nghệ Giáo dục là ngành học mới nổi và đầy tiềm năng, kết hợp giữa kiến thức về giáo dục và công nghệ để tạo ra những giải pháp sáng tạo cho việc dạy và học. Với ngành học này, bạn sẽ được trang bị kiến thức và kỹ năng để ứng dụng công nghệ vào giáo dục, xây dựng chương trình đào tạo trực tuyến, tư vấn cho các cơ sở giáo dục; Thiết kế các sản phẩm giáo dục sáng tạo, các bài học tương tác bằng thực tế ảo, phát triển ứng dụng học tập thông minh, cá nhân hóa quá trình học tập; tham gia vào việc quản lý và vận hành các dự án, hệ thống giáo dục, quản trị thương hiệu và Marketing, website, fanpage của các cơ sở giáo dục, doanh nghiệp, công ty giáo dục.', 'Chương trình đào tạo ngành Công nghệ Giáo dục bao gồm các kiến thức, kĩ năng liên quan đến các lĩnh vực như Tâm lý học, Giáo dục học, phương pháp giảng dạy, đánh giá học tập; Công nghệ thông tin; Quản trị Công nghệ Giáo dục; Công nghệ giáo dục; Kỹ năng mềm: Kỹ năng giao tiếp, kỹ năng làm việc nhóm, kỹ năng giải quyết vấn đề,…Kĩ năng nghề: Kỹ thuật nhiếp ảnh và thiết kế thương hiệu trong giáo ­dục\n\nĐiểm khác biệt của Chương trình đào tạo ngành CNGD tại Đại học NTT:\nCó 54.3% thời lượng học lí thuyết và 45.7% thời lượng học thực hành (làm các bài thực hành trong phòng máy tính, thực hành truyền thông đa phương tiện… tham gia các dự án gắn với các loại hình công ty, tổ chức, cơ sở giáo dục….), sinh viên vừa được trải nghiệm, vừa được ứng dụng kiến thức lý thuyết vào thực tế, có cơ hội rèn luyện các kỹ năng mềm như kỹ năng giải quyết vấn đề một cách linh hoạt, kỹ năng làm việc nhóm, kỹ năng thuyết trình, báo cáo, qua đó giúp sinh viên hòa nhập, hội nhập vào môi trường làm việc của doanh nghiệp, công ty, tổ chức, cơ sở giáo dục… Điều này phù hợp với Triết lý giáo dục của Trường Đại học NTT “Thực học – Thực hành – Thực danh – Thực nghiệp”.\n\nTham gia các khóa học liệu số, xây dựng học liệu số của Đại học NTT;\nTham gia các dự án về đổi mới phương pháp dạy học trong các cơ sở giáo dục khác nhau.', NULL, 'Sinh viên tốt nghiệp ngành Công nghệ Giáo dục có thể làm nhiều công việc theo các chuyên ngành chuyên sâu khác nhau như:\nChuyên ngành 1: Ứng dụng công nghệ vào giáo dục.\nChuyên ngành 2: Thiết kế và phát triển công nghệ giáo dục.\nChuyên ngành 3: Quản trị công nghệ giáo dục.\nhttps://tuyensinh.ntt.edu.vn/upload/cngd/4.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/qtkd-sang-tao/6.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/cngd/42.JPG\nhttps://tuyensinh.ntt.edu.vn/upload/qtkd-sang-tao/38.JPG', 'Nhà trường đã đầu tư hàng ngàn tỷ đồng để xây dựng phòng học, phòng thí nghiêm, phòng thực hành khang trang, những trang thiết bị, máy móc tân tiến nhất để đáp ứng tối đa nhu cầu học tập của sinh viên.\nhttps://tuyensinh.ntt.edu.vn/upload/qtkd-sang-tao/6.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/cngd/42.JPG\nhttps://tuyensinh.ntt.edu.vn/upload/qtkd-sang-tao/38.JPG', 'Phương thức xét tuyển\n\n\nTiêu chí xét tuyển\nPhương thức	200 - Xét tuyển Học Bạ THPT\nTiêu chí 1	Tổng ĐTB môn học cả năm lớp 12 theo tổ hợp môn (DTB)\nTiêu chí 2	Điểm TB Cả năm lớp 12/ Điểm xét tốt nghiệp THPT (CN12)\nPhương thức	100 - Xét tuyển kết quả thi tốt nghiệp THPT\nPhương thức	402 - Xét tuyển kết quả thi ĐGNL\nPhương thức	Xét Ưu tiên/Tuyển thẳng\nĐăng ký ngay\nLiên hệ để được tư vấn\nChương trình tuyển sinh\nEmail\ntuyensinh@ntt.edu.vn\nHotline\nHotline tuyển sinh: 0902 298 300\n0912 298 300\nHọ và tên', NULL, '[\"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/upload/cngd/4.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/qtkd-sang-tao/6.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/qtkd-sang-tao/6.jpg\"]', NULL, 'active', 1, '2025-11-10 02:31:56', '2025-11-10 00:09:36'),
(30, 97, '7210208', 'Piano', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'active', 2, '2025-11-10 02:31:56', '2025-11-09 20:51:16'),
(31, 101, '7210243', 'Biên đạo múa', 'Khoa Âm nhạc - Điện ảnh', NULL, 'https://tuyensinh.ntt.edu.vn/template/images/ic-27.png', 'Cử nhân', '3.5 năm', 'Q4', '42 triệu/năm', 'Giới thiệu chung\nNgành Biên đạo múa – Thổi hồn nghệ thuật vào từng chuyển động', 'Chuyên ngành 1: Sáng tác – Giảng dạy hướng đến đào tạo các biên đạo múa và giảng viên múa chuyên nghiệp. Sinh viên sẽ được trang bị kiến thức về:\n\nTrình độ đào tạo : Đại học - Loại hình đào tạo : Chính quy\n\n Kỹ thuật biên đạo múa từ cơ bản đến nâng cao.\nLý thuyết giảng dạy và phương pháp huấn luyện.\nLịch sử, văn hóa múa và các thể loại múa khác nhau.\nKỹ năng quản lý lớp học và tổ chức chương trình biểu diễn.\nChương trình đào tạo được cấu trúc đặc biệt phù hợp và đáp ứng nhu cầu xã hội, đặc thù ngành nghề, trong đó tích hợp kiến thức 02 ngành Biên đạo và Huấn luyện múa. Sinh viên Biên đạo chuyên ngành này nắm được những kiến thức cơ bản của sáng tác tác phẩm múa và phương pháp giảng dạy các môn múa cơ bản.\n\nChuyên ngành 2: Sáng tác – Diễn viên múa\n\nTrình độ đào tạo : Đại học - Loại hình đào tạo : Chính quy\n\nNếu bạn đam mê biểu diễn và mong muốn trở thành một vũ công chuyên nghiệp, chuyên ngành 2: Sáng tác – Diễn viên múa sẽ là lựa chọn hoàn hảo. Chương trình đào tạo bao gồm:\n\nRèn luyện thể chất và kỹ thuật múa chuyên sâu.\nBiểu diễn đa dạng các thể loại múa: cổ điển, hiện đại, đương đại…\nPhát triển khả năng sáng tạo và ứng biến trên sân khấu.\nKỹ năng làm việc nhóm và phối hợp trong dàn dựng tác phẩm.\nChương trình đào tạo được cấu trúc đặc biệt phù hợp và đáp ứng nhu cầu xã hội, đặc thù ngành nghề, trong đó tích hợp kiến thức 02 ngành Biên đạo múa và Diễn viên múa. Sinh viên Biên đạo chuyên ngành này nắm được những kiến thức cơ bản của sáng tác tác phẩm múa và các kỹ thuật kỹ năng biểu diễn các môn múa cơ bản như múa Ballet CĐCÂ, múa Dân gian dân tộc, múa hện đại, đương đại.', NULL, 'Sau khi hoàn thành chương trình đào tạo, sinh viên có thể làm việc tại:\nCác đoàn múa chuyên nghiệp\nTrường nghệ thuật và trung tâm đào tạo múa\nTổ chức sự kiện, dàn dựng chương trình biểu diễn\nMở lớp dạy múa hoặc phát triển sự nghiệp cá nhân\nhttps://tuyensinh.ntt.edu.vn/upload/mua/bien-dao-tre-pho-dien-be-ngoai-2-4586.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/am-nhac/xet-tuyen-nganh-thanh-nhac.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/piano/xet-tuyen-nganh-piano.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/qtkd-sang-tao/38.JPG', 'Nhà trường đã có 4 phòng chuyên môn, 1 phòng đa phương tiện, hội trường biểu diễn báo cáo. Ngoài ra, các phòng học môn tập thể, lý thuyết cũng được trang bị đầy đủ các phương tiện nghe – nhìn như: máy tính, máy chiếu, đầu đĩa, âm ly, micro…\nhttps://tuyensinh.ntt.edu.vn/upload/am-nhac/xet-tuyen-nganh-thanh-nhac.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/piano/xet-tuyen-nganh-piano.jpg\nhttps://tuyensinh.ntt.edu.vn/upload/qtkd-sang-tao/38.JPG', 'Phương thức xét tuyển\n\n\nXét tuyển theo tổ hợp môn quy định:\n\nĐối với các môn cơ bản (Toán, Ngữ văn): xét từ điểm thi tốt nghiệp THPT năm 2025 hoặc điểm học bạ THPT.\nĐối với các môn năng khiếu: xét từ điểm thi năng khiếu do Trường Đại học Nguyễn Tất Thành tổ chức hoặc dùng kết quả thi năng khiếu của các Trường khác.\n1/ Ngành: Thiết kế đồ họa, Thiết kế nội thất, Kiến trúc\n\nThí sinh xét tuyển theo tổ hợp có môn năng khiếu sẽ thi các môn theo quy định:\nVẽ trang trí màu: thời gian 240 phút liên tục\nV', NULL, '[\"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/template/images/ic-27.png\", \"https://tuyensinh.ntt.edu.vn/upload/mua/bien-dao-tre-pho-dien-be-ngoai-2-4586.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/am-nhac/xet-tuyen-nganh-thanh-nhac.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/piano/xet-tuyen-nganh-piano.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/am-nhac/xet-tuyen-nganh-thanh-nhac.jpg\", \"https://tuyensinh.ntt.edu.vn/upload/piano/xet-tuyen-nganh-piano.jpg\"]', NULL, 'active', 1, '2025-11-10 02:31:56', '2025-11-10 00:09:15'),
(32, 52, '7340101_QT', 'Quản trị kinh doanh (Chuẩn quốc tế)', 'Đại học Nguyễn Tất Thành', '0938116244', 'https://tuyensinh.ntt.edu.vn', 'Cử nhân', '4 năm', 'Q4', '67.4 triệu/năm', '', 'Ngành đào tạo\nCâu hỏi của bạn\nGửi thông tin', '[]', 'Chuyên viên đối ngoại; Chuyên viên marketing/truyền thông\nChuyên viên phát triển/ nghiên cứu thị trường; Chuyên viên tư vấn đầu tư\nChuyên viên phát triển sản phẩm dịch vụ; Chuyên viên chăm sóc khách hàng\nChuyên viên hoạch định tài chính; Chuyên viên quản trị nhân sự\nTự chủ kinh doanh', '331 Đỗ Mười, Phường An Phú Đông, TP. Hồ Chí Minh\nThứ 2 đến Chủ nhật: 07h30-12h00 và 13h00-16h30\nTheo dõi chúng tôi:\n© Bản quyền thuộc về Đại học Nguyễn Tất Thành\nlogo-fix.png', '1900 2039 (bấm phím 6 hoặc 305)\ntuyensinh@ntt.edu.vn', '', '[\"png\", \"jpg\"]', '[]', 'active', 0, '2025-11-10 03:22:20', '2025-11-10 03:22:20'),
(33, 53, '7340101_KDTP', 'Quản trị kinh doanh dược mỹ phẩm và thực phẩm', 'Đại học Nguyễn Tất Thành', '', 'https://tuyensinh.ntt.edu.vn', 'Cử nhân', '4 năm', 'Q4', '', '', 'Ngành đào tạo\nCâu hỏi của bạn\nGửi thông tin', '[]', 'Cán bộ quản lý ở các công ty, nhà máy sản xuất và kinh doanh dược mỹ phẩm hoặc thực phẩm\nChuyên viên marketing trong lĩnh vực dược mỹ phẩm hoặc thực phẩm\nNhân viên ở các phòng kinh doanh, kế hoạch, vật tư trong công ty dược mỹ phẩm hoặc thực phẩm\nQA tại nhà máy sản xuất dược mỹ phẩm hoặc thực phẩm\nKhởi nghiệp trong lĩnh vực: kinh doanh dược/mỹ phẩm/thực phẩm, kinh doanh nguyên liệu và phụ gia thực phẩm, kinh doanh máy và thiết bị liên quan đến lĩnh vực dược/mỹ phẩm/thực phẩm', '331 Đỗ Mười, Phường An Phú Đông, TP. Hồ Chí Minh\nThứ 2 đến Chủ nhật: 07h30-12h00 và 13h00-16h30\nTheo dõi chúng tôi:\n© Bản quyền thuộc về Đại học Nguyễn Tất Thành\nlogo-fix.png', '1900 2039 (bấm phím 6 hoặc 305)\ntuyensinh@ntt.edu.vn', '', '[\"png\", \"jpg\"]', '[]', 'active', 0, '2025-11-10 03:22:20', '2025-11-10 03:22:20'),
(34, 54, '7340101_KDST', 'Kinh doanh sáng tạo', 'Đại học Nguyễn Tất Thành', '', '', 'Cử nhân', '4 năm', 'Q4', '', 'Ngành Kinh doanh sáng tạo là một trong những ngành đào tạo tại Đại học Nguyễn Tất Thành.', 'Chương trình đào tạo ngành Kinh doanh sáng tạo được thiết kế theo chuẩn quốc tế, đáp ứng nhu cầu thị trường lao động.', '[]', 'Sinh viên tốt nghiệp có thể làm việc tại các doanh nghiệp, tổ chức trong và ngoài nước.', 'Môi trường học tập hiện đại với đội ngũ giảng viên giàu kinh nghiệm.', 'Xét tuyển theo học bạ THPT, kết quả thi tốt nghiệp THPT, hoặc đánh giá năng lực.', 'Theo quy định của Bộ Giáo dục và Đào tạo', '[]', '[]', 'active', 0, '2025-11-10 03:22:20', '2025-11-10 03:22:20'),
(35, 55, '7340101_DNCN', 'Quản trị doanh nghiệp và công nghệ', 'Đại học Nguyễn Tất Thành', '0838116244', 'https://tuyensinh.ntt.edu.vn', 'Cử nhân', '4 năm', 'Q4', '67.4 triệu/năm', '', 'Ngành đào tạo\nCâu hỏi của bạn\nGửi thông tin', '[]', 'Chuyên viên quan hệ khách hàng/Chuyên viên tư vấn kinh doanh\nChuyên viên quản lý chuỗi cung ứng\nChuyên viên quản trị doanh nghiệp/Chuyên viên quản trị dự án\nChuyên viên quản lý tài chính/Chuyên viên quản lý dự án công nghệ\nChuyên viên kinh doanh số & thương mại điện tử/Chuyên viên phân tích dữ liệu kinh doanh (AI & tối ưu doanh thu)', '331 Đỗ Mười, Phường An Phú Đông, TP. Hồ Chí Minh\nThứ 2 đến Chủ nhật: 07h30-12h00 và 13h00-16h30\nTheo dõi chúng tôi:\n© Bản quyền thuộc về Đại học Nguyễn Tất Thành\nlogo-fix.png', '1900 2039 (bấm phím 6 hoặc 305)\ntuyensinh@ntt.edu.vn', '', '[\"png\", \"jpg\", \"JPG\"]', '[]', 'active', 0, '2025-11-10 03:22:20', '2025-11-10 03:22:20'),
(36, 56, '7340404', 'Quản trị nhân lực', 'Khoa Quản trị kinh doanh', '', 'https://tuyensinh.ntt.edu.vn', 'Cử nhân', '3 năm', 'Q4', '52.7 triệu/năm', 'Chuyên viên: quản lý đào tạo, tuyển dụng, tiền lương, thưởng, phúc lợi\nTư vấn viên về nhân sự, tư vấn viên tuyển dụng', 'Ngành đào tạo\nCâu hỏi của bạn\nGửi thông tin', '[]', '', '331 Đỗ Mười, Phường An Phú Đông, TP. Hồ Chí Minh\nThứ 2 đến Chủ nhật: 07h30-12h00 và 13h00-16h30\nTheo dõi chúng tôi:\n© Bản quyền thuộc về Đại học Nguyễn Tất Thành\nlogo-fix.png', '1900 2039 (bấm phím 6 hoặc 305)\ntuyensinh@ntt.edu.vn', '', '[\"png\", \"jpg\"]', '[]', 'active', 0, '2025-11-10 03:22:21', '2025-11-10 03:22:21'),
(37, 58, '7340115_DM', 'Marketing Số và Truyền thông Xã hội', 'Khoa Quản trị kinh doanh', '3234207948', 'https://tuyensinh.ntt.edu.vn', 'Cử nhân', '3 năm', 'Q4', '55.7 triệu/năm', 'Mã ngành : 7340115\nVăn bằng : Cử nhân\nThời gian đào tạo : 3 năm - 3,5 năm\nĐịa điểm học : Q12\nHọc phí trung bình : 55.7 triệu/năm\nMarketing\nMarketing', 'Ngành đào tạo\nCâu hỏi của bạn\nGửi thông tin', '[]', 'Chuyên viên nghiên cứu phát triển thị trường, quảng cáo, quan hệ công chúng, chăm sóc khách hàng, quản lý và phát triển thương hiệu, quản lý mạng xã hội, chuyên viên SEO… tại các công ty liên doanh, tập đoàn đa quốc gia, các công ty quảng cáo - truyền thông\nGiảng dạy, chuyên gia nghiên cứu và tư vấn chiến lược marketing', '331 Đỗ Mười, Phường An Phú Đông, TP. Hồ Chí Minh\nThứ 2 đến Chủ nhật: 07h30-12h00 và 13h00-16h30\nTheo dõi chúng tôi:\n© Bản quyền thuộc về Đại học Nguyễn Tất Thành\nlogo-fix.png', '1900 2039 (bấm phím 6 hoặc 305)\ntuyensinh@ntt.edu.vn', '', '[\"png\", \"jpg\"]', '[]', 'active', 0, '2025-11-10 03:22:21', '2025-11-10 03:22:21'),
(38, 59, '7340120', 'Kinh doanh quốc tế', 'Khoa Quản trị kinh doanh', '', 'https://tuyensinh.ntt.edu.vn', 'Cử nhân', '3 năm', 'Q4', '53.2 triệu/năm', 'Mã ngành : 7340120\nVăn bằng : Cử nhân\nThời gian đào tạo : 3 năm - 3,5 năm\nĐịa điểm học : Q12\nHọc phí trung bình : 53.2 triệu/năm\nKinh doanh quốc tế\nKinh doanh quốc tế', 'Ngành đào tạo\nCâu hỏi của bạn\nGửi thông tin', '[]', 'Chuyên viên ngân hàng, chuyên viên xuất nhập khẩu, nghiên cứu thị trường, hoạch định tài chính quốc tế\nChuyên viên marketing quốc tế\nChuyên gia xúc tiến thương mại, tư vấn đầu tư quốc tế\nNhà tư vấn quản trị kinh doanh quốc tế; tư vấn luật thương mại quốc tế\nChuyên gia nghiên cứu và giảng dạy về kinh doanh quốc tế', '331 Đỗ Mười, Phường An Phú Đông, TP. Hồ Chí Minh\nThứ 2 đến Chủ nhật: 07h30-12h00 và 13h00-16h30\nTheo dõi chúng tôi:\n© Bản quyền thuộc về Đại học Nguyễn Tất Thành\nlogo-fix.png', '1900 2039 (bấm phím 6 hoặc 305)\ntuyensinh@ntt.edu.vn', '', '[\"png\", \"jpg\"]', '[]', 'active', 0, '2025-11-10 03:22:21', '2025-11-10 03:22:21'),
(39, 60, '7340122', 'Thương mại điện tử', 'Khoa Quản trị kinh doanh', '3234207759', 'https://tuyensinh.ntt.edu.vn', 'Cử nhân', '3 năm', 'Q4', '46.7 triệu/năm', 'Thương mại điện tử là hình thức kinh doanh trực tuyến nhằm thực hiện các giao dịch mua bán, trao đổi, thanh toán hàng hóa thông qua mạng internet, các website bán hàng của các cá nhân, doanh nghiệp hoặc các kênh thương mại điện tử, sàn giao dịch điện tử; từ đó tạo cầu nối giữa người bán và người mua giúp quá trình mua bán được thực hiện nhanh và thuận lợi.\nCử nhân Thương mại điện tử là “chuyên gia” nghiên cứu về các hoạt động thương mại thông qua những phương tiện điện tử hiện đại, từ đó giúp cho hoạt động thương mại diễn ra nhanh hơn, hiệu quả hơn, tiết kiệm chi phí, mở rộng không gian kinh doanh.', 'Ngành đào tạo\nCâu hỏi của bạn\nGửi thông tin', '[]', 'Nhân viên kinh doanh online, quản lý website chuyên về các trang thương mại điện tử\nChuyên viên marketing online, xây dựng các hệ thống giao dịch thương mại, kinh doanh trực tuyến\nChuyên viên tư vấn cho các công ty tư vấn, giải pháp, xây dựng và bảo trì các dự án liên quan thương mại điện tử hoặc quản trị doanh nghiệp điện tử', '331 Đỗ Mười, Phường An Phú Đông, TP. Hồ Chí Minh\nThứ 2 đến Chủ nhật: 07h30-12h00 và 13h00-16h30\nTheo dõi chúng tôi:\n© Bản quyền thuộc về Đại học Nguyễn Tất Thành\nlogo-fix.png', '1900 2039 (bấm phím 6 hoặc 305)\ntuyensinh@ntt.edu.vn', '', '[\"png\", \"jpg\"]', '[]', 'active', 0, '2025-11-10 03:22:21', '2025-11-10 03:22:21'),
(40, 61, '7340122_QT', 'Thương mại điện tử (Chuẩn quốc tế)', 'Đại học Nguyễn Tất Thành', '0938116244', 'https://tuyensinh.ntt.edu.vn', 'Cử nhân', '4 năm', 'Q4', '67.4 triệu/năm', '', 'Ngành đào tạo\nCâu hỏi của bạn\nGửi thông tin', '[]', 'Nhân viên marketing trực tuyến; Nhân viên truyền thông trực tuyến; Nhân viên kinh doanh trực tuyến;\nNhân viên quản trị trang thương mại điện tử;\nNhân viên phân tích hành vi khách hàng; Nhân viên chăm sóc khách hàng;\nNhân viên quản lý kênh phân phối;\nKhởi nghiệp kinh doanh', '331 Đỗ Mười, Phường An Phú Đông, TP. Hồ Chí Minh\nThứ 2 đến Chủ nhật: 07h30-12h00 và 13h00-16h30\nTheo dõi chúng tôi:\n© Bản quyền thuộc về Đại học Nguyễn Tất Thành\nlogo-fix.png', '1900 2039 (bấm phím 6 hoặc 305)\ntuyensinh@ntt.edu.vn', '', '[\"png\", \"jpg\"]', '[]', 'active', 0, '2025-11-10 03:22:21', '2025-11-10 03:22:21'),
(41, 64, '7340301_QT', 'Kế toán (Chuẩn quốc tế)', 'Đại học Nguyễn Tất Thành', '0938116244', 'https://tuyensinh.ntt.edu.vn', 'Cử nhân', '4 năm', 'Q4', '67.4 triệu/năm', '', 'Ngành đào tạo\nCâu hỏi của bạn\nGửi thông tin', '[]', 'Nhân viên kế toán/kế toán viên (kế toán tổng hợp, kế toán công nợ, kế toán chi phí, kế toán thuế\nGiao dịch viên ngân hàng\nChuyên viên tín dụng; Chuyên viên tư vấn dịch vụ tài chính; Chuyên viên phân tích tài chính/ tư vấn tài chính doanh nghiệp; Chuyên viên tư vấn thuế\nThủ quỹ\nKiểm soát viên nội bộ; Kiểm toán viên', '331 Đỗ Mười, Phường An Phú Đông, TP. Hồ Chí Minh\nThứ 2 đến Chủ nhật: 07h30-12h00 và 13h00-16h30\nTheo dõi chúng tôi:\n© Bản quyền thuộc về Đại học Nguyễn Tất Thành\nlogo-fix.png', '1900 2039 (bấm phím 6 hoặc 305)\ntuyensinh@ntt.edu.vn', '', '[\"png\", \"jpg\"]', '[]', 'active', 0, '2025-11-10 03:22:21', '2025-11-10 03:22:21'),
(42, 67, '7380107_QT', 'Luật kinh tế (Chuẩn quốc tế)', 'Đại học Nguyễn Tất Thành', '0938116244', 'https://tuyensinh.ntt.edu.vn', 'Cử nhân', '4 năm', 'Q4', '67.4 triệu/năm', '', 'Ngành đào tạo\nCâu hỏi của bạn\nGửi thông tin', '[]', 'Chuyên viên pháp lý, pháp chế DN; Chuyên viên tư vấn pháp luật\nChuyên viên hành chính cơ quan nhà nước\nChuyên viên kiểm soát gian lận nội bộ\nLuật sư; Đấu giá viên\nKiểm sát viên; Công chứng viên', '331 Đỗ Mười, Phường An Phú Đông, TP. Hồ Chí Minh\nThứ 2 đến Chủ nhật: 07h30-12h00 và 13h00-16h30\nTheo dõi chúng tôi:\n© Bản quyền thuộc về Đại học Nguyễn Tất Thành\nlogo-fix.png', '1900 2039 (bấm phím 6 hoặc 305)\ntuyensinh@ntt.edu.vn', '', '[\"png\", \"jpg\"]', '[]', 'active', 0, '2025-11-10 03:22:21', '2025-11-10 03:22:21'),
(43, 68, '7310109', 'Kinh tế số - Kinh doanh số', 'Khoa Quản trị kinh doanh', '', 'https://tuyensinh.ntt.edu.vn', 'Cử nhân', '4 năm', 'Q4', '50 triệu/năm', '', 'Ngành đào tạo\nCâu hỏi của bạn\nGửi thông tin', '[]', 'Chuyên viên kinh doanh số\nChuyên viên Digital Marketing\nChuyên viên thương mại điện tử\nChuyên viên chuyển đổi số; Chuyên viên ứng dụng AI\nQuản lý dự án công nghệ thông tin (IT Project Manager)', '331 Đỗ Mười, Phường An Phú Đông, TP. Hồ Chí Minh\nThứ 2 đến Chủ nhật: 07h30-12h00 và 13h00-16h30\nTheo dõi chúng tôi:\n© Bản quyền thuộc về Đại học Nguyễn Tất Thành\nlogo-fix.png', '1900 2039 (bấm phím 6 hoặc 305)\ntuyensinh@ntt.edu.vn', '', '[\"png\", \"jpg\"]', '[]', 'active', 0, '2025-11-10 03:22:21', '2025-11-10 03:22:21'),
(44, 74, '7480201_QT', 'Công nghệ thông tin (Chuẩn quốc tế)', 'Đại học Nguyễn Tất Thành', '0938116244', 'https://tuyensinh.ntt.edu.vn', 'Kĩ sư', '4 năm', 'Q4', '58.6 triệu/năm', '', 'Ngành đào tạo\nCâu hỏi của bạn\nGửi thông tin', '[]', 'Lập trình viên/Chuyên viên phân tích nghiệp vụ\nKỹ sư kiểm thử phần mềm/Kỹ sư thiết kế phần mềm/Kỹ sư phân tích dữ liệu\nKỹ sư triển khai hệ thống/Kỹ sư mạng/Quản trị viên mạng/Kỹ sư điện toán đám mây\nKỹ sư trí tuệ nhân tạo/Kỹ sư/Nhà phát triển Internet vạn vật\nChuyên viên tư vấn giải pháp', '331 Đỗ Mười, Phường An Phú Đông, TP. Hồ Chí Minh\nThứ 2 đến Chủ nhật: 07h30-12h00 và 13h00-16h30\nTheo dõi chúng tôi:\n© Bản quyền thuộc về Đại học Nguyễn Tất Thành\nlogo-fix.png', '1900 2039 (bấm phím 6 hoặc 305)\ntuyensinh@ntt.edu.vn', '', '[\"png\", \"jpg\"]', '[]', 'active', 1, '2025-11-10 03:22:21', '2025-11-09 20:52:06'),
(45, 79, '7440122', 'Khoa học vật liệu - Vật liệu tiên tiến và Công nghệ nano', 'Khoa Khoa học Ứng dụng và Công nghệ', '', 'https://tuyensinh.ntt.edu.vn', 'Cử nhân', '4 năm', 'Q4', '39 triệu/năm', 'Họ là ai?', 'Ngành đào tạo\nCâu hỏi của bạn\nGửi thông tin', '[]', 'Phù hợp với những ai muốn tham gia vào lĩnh vực khoa học và công nghiệp vật liệu ngay sau khi tốt nghiệp.', '331 Đỗ Mười, Phường An Phú Đông, TP. Hồ Chí Minh\nThứ 2 đến Chủ nhật: 07h30-12h00 và 13h00-16h30\nTheo dõi chúng tôi:\n© Bản quyền thuộc về Đại học Nguyễn Tất Thành\nlogo-fix.png', '1900 2039 (bấm phím 6 hoặc 305)\ntuyensinh@ntt.edu.vn', '', '[\"png\", \"jpg\"]', '[]', 'active', 0, '2025-11-10 03:22:21', '2025-11-10 03:22:21'),
(46, 81, '751030102', 'Tự động hóa', 'Đại học Nguyễn Tất Thành', '0972120603', 'https://tuyensinh.ntt.edu.vn', 'Cử nhân', '4 năm', 'Q4', '', 'Mã chuyên ngành : 1382\nTự động hóa\nTự động hóa', 'Ngành đào tạo\nCâu hỏi của bạn\nGửi thông tin', '[]', 'Chuyên ngành Tự động hóa hệ cử nhân\nChuyên ngành Tự động hóa hệ kỹ sư', '331 Đỗ Mười, Phường An Phú Đông, TP. Hồ Chí Minh\nThứ 2 đến Chủ nhật: 07h30-12h00 và 13h00-16h30\nTheo dõi chúng tôi:\n© Bản quyền thuộc về Đại học Nguyễn Tất Thành\nlogo-fix.png', '1900 2039 (bấm phím 6 hoặc 305)\ntuyensinh@ntt.edu.vn', '', '[\"png\", \"jpg\"]', '[]', 'active', 0, '2025-11-10 03:22:21', '2025-11-10 03:22:21'),
(47, 82, '751030103', 'Công nghệ vi mạch bán dẫn', 'Đại học Nguyễn Tất Thành', '', '', 'Cử nhân', '4 năm', 'Q4', '', 'Ngành Công nghệ vi mạch bán dẫn là một trong những ngành đào tạo tại Đại học Nguyễn Tất Thành.', 'Chương trình đào tạo ngành Công nghệ vi mạch bán dẫn được thiết kế theo chuẩn quốc tế, đáp ứng nhu cầu thị trường lao động.', '[]', 'Sinh viên tốt nghiệp có thể làm việc tại các doanh nghiệp, tổ chức trong và ngoài nước.', 'Môi trường học tập hiện đại với đội ngũ giảng viên giàu kinh nghiệm.', 'Xét tuyển theo học bạ THPT, kết quả thi tốt nghiệp THPT, hoặc đánh giá năng lực.', 'Theo quy định của Bộ Giáo dục và Đào tạo', '[]', '[]', 'active', 0, '2025-11-10 03:22:21', '2025-11-10 03:22:21'),
(48, 87, '7310401', 'Tâm lý học - Tham vấn và trị liệu tâm lý - Tham vấn và quản trị nhân sự', 'Khoa Tâm lý - Giáo dục', '2436062763', 'https://tuyensinh.ntt.edu.vn', 'Cử nhân', '4 năm', 'Q4', '45 triệu/năm', '', 'Ngành đào tạo\nCâu hỏi của bạn\nGửi thông tin', '[]', 'Chuyên viên tham vấn, trị liệu tâm lý tại các trung tâm, bệnh viện\nNghiên cứu khoa học tâm lý tại các viện, trung tâm, cơ quan điều tra tâm lý tội phạm\nChuyên gia tham vấn trên các kênh truyền thông, trung tâm phát thanh, đài truyền hình\nMở các trung tâm tham vấn, trị liệu tâm lý\nGiảng dạy, nghiên cứu chuyên sâu về khoa học tâm lý tại các trường đại học, cao đẳng', '331 Đỗ Mười, Phường An Phú Đông, TP. Hồ Chí Minh\nThứ 2 đến Chủ nhật: 07h30-12h00 và 13h00-16h30\nTheo dõi chúng tôi:\n© Bản quyền thuộc về Đại học Nguyễn Tất Thành\nlogo-fix.png', '1900 2039 (bấm phím 6 hoặc 305)\ntuyensinh@ntt.edu.vn', '', '[\"png\", \"jpg\"]', '[]', 'active', 0, '2025-11-10 03:22:21', '2025-11-10 03:22:21'),
(49, 88, '7310608', 'Đông phương học - Hàn Quốc học - Nhật Bản học', 'Khoa Ngoại ngữ', '', 'https://tuyensinh.ntt.edu.vn', 'Cử nhân', '4 năm', 'Q4', '44.8 triệu/năm', 'Mã ngành : 7310608\nVăn bằng : Cử nhân\nThời gian đào tạo : 3.5 năm\nĐịa điểm học : Q12\nHọc phí trung bình : 44.8 triệu/năm\nĐông phương học\nĐông phương học', 'Ngành đào tạo\nCâu hỏi của bạn\nGửi thông tin', '[]', 'Phiên dịch và biên dịch cho các doanh nghiệp của Việt Nam và nước ngoài có sử dụng tiếng Hàn, tiếng Nhật trong hoạt động kinh doanh, dịch vụ ở các vị trí như thư ký, trợ lý, hỗ trợ kỹ thuật, nhân sự, marketing…\nDịch thuật, biên dịch cho các tòa soạn báo, tạp chí; dịch phim cho các cơ quan truyền thông, điện ảnh…\nHướng dẫn viên du lịch, tổ chức sự kiện, lễ tân… trong lĩnh vực du lịch cho các công ty du lịch trong và ngoài nước có sử dụng tiếng Hàn/tiếng Nhật', '331 Đỗ Mười, Phường An Phú Đông, TP. Hồ Chí Minh\nThứ 2 đến Chủ nhật: 07h30-12h00 và 13h00-16h30\nTheo dõi chúng tôi:\n© Bản quyền thuộc về Đại học Nguyễn Tất Thành\nlogo-fix.png', '1900 2039 (bấm phím 6 hoặc 305)\ntuyensinh@ntt.edu.vn', '', '[\"png\", \"jpg\"]', '[]', 'active', 0, '2025-11-10 03:22:21', '2025-11-10 03:22:21');
INSERT INTO `program_details` (`id`, `major_id`, `major_code`, `major_name`, `faculty_name`, `faculty_phone`, `faculty_website`, `degree_type`, `duration`, `campus_location`, `tuition_fee`, `introduction`, `program_description`, `specializations`, `career_opportunities`, `learning_environment`, `admission_methods`, `admission_criteria`, `images`, `videos`, `status`, `views_count`, `created_at`, `updated_at`) VALUES
(50, 89, '7320104', 'Truyền thông đa phương tiện - Kỹ thuật truyền thông đa phương tiện - Truyền thông doanh nghiệp - Sán', 'Khoa Truyền thông sáng tạo', '3739231713', 'https://tuyensinh.ntt.edu.vn', 'Cử nhân', '4 năm', 'Q4', '48.6 triệu/năm', 'Mã ngành : 7320104\nVăn bằng : Cử nhân\nThời gian đào tạo : 3.5 năm\nĐịa điểm học : Q12\nHọc phí trung bình : 48.6 triệu/năm\nTruyền thông đa phương tiện\nTruyền thông đa phương tiện', 'Ngành đào tạo\nCâu hỏi của bạn\nGửi thông tin', '[]', 'Chuyên ngành Kỹ thuật truyền thông đa phương tiện\nChuyên ngành Truyền thông doanh nghiệp', '331 Đỗ Mười, Phường An Phú Đông, TP. Hồ Chí Minh\nThứ 2 đến Chủ nhật: 07h30-12h00 và 13h00-16h30\nTheo dõi chúng tôi:\n© Bản quyền thuộc về Đại học Nguyễn Tất Thành\nlogo-fix.png', '1900 2039 (bấm phím 6 hoặc 305)\ntuyensinh@ntt.edu.vn', '', '[\"png\", \"jpg\"]', '[]', 'active', 0, '2025-11-10 03:22:21', '2025-11-10 03:22:21'),
(51, 90, '7320108', 'Quan hệ công chúng', 'Khoa Truyền thông sáng tạo', '5013075065', 'https://tuyensinh.ntt.edu.vn', 'Cử nhân', '3 năm', 'Q4', '48 triệu/năm', '', 'Ngành đào tạo\nCâu hỏi của bạn\nGửi thông tin', '[]', 'Chuyên viên truyền thông/PR, phụ trách quan hệ báo chí, quan hệ cộng đồng, truyền thông nội bộ… tại các cơ quan, doanh nghiệp, các tổ chức kinh tế, quốc tế, tổ chức phi chính phủ\nChuyên viên tư vấn quan hệ công chúng tại các công ty tư vấn quản trị truyền thông doanh nghiệp, hay các Sở/Ban/Ngành liên quan đến truyền thông\nPhóng viên, biên tập viên tại các cơ quan thông tấn báo chí, đài phát thanh - truyền hình\n+ Nghiên cứu, giảng dạy về quan hệ công chúng/ PR tại các trường đại học, cao đẳng', '331 Đỗ Mười, Phường An Phú Đông, TP. Hồ Chí Minh\nThứ 2 đến Chủ nhật: 07h30-12h00 và 13h00-16h30\nTheo dõi chúng tôi:\n© Bản quyền thuộc về Đại học Nguyễn Tất Thành\nlogo-fix.png', '1900 2039 (bấm phím 6 hoặc 305)\ntuyensinh@ntt.edu.vn', '', '[\"png\", \"jpg\"]', '[]', 'active', 0, '2025-11-10 03:22:21', '2025-11-10 03:22:21'),
(52, 93, '7810201_QT', 'Quản trị khách sạn (Chuẩn quốc tế)', 'Đại học Nguyễn Tất Thành', '0938116244', 'https://tuyensinh.ntt.edu.vn', 'Cử nhân', '4 năm', 'Q4', '67.4 triệu/năm', '', 'Ngành đào tạo\nCâu hỏi của bạn\nGửi thông tin', '[]', 'Nhân viên chăm sóc khách hàng; Nhân viên tổ chức sự kiện\nNhân viên kinh doanh; Nhân viên phát triển sản phẩm dịch vụ\nNhân viên lễ tân; Nhân viên điều hành tour\nGiám sát dịch vụ buồng phòng; Giám sát tiền sảnh/lễ tân\nGiám sát chất lượng dịch vụ; Giám sát vận hành', '331 Đỗ Mười, Phường An Phú Đông, TP. Hồ Chí Minh\nThứ 2 đến Chủ nhật: 07h30-12h00 và 13h00-16h30\nTheo dõi chúng tôi:\n© Bản quyền thuộc về Đại học Nguyễn Tất Thành\nlogo-fix.png', '1900 2039 (bấm phím 6 hoặc 305)\ntuyensinh@ntt.edu.vn', '', '[\"png\", \"jpg\"]', '[]', 'active', 0, '2025-11-10 03:22:21', '2025-11-10 03:22:21'),
(53, 94, '7810202', 'Quản trị nhà hàng và dịch vụ ăn uống', 'Khoa Du lịch', '3763577508', 'https://tuyensinh.ntt.edu.vn', 'Cử nhân', '3 năm', 'Q4', '47.8 triệu/năm', 'Mã ngành : 7810202\nVăn bằng : Cử nhân\nThời gian đào tạo : 3 năm\nĐịa điểm học : Q12\nHọc phí trung bình : 47.8 triệu/năm\nQuản trị Nhà hàng và Dịch vụ ăn uống\nQuản trị Nhà hàng và Dịch vụ ăn uống', 'Ngành đào tạo\nCâu hỏi của bạn\nGửi thông tin', '[]', 'Chuyên viên tư vấn, tổ chức và điều hành các dịch vụ ẩm thực, chăm sóc khách hàng, sales và marketing cho các nhà hàng, các khách sạn trung tâm tổ chức yến tiệc - hội nghị', '331 Đỗ Mười, Phường An Phú Đông, TP. Hồ Chí Minh\nThứ 2 đến Chủ nhật: 07h30-12h00 và 13h00-16h30\nTheo dõi chúng tôi:\n© Bản quyền thuộc về Đại học Nguyễn Tất Thành\nlogo-fix.png', '1900 2039 (bấm phím 6 hoặc 305)\ntuyensinh@ntt.edu.vn', '', '[\"png\", \"jpg\"]', '[]', 'active', 0, '2025-11-10 03:22:21', '2025-11-10 03:22:21'),
(54, 96, '7210205', 'Thanh nhạc', 'Khoa Âm nhạc - Điện ảnh', '', 'https://tuyensinh.ntt.edu.vn', 'Cử nhân', '3 năm', 'Q4', '50.2 triệu/năm', 'Với trách nhiệm đào tạo và định hướng âm nhạc cho giới trẻ, đội ngũ giảng viên của Trường là những nghệ sĩ giàu kinh nghiệm giảng dạy cũng như biểu diễn, hiện đang là giảng viên tại Nhạc viện hay các ca sĩ, nghệ sĩ được công chúng biết đến như NSƯT. Ánh Tuyết – Trưởng khoa, NSND. Trần Hiếu, , NSƯT. Quốc Trụ – Nguyên Trưởng khoa Thanh nhạc, Nhạc viện TP.HCM, NSƯT. Duy Tân – Nguyên Trưởng khoa Thanh nhạc, Nhạc viện TP. HCM, NSƯT. Quang Lý, …', 'Ngành đào tạo\nCâu hỏi của bạn\nGửi thông tin', '[]', '', '331 Đỗ Mười, Phường An Phú Đông, TP. Hồ Chí Minh\nThứ 2 đến Chủ nhật: 07h30-12h00 và 13h00-16h30\nTheo dõi chúng tôi:\n© Bản quyền thuộc về Đại học Nguyễn Tất Thành\nlogo-fix.png', '1900 2039 (bấm phím 6 hoặc 305)\ntuyensinh@ntt.edu.vn', '', '[\"png\", \"jpg\"]', '[]', 'active', 1, '2025-11-10 03:22:21', '2025-11-19 16:43:41'),
(55, 98, '7210234', 'Diễn viên kịch - điện ảnh truyền hình', 'Khoa Âm nhạc - Điện ảnh', '1100170360', 'https://tuyensinh.ntt.edu.vn', 'Cử nhân', '4 năm', 'Q4', '42.7 triệu/năm', '', 'Ngành đào tạo\nCâu hỏi của bạn\nGửi thông tin', '[]', 'Nghệ sĩ biểu diễn độc lập hoặc trong các nhà hát, hãng phim, các đoàn nghệ thuật, nhà văn hóa, đài phát thanh - truyền hình\nDiễn viên trong các đoàn làm phim điện ảnh - truyền hình\nDiễn viên đóng các MV quảng cáo\nLàm MC các sự kiện', '331 Đỗ Mười, Phường An Phú Đông, TP. Hồ Chí Minh\nThứ 2 đến Chủ nhật: 07h30-12h00 và 13h00-16h30\nTheo dõi chúng tôi:\n© Bản quyền thuộc về Đại học Nguyễn Tất Thành\nlogo-fix.png', '1900 2039 (bấm phím 6 hoặc 305)\ntuyensinh@ntt.edu.vn', '', '[\"png\", \"jpg\"]', '[]', 'active', 0, '2025-11-10 03:22:21', '2025-11-10 03:22:21'),
(56, 99, '7210403', 'Thiết kế đồ họa', 'Khoa Kiến trúc - Nội thất - Mỹ thuật ứng dụng', '4546440315', 'https://tuyensinh.ntt.edu.vn', 'Cử nhân', '4 năm', 'Q4', '39.5 triệu/năm', 'Thuộc lĩnh vực nghệ thuật ứng dụng, ngành Thiết kế đồ họa kết hợp khả năng ứng dụng công nghệ số với nguyên lý thị giác, ý tưởng sáng tạo gắn liền với cảm thụ thẩm mỹ, tạo ra những sản phẩm quảng cáo thương mại như: ấn phẩm quảng bá, thiết kế web, dựng phim, hình ảnh trò chơi, hiệu ứng truyền hình, hệ thống nhận diện thương hiệu…', 'Ngành đào tạo\nCâu hỏi của bạn\nGửi thông tin', '[]', 'Chuyên gia thiết kế tại các công ty truyền thông, quảng cáo, nhà xuất bản, tạp chí, làm game… cho các tổ chức doanh nghiệp chuyên về thiết kế đồ họa\nQuản lý thiết kế truyền thông cho các công ty trong và ngoài nước', '331 Đỗ Mười, Phường An Phú Đông, TP. Hồ Chí Minh\nThứ 2 đến Chủ nhật: 07h30-12h00 và 13h00-16h30\nTheo dõi chúng tôi:\n© Bản quyền thuộc về Đại học Nguyễn Tất Thành\nlogo-fix.png', '1900 2039 (bấm phím 6 hoặc 305)\ntuyensinh@ntt.edu.vn', '', '[\"png\", \"jpg\"]', '[]', 'active', 0, '2025-11-10 03:22:21', '2025-11-10 03:22:21'),
(57, 100, '7210404', 'Thiết kế thời trang', 'Khoa Ngoại ngữ', '', 'https://tuyensinh.ntt.edu.vn', 'Cử nhân', '4 năm', 'Q4', '40.1 triệu/năm', '', 'Ngành đào tạo\nCâu hỏi của bạn\nGửi thông tin', '[]', '', '331 Đỗ Mười, Phường An Phú Đông, TP. Hồ Chí Minh\nThứ 2 đến Chủ nhật: 07h30-12h00 và 13h00-16h30\nTheo dõi chúng tôi:\n© Bản quyền thuộc về Đại học Nguyễn Tất Thành\nlogo-fix.png', '1900 2039 (bấm phím 6 hoặc 305)\ntuyensinh@ntt.edu.vn', '', '[\"png\", \"jpg\"]', '[]', 'active', 0, '2025-11-10 03:22:21', '2025-11-10 03:22:21'),
(58, 102, '7720101', 'Y khoa', 'Khoa Y', '0906469010', 'https://ky.ntt.edu.vn', 'Bác sĩ đa khoa', '6 năm', 'Q4', '154.1 triệu/năm', 'Tạo ra liên minh chiến lược với các bệnh viện, viện nghiên cứu\nNgoài ra, Nhà trường đã ký kết hợp tác với các bệnh viện đa khoa và chuyên khoa đầu ngành cam kết tham gia đào tạo ngành y đa khoa như: Bệnh viện Chợ Rẫy, Bệnh viện Từ Dũ, Bệnh viện Nhi đồng, Bệnh viện 175, Bệnh viện quận Thủ Đức, Bệnh viện Chỉnh hình và Phục hồi chức năng TP. HCM… và các viện nghiên cứu như: Viện Pasteur TP.HCM, Viện Y tế công cộng TP.HCM, Viện Sốt rét – Ký sinh trùng và Côn trùng TP.HCM…', 'Ngành đào tạo\nCâu hỏi của bạn\nGửi thông tin', '[]', '', '331 Đỗ Mười, Phường An Phú Đông, TP. Hồ Chí Minh\nThứ 2 đến Chủ nhật: 07h30-12h00 và 13h00-16h30\nTheo dõi chúng tôi:\n© Bản quyền thuộc về Đại học Nguyễn Tất Thành\nlogo-fix.png', '1900 2039 (bấm phím 6 hoặc 305)\ntuyensinh@ntt.edu.vn', '', '[\"jpg\"]', '[]', 'active', 0, '2025-11-10 03:22:21', '2025-11-10 03:22:21'),
(59, 103, '7720110', 'Y học dự phòng', 'Khoa Y', '0906469010', 'https://tuyensinh.ntt.edu.vn', 'Bác sĩ Y học dự phòng', '6 năm', 'Q4', '53.4 triệu/năm', '', 'Ngành đào tạo\nCâu hỏi của bạn\nGửi thông tin', '[]', '', '331 Đỗ Mười, Phường An Phú Đông, TP. Hồ Chí Minh\nThứ 2 đến Chủ nhật: 07h30-12h00 và 13h00-16h30\nTheo dõi chúng tôi:\n© Bản quyền thuộc về Đại học Nguyễn Tất Thành\nlogo-fix.png', '1900 2039 (bấm phím 6 hoặc 305)\ntuyensinh@ntt.edu.vn', '', '[\"png\", \"jpg\"]', '[]', 'active', 3, '2025-11-10 03:22:21', '2025-11-18 19:52:58'),
(60, 110, '7720115', 'Y học cổ truyền', 'Khoa Dược', '', 'https://tuyensinh.ntt.edu.vn', 'Dược sĩ', '5 năm', 'Q4', '52.9 triệu/năm', 'Khoa Dược là một trong những khoa trọng điểm của khối ngành Sức khỏe thuộc Trường Đại học Nguyễn Tất Thành, Khoa Dược ra đời từ Quyết định số 232/2008/QĐ-PHC do Hiệu trưởng Trường Cao đẳng Nguyễn Tất Thành ký ngày 08/08/2008 với chức năng đào tạo Dược sĩ trung cấp. Ngày 18/08/2011, Bộ Giáo dục và Đào tạo ra Quyết định số 3381/QĐ-BGDĐT ký ngày 18/08/2011, Khoa được phép đào tạo Dược sĩ cao đẳng.\nNăm 2012, Bộ Lao động – Thương binh và Xã hội cho phép đào tạo hệ Cao đẳng nghề nhằm bổ sung nguồn nhân lực cho các xí nghiệp và nhà máy sản xuất thuốc.\nTheo Quyết định số 1887/QĐ-BGDĐT ký ngày 29/05/2013 cho phép đào tạo Dược sĩ đại học.Theo Quyết định số 1887/QĐ-BGDĐT ký ngày 29/05/2013 cho phép đào tạo Dược sĩ đại học. Việc đào tạo Dược sĩ Đại học lại một lần nữa đưa Khoa Dược bước sang một trang mới.', 'Ngành đào tạo\nCâu hỏi của bạn\nGửi thông tin', '[]', 'Quản lý và cung ứng thuốc\nSản xuất và phát triển thuốc\nDược lâm sàng', '331 Đỗ Mười, Phường An Phú Đông, TP. Hồ Chí Minh\nThứ 2 đến Chủ nhật: 07h30-12h00 và 13h00-16h30\nTheo dõi chúng tôi:\n© Bản quyền thuộc về Đại học Nguyễn Tất Thành\nlogo-fix.png', '1900 2039 (bấm phím 6 hoặc 305)\ntuyensinh@ntt.edu.vn', '', '[\"png\", \"jpg\"]', '[]', 'active', 1, '2025-11-10 03:22:21', '2025-11-09 20:49:12'),
(61, 111, '7640101', 'Thú y (Bệnh học Động vật / Dược Thú y / Thú y thủy sản / Thú cưng)', 'Khoa Khoa học Ứng dụng và Công nghệ', '', 'https://tuyensinh.ntt.edu.vn', 'Bác sĩ Thú y', '4 năm', 'Q4', '46 triệu/năm', 'Bác sĩ Thú cưng: Trường ĐH Nguyễn Tất Thành là trường đầu tiên tại khu vực phía Nam có chuyên ngành Bác sĩ Thú cưng. Sinh viên được đào tạo chuyên sâu về công tác chẩn đoán (nhất là chẩn đoán hình ảnh), điều trị bệnh cho thú cưng, nghiên cứu chuyên sâu tập tính thú cưng, chăm sóc thẩm mỹ, đáp ứng cho nhu cầu chăm sóc thú cưng đang rất cao, đặc biệt là tại các thành phố lớn.', 'Ngành đào tạo\nCâu hỏi của bạn\nGửi thông tin', '[]', 'Bác sĩ thú y sau khi ra trường có thể đảm nhận các vị trí công việc sau:\nKhám và điều trị bệnh cho động vật\nQuản lý và chăm sóc sức khỏe vật nuôi tại trang trại\nNghiên cứu và sản xuất thuốc, thức ăn chăn nuôi\nQuản lý nhà nước và kiểm dịch\nChuyên gia chăm sóc động vật thủy sản và hoang dã', '331 Đỗ Mười, Phường An Phú Đông, TP. Hồ Chí Minh\nThứ 2 đến Chủ nhật: 07h30-12h00 và 13h00-16h30\nTheo dõi chúng tôi:\n© Bản quyền thuộc về Đại học Nguyễn Tất Thành\nlogo-fix.png', '1900 2039 (bấm phím 6 hoặc 305)\ntuyensinh@ntt.edu.vn', '', '[\"png\", \"jpg\"]', '[]', 'active', 0, '2025-11-10 03:22:21', '2025-11-10 03:22:21');

-- --------------------------------------------------------

--
-- Table structure for table `rentals`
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
-- Dumping data for table `rentals`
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
-- Table structure for table `resources`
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
-- Dumping data for table `resources`
--

INSERT INTO `resources` (`id`, `title`, `description`, `type`, `category`, `url`, `thumbnail_url`, `file_size`, `downloads`, `major_id`, `status`, `created_at`, `updated_at`) VALUES
(1, 'Giáo trình Lập trình C++ cơ bản', 'Tài liệu học tập môn Lập trình hướng đối tượng với C++, bao gồm lý thuyết và bài tập thực hành.', 'document', 'programming', '/documents/cpp-basic.pdf', '/images/resources/cpp-book.jpg', '5.2 MB', 1252, NULL, 'active', '2025-11-09 11:10:50', '2025-11-09 11:58:18'),
(2, 'Slide bài giảng Cấu trúc dữ liệu và Giải thuật', 'Bộ slide đầy đủ cho môn Cấu trúc dữ liệu và Giải thuật, bao gồm các thuật toán sắp xếp, tìm kiếm, đồ thị.', 'document', 'algorithms', '/documents/data-structures.pdf', '/images/resources/ds-slide.jpg', '8.7 MB', 980, NULL, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(3, 'Tài liệu Quản trị Học - Philip Kotler', 'Giáo trình Marketing Management của Philip Kotler, phiên bản tiếng Việt, dành cho sinh viên ngành Quản trị.', 'document', 'marketing', '/documents/marketing-kotler.pdf', '/images/resources/kotler.jpg', '12.4 MB', 1540, NULL, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(4, 'Bài giảng Kế toán Tài chính', 'Tài liệu chi tiết về Kế toán Tài chính, bao gồm nguyên tắc kế toán, báo cáo tài chính và phân tích.', 'document', 'accounting', '/documents/accounting-financial.pdf', '/images/resources/accounting.jpg', '6.8 MB', 870, NULL, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(5, 'Đề cương ôn tập Luật Dân sự', 'Đề cương tổng hợp kiến thức Luật Dân sự, bao gồm các tình huống thực tế và đáp án chi tiết.', 'document', 'law', '/documents/civil-law-review.pdf', '/images/resources/law.jpg', '4.2 MB', 650, NULL, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(6, 'Video hướng dẫn lập trình Java Swing', 'Series video hướng dẫn xây dựng giao diện desktop với Java Swing, từ cơ bản đến nâng cao.', 'video', 'programming', 'https://www.youtube.com/playlist?list=PLxxxxxx', '/images/resources/java-swing.jpg', NULL, 2340, NULL, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(7, 'Khóa học thiết kế đồ họa với Adobe Photoshop', 'Video series hướng dẫn sử dụng Photoshop cho người mới bắt đầu, các kỹ thuật chỉnh sửa ảnh chuyên nghiệp.', 'video', 'design', 'https://www.youtube.com/playlist?list=PLyyyyyy', '/images/resources/photoshop.jpg', NULL, 1890, NULL, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(8, 'Video phân tích báo cáo tài chính doanh nghiệp', 'Hướng dẫn phân tích các chỉ số tài chính, đọc báo cáo tài chính và đánh giá hiệu quả hoạt động doanh nghiệp.', 'video', 'finance', 'https://www.youtube.com/watch?v=zzzzzzz', '/images/resources/financial-analysis.jpg', NULL, 1120, NULL, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(9, 'W3Schools - Học HTML, CSS, JavaScript', 'Nền tảng học lập trình web miễn phí, bao gồm hướng dẫn chi tiết và bài tập thực hành.', 'link', 'web-development', 'https://www.w3schools.com', '/images/resources/w3schools.jpg', NULL, 3200, NULL, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(10, 'GitHub Student Developer Pack', 'Gói công cụ phát triển miễn phí cho sinh viên, bao gồm GitHub Pro, Heroku, DigitalOcean và nhiều hơn nữa.', 'link', 'tools', 'https://education.github.com/pack', '/images/resources/github-student.jpg', NULL, 2890, NULL, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(11, 'Coursera - Khóa học trực tuyến miễn phí', 'Nền tảng học trực tuyến với hàng nghìn khóa học từ các trường đại học hàng đầu thế giới.', 'link', 'online-courses', 'https://www.coursera.org', '/images/resources/coursera.jpg', NULL, 2150, NULL, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(12, 'Thư viện số EBSCO', 'Truy cập miễn phí cơ sở dữ liệu học thuật EBSCO với hàng triệu bài báo khoa học và sách điện tử.', 'link', 'research', 'https://search.ebscohost.com', '/images/resources/ebsco.jpg', NULL, 1650, NULL, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(13, 'Visual Studio Code - IDE miễn phí', 'Môi trường phát triển mã nguồn mở mạnh mẽ, hỗ trợ nhiều ngôn ngữ lập trình và extensions.', 'tool', 'development', 'https://code.visualstudio.com/download', '/images/resources/vscode.jpg', '95 MB', 4200, NULL, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(14, 'Microsoft Office 365 cho sinh viên', 'Bộ công cụ văn phòng miễn phí cho sinh viên, bao gồm Word, Excel, PowerPoint, Teams.', 'tool', 'productivity', 'https://www.microsoft.com/en-us/education/products/office', '/images/resources/office365.jpg', '2.5 GB', 5800, NULL, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(15, 'Grammarly - Kiểm tra ngữ pháp tiếng Anh', 'Công cụ kiểm tra và sửa lỗi ngữ pháp, chính tả tiếng Anh tự động, hỗ trợ viết báo cáo chuyên nghiệp.', 'tool', 'writing', 'https://www.grammarly.com', '/images/resources/grammarly.jpg', NULL, 3100, NULL, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(16, 'Notion - Quản lý ghi chú và dự án', 'Ứng dụng quản lý ghi chú, lịch học, dự án nhóm và tổ chức công việc hiệu quả cho sinh viên.', 'tool', 'productivity', 'https://www.notion.so/students', '/images/resources/notion.jpg', NULL, 2780, NULL, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(17, 'Canva - Thiết kế đồ họa online', 'Công cụ thiết kế đồ họa trực tuyến với hàng nghìn template, miễn phí cho sinh viên.', 'tool', 'design', 'https://www.canva.com/education', '/images/resources/canva.jpg', NULL, 3450, NULL, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(18, 'Trello - Quản lý công việc theo Kanban', 'Ứng dụng quản lý task, dự án nhóm theo phương pháp Kanban, dễ sử dụng và trực quan.', 'tool', 'productivity', 'https://trello.com', '/images/resources/trello.jpg', NULL, 2540, NULL, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(19, 'Figma - Thiết kế giao diện UI/UX', 'Công cụ thiết kế giao diện chuyên nghiệp, làm việc nhóm real-time, miễn phí cho sinh viên.', 'tool', 'design', 'https://www.figma.com/education', '/images/resources/figma.jpg', NULL, 1980, NULL, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(20, 'Postman - Test API', 'Công cụ test và phát triển API, hỗ trợ các phương thức HTTP, authentication và automation.', 'tool', 'development', 'https://www.postman.com/downloads', '/images/resources/postman.jpg', '150 MB', 1670, NULL, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(21, 'Excel Templates - Mẫu báo cáo tài chính', 'Bộ template Excel cho báo cáo tài chính, kế toán, phân tích kinh doanh và quản lý ngân sách.', 'document', 'templates', '/documents/excel-templates.zip', '/images/resources/excel-templates.jpg', '8.5 MB', 2340, NULL, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(22, 'Đề thi mẫu các môn chuyên ngành', 'Bộ sưu tập đề thi mẫu và đáp án chi tiết các môn chuyên ngành, giúp sinh viên ôn tập hiệu quả.', 'document', 'exam-prep', '/documents/sample-exams.pdf', '/images/resources/exam-prep.jpg', '15.2 MB', 3890, NULL, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(23, 'Hướng dẫn viết Luận văn Tốt nghiệp', 'Tài liệu hướng dẫn chi tiết cách viết luận văn tốt nghiệp, bao gồm format, trích dẫn và cấu trúc.', 'document', 'thesis', '/documents/thesis-guide.pdf', '/images/resources/thesis.jpg', '3.8 MB', 2670, NULL, 'active', '2025-11-09 11:10:50', '2025-11-09 11:10:50'),
(24, 'Giáo trình Lập trình C++ cơ bản', 'Tài liệu học tập môn Lập trình hướng đối tượng với C++, bao gồm lý thuyết và bài tập thực hành.', 'document', 'programming', '/documents/cpp-basic.pdf', '/images/resources/cpp-book.jpg', '5.2 MB', 1250, NULL, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(25, 'Slide bài giảng Cấu trúc dữ liệu và Giải thuật', 'Bộ slide đầy đủ cho môn Cấu trúc dữ liệu và Giải thuật, bao gồm các thuật toán sắp xếp, tìm kiếm, đồ thị.', 'document', 'algorithms', '/documents/data-structures.pdf', '/images/resources/ds-slide.jpg', '8.7 MB', 980, NULL, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(26, 'Tài liệu Quản trị Học - Philip Kotler', 'Giáo trình Marketing Management của Philip Kotler, phiên bản tiếng Việt, dành cho sinh viên ngành Quản trị.', 'document', 'marketing', '/documents/marketing-kotler.pdf', '/images/resources/kotler.jpg', '12.4 MB', 1540, NULL, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(27, 'Bài giảng Kế toán Tài chính', 'Tài liệu chi tiết về Kế toán Tài chính, bao gồm nguyên tắc kế toán, báo cáo tài chính và phân tích.', 'document', 'accounting', '/documents/accounting-financial.pdf', '/images/resources/accounting.jpg', '6.8 MB', 870, NULL, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(28, 'Đề cương ôn tập Luật Dân sự', 'Đề cương tổng hợp kiến thức Luật Dân sự, bao gồm các tình huống thực tế và đáp án chi tiết.', 'document', 'law', '/documents/civil-law-review.pdf', '/images/resources/law.jpg', '4.2 MB', 650, NULL, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(29, 'Video hướng dẫn lập trình Java Swing', 'Series video hướng dẫn xây dựng giao diện desktop với Java Swing, từ cơ bản đến nâng cao.', 'video', 'programming', 'https://www.youtube.com/playlist?list=PLxxxxxx', '/images/resources/java-swing.jpg', NULL, 2340, NULL, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(30, 'Khóa học thiết kế đồ họa với Adobe Photoshop', 'Video series hướng dẫn sử dụng Photoshop cho người mới bắt đầu, các kỹ thuật chỉnh sửa ảnh chuyên nghiệp.', 'video', 'design', 'https://www.youtube.com/playlist?list=PLyyyyyy', '/images/resources/photoshop.jpg', NULL, 1890, NULL, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(31, 'Video phân tích báo cáo tài chính doanh nghiệp', 'Hướng dẫn phân tích các chỉ số tài chính, đọc báo cáo tài chính và đánh giá hiệu quả hoạt động doanh nghiệp.', 'video', 'finance', 'https://www.youtube.com/watch?v=zzzzzzz', '/images/resources/financial-analysis.jpg', NULL, 1120, NULL, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(32, 'W3Schools - Học HTML, CSS, JavaScript', 'Nền tảng học lập trình web miễn phí, bao gồm hướng dẫn chi tiết và bài tập thực hành.', 'link', 'web-development', 'https://www.w3schools.com', '/images/resources/w3schools.jpg', NULL, 3200, NULL, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(33, 'GitHub Student Developer Pack', 'Gói công cụ phát triển miễn phí cho sinh viên, bao gồm GitHub Pro, Heroku, DigitalOcean và nhiều hơn nữa.', 'link', 'tools', 'https://education.github.com/pack', '/images/resources/github-student.jpg', NULL, 2890, NULL, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(34, 'Coursera - Khóa học trực tuyến miễn phí', 'Nền tảng học trực tuyến với hàng nghìn khóa học từ các trường đại học hàng đầu thế giới.', 'link', 'online-courses', 'https://www.coursera.org', '/images/resources/coursera.jpg', NULL, 2150, NULL, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(35, 'Thư viện số EBSCO', 'Truy cập miễn phí cơ sở dữ liệu học thuật EBSCO với hàng triệu bài báo khoa học và sách điện tử.', 'link', 'research', 'https://search.ebscohost.com', '/images/resources/ebsco.jpg', NULL, 1650, NULL, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(36, 'Visual Studio Code - IDE miễn phí', 'Môi trường phát triển mã nguồn mở mạnh mẽ, hỗ trợ nhiều ngôn ngữ lập trình và extensions.', 'tool', 'development', 'https://code.visualstudio.com/download', '/images/resources/vscode.jpg', '95 MB', 4200, NULL, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(37, 'Microsoft Office 365 cho sinh viên', 'Bộ công cụ văn phòng miễn phí cho sinh viên, bao gồm Word, Excel, PowerPoint, Teams.', 'tool', 'productivity', 'https://www.microsoft.com/en-us/education/products/office', '/images/resources/office365.jpg', '2.5 GB', 5800, NULL, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(38, 'Grammarly - Kiểm tra ngữ pháp tiếng Anh', 'Công cụ kiểm tra và sửa lỗi ngữ pháp, chính tả tiếng Anh tự động, hỗ trợ viết báo cáo chuyên nghiệp.', 'tool', 'writing', 'https://www.grammarly.com', '/images/resources/grammarly.jpg', NULL, 3100, NULL, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(39, 'Notion - Quản lý ghi chú và dự án', 'Ứng dụng quản lý ghi chú, lịch học, dự án nhóm và tổ chức công việc hiệu quả cho sinh viên.', 'tool', 'productivity', 'https://www.notion.so/students', '/images/resources/notion.jpg', NULL, 2780, NULL, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(40, 'Canva - Thiết kế đồ họa online', 'Công cụ thiết kế đồ họa trực tuyến với hàng nghìn template, miễn phí cho sinh viên.', 'tool', 'design', 'https://www.canva.com/education', '/images/resources/canva.jpg', NULL, 3450, NULL, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(41, 'Trello - Quản lý công việc theo Kanban', 'Ứng dụng quản lý task, dự án nhóm theo phương pháp Kanban, dễ sử dụng và trực quan.', 'tool', 'productivity', 'https://trello.com', '/images/resources/trello.jpg', NULL, 2540, NULL, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(42, 'Figma - Thiết kế giao diện UI/UX', 'Công cụ thiết kế giao diện chuyên nghiệp, làm việc nhóm real-time, miễn phí cho sinh viên.', 'tool', 'design', 'https://www.figma.com/education', '/images/resources/figma.jpg', NULL, 1980, NULL, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(43, 'Postman - Test API', 'Công cụ test và phát triển API, hỗ trợ các phương thức HTTP, authentication và automation.', 'tool', 'development', 'https://www.postman.com/downloads', '/images/resources/postman.jpg', '150 MB', 1670, NULL, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(44, 'Excel Templates - Mẫu báo cáo tài chính', 'Bộ template Excel cho báo cáo tài chính, kế toán, phân tích kinh doanh và quản lý ngân sách.', 'document', 'templates', '/documents/excel-templates.zip', '/images/resources/excel-templates.jpg', '8.5 MB', 2340, NULL, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(45, 'Đề thi mẫu các môn chuyên ngành', 'Bộ sưu tập đề thi mẫu và đáp án chi tiết các môn chuyên ngành, giúp sinh viên ôn tập hiệu quả.', 'document', 'exam-prep', '/documents/sample-exams.pdf', '/images/resources/exam-prep.jpg', '15.2 MB', 3890, NULL, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17'),
(46, 'Hướng dẫn viết Luận văn Tốt nghiệp', 'Tài liệu hướng dẫn chi tiết cách viết luận văn tốt nghiệp, bao gồm format, trích dẫn và cấu trúc.', 'document', 'thesis', '/documents/thesis-guide.pdf', '/images/resources/thesis.jpg', '3.8 MB', 2670, NULL, 'active', '2025-11-09 11:15:17', '2025-11-09 11:15:17');

-- --------------------------------------------------------

--
-- Table structure for table `schedules`
--

CREATE TABLE `schedules` (
  `id` int(11) NOT NULL,
  `course_id` int(11) NOT NULL COMMENT 'Reference to course',
  `instructor_id` int(11) DEFAULT NULL COMMENT 'Reference to instructor teaching this schedule',
  `room` varchar(50) NOT NULL COMMENT 'Room number or location (e.g., "A301", "Lab B2")',
  `day_of_week` enum('monday','tuesday','wednesday','thursday','friday','saturday','sunday') NOT NULL COMMENT 'Day of the week',
  `start_time` time NOT NULL COMMENT 'Class start time (HH:MM:SS format)',
  `end_time` time NOT NULL COMMENT 'Class end time (HH:MM:SS format)',
  `semester` varchar(20) DEFAULT NULL COMMENT 'Semester identifier (e.g., "2024-1", "Fall 2024")',
  `academic_year` int(11) DEFAULT NULL COMMENT 'Academic year (e.g., 2024)',
  `max_students` int(11) DEFAULT 40 COMMENT 'Maximum number of students allowed',
  `enrolled_count` int(11) NOT NULL DEFAULT 0 COMMENT 'Current number of enrolled students',
  `status` enum('scheduled','ongoing','completed','cancelled') NOT NULL DEFAULT 'scheduled' COMMENT 'Schedule status',
  `notes` text DEFAULT NULL COMMENT 'Additional notes or instructions',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `schedules`
--

INSERT INTO `schedules` (`id`, `course_id`, `instructor_id`, `room`, `day_of_week`, `start_time`, `end_time`, `semester`, `academic_year`, `max_students`, `enrolled_count`, `status`, `notes`, `created_at`, `updated_at`) VALUES
(2, 1, NULL, 'A101', 'monday', '08:00:00', '10:00:00', '1', NULL, 40, 0, '', NULL, '2025-11-18 06:45:16', '2025-11-18 06:45:16'),
(3, 2, NULL, 'A102', 'monday', '10:15:00', '12:15:00', '1', NULL, 40, 0, '', NULL, '2025-11-18 06:45:16', '2025-11-18 06:45:16'),
(4, 3, NULL, 'B201', 'monday', '14:00:00', '16:00:00', '1', NULL, 40, 0, '', NULL, '2025-11-18 06:45:16', '2025-11-18 06:45:16'),
(5, 1, NULL, 'A101', 'tuesday', '08:00:00', '10:00:00', '1', NULL, 40, 0, '', NULL, '2025-11-18 06:45:16', '2025-11-18 06:45:16'),
(6, 4, NULL, 'A203', 'tuesday', '13:00:00', '15:00:00', '1', NULL, 40, 0, '', NULL, '2025-11-18 06:45:16', '2025-11-18 06:45:16'),
(7, 2, NULL, 'B101', 'wednesday', '08:00:00', '10:00:00', '1', NULL, 40, 0, '', NULL, '2025-11-18 06:45:16', '2025-11-18 06:45:16'),
(8, 5, NULL, 'C301', 'wednesday', '14:00:00', '16:00:00', '2', NULL, 40, 0, '', NULL, '2025-11-18 06:45:16', '2025-11-18 06:45:16'),
(9, 3, NULL, 'A305', 'thursday', '08:00:00', '10:00:00', '1', NULL, 40, 0, '', NULL, '2025-11-18 06:45:16', '2025-11-18 06:45:16'),
(10, 4, NULL, 'B205', 'thursday', '14:00:00', '16:00:00', '2', NULL, 40, 0, '', NULL, '2025-11-18 06:45:16', '2025-11-18 06:45:16'),
(11, 5, NULL, 'C101', 'friday', '08:00:00', '10:00:00', '2', NULL, 40, 0, '', NULL, '2025-11-18 06:45:16', '2025-11-18 06:45:16'),
(17, 36, NULL, 'a101', 'tuesday', '07:30:00', '11:30:00', '3', NULL, 40, 0, 'scheduled', NULL, '2025-11-18 11:58:54', '2025-11-18 11:58:54');

-- --------------------------------------------------------

--
-- Table structure for table `scholarships`
--

CREATE TABLE `scholarships` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL COMMENT 'Tên học bổng',
  `description` text DEFAULT NULL COMMENT 'Mô tả học bổng',
  `amount` decimal(15,2) NOT NULL COMMENT 'Số tiền học bổng (VNĐ)',
  `type` enum('merit','need_based','full','partial','research','sports','talent') NOT NULL DEFAULT 'merit',
  `provider` varchar(255) DEFAULT NULL COMMENT 'Nhà tài trợ',
  `eligibility` text DEFAULT NULL COMMENT 'Điều kiện nhận học bổng (JSON string hoặc text)',
  `min_gpa` decimal(3,2) DEFAULT NULL COMMENT 'GPA tối thiểu (ví dụ: 3.00)',
  `max_recipients` int(11) DEFAULT NULL COMMENT 'Số lượng tối đa',
  `current_recipients` int(11) NOT NULL DEFAULT 0 COMMENT 'Số người đã nhận',
  `semester` varchar(20) DEFAULT NULL COMMENT 'Học kỳ áp dụng (HK1, HK2...)',
  `academic_year` int(11) NOT NULL COMMENT 'Năm học (2024)',
  `start_date` datetime NOT NULL COMMENT 'Ngày mở đơn',
  `end_date` datetime NOT NULL COMMENT 'Deadline nộp đơn',
  `announcement_date` datetime DEFAULT NULL COMMENT 'Ngày công bố kết quả',
  `status` enum('upcoming','open','closed','announced') DEFAULT 'upcoming' COMMENT 'Trạng thái học bổng',
  `required_documents` text DEFAULT NULL COMMENT 'Hồ sơ yêu cầu (JSON array)',
  `contact_email` varchar(255) DEFAULT NULL,
  `contact_phone` varchar(20) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `scholarships`
--

INSERT INTO `scholarships` (`id`, `name`, `description`, `amount`, `type`, `provider`, `eligibility`, `min_gpa`, `max_recipients`, `current_recipients`, `semester`, `academic_year`, `start_date`, `end_date`, `announcement_date`, `status`, `required_documents`, `contact_email`, `contact_phone`, `created_at`, `updated_at`) VALUES
(7, 'Học bổng khuyến khích học tập HK1/2024', 'Dành cho sinh viên có kết quả học tập xuất sắc trong học kỳ. GPA từ 3.5 trở lên.', 5000000.00, 'merit', 'Trường ĐH Nguyễn Tất Thành', '{\"min_gpa\":3.5,\"no_failed_courses\":true,\"good_conduct\":true}', 3.50, 50, 32, 'HK1', 2024, '2025-11-07 04:57:42', '2025-12-07 04:57:42', '2025-12-17 04:57:42', 'open', '[\"Bảng điểm học kỳ gần nhất\",\"Đơn xin học bổng\",\"Thư giới thiệu từ giảng viên\"]', 'scholarship@ntt.edu.vn', '0283 1234567', '2025-11-17 04:57:42', '2025-11-17 04:57:42'),
(8, 'Học bổng tài năng công nghệ 2024', 'Học bổng dành cho sinh viên có thành tích xuất sắc trong lĩnh vực công nghệ, lập trình, AI.', 10000000.00, 'talent', 'Tập đoàn FPT', '{\"major\":[\"CNTT\",\"KTPM\",\"KHMT\"],\"projects\":\"Có dự án công nghệ nổi bật\",\"competitions\":\"Tham gia cuộc thi lập trình\"}', 3.00, 10, 7, 'HK1', 2024, '2025-10-23 04:57:42', '2025-11-22 04:57:42', '2025-12-02 04:57:42', 'open', '[\"Portfolio dự án\",\"Bằng chứng tham gia cuộc thi\",\"Thư động cơ (tiếng Anh)\",\"CV cá nhân\"]', 'fptscholarship@fpt.com.vn', '1900 636688', '2025-11-17 04:57:42', '2025-11-17 04:57:42'),
(9, 'Học bổng Thể thao 2024', 'Dành cho vận động viên thể thao có thành tích xuất sắc ở các giải thi đấu.', 7000000.00, 'sports', 'Phòng Công tác sinh viên', '{\"achievements\":\"Huy chương cấp thành phố trở lên\",\"training_commitment\":true}', 2.50, 5, 5, 'HK1', 2024, '2025-11-02 04:57:42', '2025-11-27 04:57:42', '2025-12-07 04:57:42', 'open', '[\"Giấy chứng nhận thành tích\",\"Đơn xin học bổng\",\"Cam kết tham gia đại diện trường\"]', 'sports@ntt.edu.vn', NULL, '2025-11-17 04:57:42', '2025-11-17 04:57:42'),
(10, 'Học bổng chính sách xã hội 2024', 'Hỗ trợ sinh viên có hoàn cảnh khó khăn, con em gia đình chính sách, vùng sâu vùng xa.', 3000000.00, 'need_based', 'Nhà nước & Nhà trường', '{\"family_income\":\"<= 15 triệu/tháng\",\"household_certificate\":true,\"local_authority_confirmation\":true}', 2.00, 100, 45, 'HK1', 2024, '2025-11-12 04:57:42', '2025-12-12 04:57:42', '2025-12-22 04:57:42', 'open', '[\"Giấy xác nhận thu nhập gia đình\",\"Sổ hộ khẩu\",\"Giấy xác nhận của UBND xã/phường\",\"Đơn xin học bổng\"]', 'csvc@ntt.edu.vn', '0283 7654321', '2025-11-17 04:57:42', '2025-11-17 04:57:42'),
(11, 'Học bổng toàn phần năm 2025', 'Học bổng toàn phần dành cho sinh viên xuất sắc nhất. Miễn 100% học phí + hỗ trợ sinh hoạt.', 50000000.00, 'full', 'Hội đồng trường', '{\"min_gpa\":3.8,\"top_student\":true,\"leadership\":\"Tham gia BCH Đoàn/Hội\",\"community_service\":true}', 3.80, 3, 0, 'HK2', 2024, '2025-12-17 04:57:42', '2026-01-16 04:57:42', '2026-02-05 04:57:42', 'upcoming', '[\"Hồ sơ thành tích toàn diện\",\"Bảng điểm tích lũy\",\"3 thư giới thiệu\",\"Kế hoạch phát triển bản thân\",\"Video phỏng vấn (3 phút)\"]', 'fullscholarship@ntt.edu.vn', NULL, '2025-11-17 04:57:42', '2025-11-17 04:57:42'),
(12, 'Học bổng nghiên cứu khoa học 2024', 'Hỗ trợ sinh viên có đề tài nghiên cứu khoa học chất lượng.', 8000000.00, 'research', 'Phòng NCKH', '{\"research_proposal\":true,\"advisor_approval\":true,\"publication_potential\":true}', 3.20, 15, 8, 'HK1', 2024, '2025-11-10 04:57:42', '2025-12-01 04:57:42', '2025-12-12 04:57:42', 'open', '[\"Đề cương nghiên cứu\",\"Thư cam kết của GVHD\",\"Bảng điểm\",\"CV nghiên cứu (nếu có)\"]', 'nckh@ntt.edu.vn', NULL, '2025-11-17 04:57:42', '2025-11-17 04:57:42');

-- --------------------------------------------------------

--
-- Table structure for table `scholarship_applications`
--

CREATE TABLE `scholarship_applications` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `scholarship_id` int(11) NOT NULL,
  `application_date` datetime NOT NULL,
  `status` enum('pending','reviewing','approved','rejected','withdrawn') DEFAULT 'pending' COMMENT 'Trạng thái đơn',
  `motivation_letter` text DEFAULT NULL COMMENT 'Thư bày tỏ nguyện vọng',
  `family_income` decimal(15,2) DEFAULT NULL COMMENT 'Thu nhập gia đình (cho học bổng chính sách)',
  `achievements` text DEFAULT NULL COMMENT 'Thành tích nổi bật (JSON)',
  `documents` text DEFAULT NULL COMMENT 'Danh sách file đính kèm (JSON array)',
  `reviewer_id` int(11) DEFAULT NULL COMMENT 'ID người duyệt',
  `review_date` datetime DEFAULT NULL,
  `review_notes` text DEFAULT NULL COMMENT 'Ghi chú của người duyệt',
  `awarded_amount` decimal(15,2) DEFAULT NULL COMMENT 'Số tiền thực nhận (có thể khác số tiền đăng ký)',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `students`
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `students`
--

INSERT INTO `students` (`id`, `user_id`, `student_code`, `major_id`, `phone`, `address`, `date_of_birth`, `gender`, `status`, `photo_url`, `gpa`, `enrollment_year`, `created_at`, `updated_at`) VALUES
(1, 4, 'NTT2903290', NULL, '1231231231', NULL, '2010-11-17', 'male', 'active', '/uploads/avatars/student_1_1763361286135.png', 3.45, 2021, '2025-11-06 03:15:00', '2025-11-17 06:34:46'),
(2, 6, '2024001235', NULL, '0987654321', 'Test address', NULL, NULL, 'active', '/uploads/students/student_2_1762678343366.jpg', 3.75, 2024, '2025-11-08 19:12:05', '2025-11-11 19:30:03'),
(4, 12, 'TEST001', 63, NULL, NULL, NULL, NULL, 'active', '/uploads/students/student_4_1762678067099.jpg', 3.80, 2022, '2025-11-09 06:18:54', '2025-11-14 03:39:05'),
(8, 16, 'SV2024002', NULL, NULL, NULL, NULL, NULL, 'active', NULL, 0.00, 2024, '2025-11-14 01:06:53', '2025-11-14 01:06:53'),
(9, 17, 'SV2024003', NULL, NULL, NULL, NULL, NULL, 'active', NULL, 0.00, 2024, '2025-11-14 01:06:53', '2025-11-14 01:06:53'),
(10, 18, 'SV2024004', NULL, NULL, NULL, NULL, NULL, 'active', NULL, 0.00, 2024, '2025-11-14 01:06:53', '2025-11-14 01:06:53'),
(11, 7, 'SV2024001', NULL, '0901234567', '123 Lê Lợi, Q1, TP.HCM', '2000-01-15', 'male', 'active', NULL, 0.00, 2024, '2025-11-14 01:10:02', '2025-11-17 06:17:24'),
(12, 19, 'NTT2024001', 51, '0901234567', '123 Nguyễn Tất Thành, Quận 4, TP.HCM', '2005-01-15', 'male', 'active', NULL, 3.45, 2024, '2025-11-16 19:34:05', '2025-11-16 19:34:05');

-- --------------------------------------------------------

--
-- Table structure for table `student_grades`
--

CREATE TABLE `student_grades` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `course_id` int(11) DEFAULT NULL,
  `course_code` varchar(20) NOT NULL,
  `course_name` varchar(255) NOT NULL,
  `semester` varchar(50) NOT NULL COMMENT 'e.g., HK1-2024-2025, HK2-2024-2025',
  `credits` int(11) NOT NULL DEFAULT 3,
  `attendance_score` decimal(5,2) DEFAULT NULL COMMENT 'Điểm chuyên cần (0-10)',
  `midterm_score` decimal(5,2) DEFAULT NULL COMMENT 'Điểm giữa kỳ (0-10)',
  `final_score` decimal(5,2) DEFAULT NULL COMMENT 'Điểm cuối kỳ (0-10)',
  `total_score` decimal(5,2) DEFAULT NULL COMMENT 'Điểm tổng kết (auto-calculated)',
  `grade` enum('A+','A','B+','B','C+','C','D+','D','F') DEFAULT NULL COMMENT 'Xếp loại chữ',
  `gpa_score` decimal(3,2) DEFAULT NULL COMMENT 'Điểm GPA (0.00-4.00)',
  `status` enum('passed','failed','in_progress','incomplete') DEFAULT 'in_progress',
  `notes` text DEFAULT NULL,
  `updated_by` int(11) DEFAULT NULL COMMENT 'Admin user_id who last updated',
  `grade_date` date DEFAULT NULL COMMENT 'Date when final grade was assigned',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Bảng quản lý điểm số sinh viên - Admin input, auto-calculate total/grade/GPA';

--
-- Dumping data for table `student_grades`
--

INSERT INTO `student_grades` (`id`, `student_id`, `course_id`, `course_code`, `course_name`, `semester`, `credits`, `attendance_score`, `midterm_score`, `final_score`, `total_score`, `grade`, `gpa_score`, `status`, `notes`, `updated_by`, `grade_date`, `created_at`, `updated_at`) VALUES
(17, 1, 1, 'IT101', 'Lập trình căn bản', 'HK1 2023-2024', 3, 9.50, 8.00, 8.50, 8.40, 'A', 4.00, 'passed', NULL, NULL, '2025-11-14', '2025-11-14 18:54:41', '2025-11-14 18:54:41'),
(18, 1, 2, 'IT102', 'Cấu trúc dữ liệu', 'HK1 2023-2024', 3, 10.00, 7.50, 8.00, 8.00, 'A', 4.00, 'passed', NULL, NULL, '2025-11-14', '2025-11-14 18:54:41', '2025-11-14 18:54:41'),
(19, 1, 3, 'IT201', 'Lập trình hướng đối tượng', 'HK1 2023-2024', 3, 8.00, 7.00, 7.50, 7.30, 'B+', 3.50, 'passed', NULL, NULL, '2025-11-14', '2025-11-14 18:54:41', '2025-11-14 18:54:41'),
(20, 1, 4, 'IT202', 'Cơ sở dữ liệu', 'HK2 2023-2024', 3, 9.00, 8.50, 9.00, 8.80, 'A+', 4.00, 'passed', NULL, NULL, '2025-11-14', '2025-11-14 18:54:41', '2025-11-14 18:54:41'),
(21, 1, 5, 'IT301', 'Lập trình Web', 'HK2 2023-2024', 4, 10.00, 9.00, 9.50, 9.30, 'A+', 4.00, 'passed', NULL, NULL, '2025-11-14', '2025-11-14 18:54:41', '2025-11-14 18:54:41');

-- --------------------------------------------------------

--
-- Table structure for table `testimonials`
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
-- Dumping data for table `testimonials`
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
-- Table structure for table `tuition`
--

CREATE TABLE `tuition` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `semester` varchar(20) NOT NULL COMMENT 'HK1, HK2, HK3',
  `academic_year` int(11) NOT NULL COMMENT 'Năm học: 2024, 2025',
  `total_amount` decimal(12,2) NOT NULL COMMENT 'Tổng học phí (VNĐ)',
  `paid_amount` decimal(12,2) DEFAULT 0.00 COMMENT 'Số tiền đã thanh toán',
  `due_date` date NOT NULL COMMENT 'Hạn thanh toán',
  `status` enum('unpaid','partial','paid','overdue') DEFAULT 'unpaid',
  `discount` decimal(12,2) DEFAULT 0.00 COMMENT 'Giảm giá/học bổng',
  `notes` text DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `tuition`
--

INSERT INTO `tuition` (`id`, `student_id`, `semester`, `academic_year`, `total_amount`, `paid_amount`, `due_date`, `status`, `discount`, `notes`, `created_at`, `updated_at`) VALUES
(5, 4, 'HK1', 2024, 12000000.00, 5000000.00, '2024-11-30', 'partial', 0.00, NULL, '2024-08-15 00:00:00', '2024-10-01 00:00:00'),
(7, 2, '1', 2024, 15000000.00, 10000000.00, '2025-11-29', 'partial', 0.00, 'Đã nộp đợt 1, còn nợ 5 triệu', '0000-00-00 00:00:00', '0000-00-00 00:00:00'),
(8, 9, '1', 2024, 15000000.00, 0.00, '2025-11-07', 'overdue', 0.00, 'Chưa đóng học phí HK1/2024 - Quá hạn', '0000-00-00 00:00:00', '0000-00-00 00:00:00'),
(9, 10, '1', 2024, 15000000.00, 15000000.00, '2025-10-25', 'paid', 0.00, 'Đã đóng đầy đủ học phí HK1/2024', '0000-00-00 00:00:00', '0000-00-00 00:00:00'),
(13, 1, '1', 2024, 12000000.00, 12000000.00, '2024-08-15', 'paid', 0.00, NULL, '2025-11-14 18:54:41', '2025-11-14 18:54:41'),
(14, 1, '2', 2024, 13500000.00, 8000000.00, '2024-12-15', 'partial', 500000.00, NULL, '2025-11-14 18:54:41', '2025-11-14 18:54:41'),
(15, 1, '3', 2024, 12000000.00, 0.00, '2025-04-15', 'unpaid', 0.00, NULL, '2025-11-14 18:54:41', '2025-11-14 18:54:41');

-- --------------------------------------------------------

--
-- Table structure for table `tuition_payments`
--

CREATE TABLE `tuition_payments` (
  `id` int(11) NOT NULL,
  `tuition_id` int(11) NOT NULL,
  `amount` decimal(12,2) NOT NULL COMMENT 'Số tiền thanh toán',
  `payment_date` date NOT NULL COMMENT 'Ngày thanh toán',
  `payment_method` enum('cash','bank_transfer','credit_card','momo','vnpay') DEFAULT 'bank_transfer',
  `transaction_code` varchar(100) DEFAULT NULL COMMENT 'Mã giao dịch',
  `notes` text DEFAULT NULL,
  `created_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `tuition_payments`
--

INSERT INTO `tuition_payments` (`id`, `tuition_id`, `amount`, `payment_date`, `payment_method`, `transaction_code`, `notes`, `created_at`) VALUES
(1, 1, 15000000.00, '2024-09-20', 'bank_transfer', 'TXN2024092012345', 'Chuyển khoản qua VCB', '2024-09-20 00:00:00'),
(2, 2, 12000000.00, '2024-02-25', 'bank_transfer', 'TXN2024022567890', 'Thanh toán học kỳ 2', '2024-02-25 00:00:00'),
(3, 3, 12000000.00, '2023-09-30', 'cash', 'CASH2023093001', 'Nộp tiền mặt', '2023-09-30 00:00:00'),
(4, 5, 5000000.00, '2024-10-01', 'vnpay', 'VNPAY2024100112', 'Trả góp lần 1', '2024-10-01 00:00:00'),
(5, 13, 12000000.00, '2024-08-10', 'bank_transfer', 'TXN001', 'Chuyển khoản ngân hàng', '2025-11-14 18:54:41'),
(6, 14, 5000000.00, '2024-09-01', 'vnpay', 'VNP002', 'Thanh toán qua VNPay', '2025-11-14 18:54:41'),
(7, 14, 3000000.00, '2024-10-15', 'cash', 'CASH003', 'Tiền mặt tại phòng kế toán', '2025-11-14 18:54:41');

-- --------------------------------------------------------

--
-- Table structure for table `university_info`
--

CREATE TABLE `university_info` (
  `id` int(11) NOT NULL,
  `key_name` varchar(100) NOT NULL COMMENT 'Key: about_description, mission, vision, history...',
  `value` text DEFAULT NULL COMMENT 'Gi?? tr??? t????ng ???ng',
  `data_type` enum('text','number','json') DEFAULT 'text' COMMENT 'Ki???u d??? li???u',
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Th??ng tin chung v??? tr?????ng (gi???i thi???u, s??? m???nh, t???m nh??n...)';

--
-- Dumping data for table `university_info`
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
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `role` enum('admin','student') NOT NULL DEFAULT 'student',
  `status` enum('active','inactive','suspended') DEFAULT 'active',
  `last_login` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `email`, `password`, `full_name`, `role`, `status`, `last_login`, `created_at`, `updated_at`) VALUES
(1, 'admin@ntt.edu.vn', '123123', 'System Administrator', 'admin', 'active', '2025-11-09 05:13:21', '2025-10-27 09:21:49', '2025-11-09 05:13:21'),
(3, 'admin1@ntt.edu.vn', 'admin123', 'Administrator', 'admin', 'active', '2025-11-18 11:55:29', '2025-11-06 10:11:23', '2025-11-18 11:55:29'),
(4, 'vu@gmail.com', '123123', 'Lê Văn Vu', 'student', 'active', '2025-11-19 16:38:52', '2025-11-06 03:15:00', '2025-11-19 16:38:52'),
(5, 'ad@gmail.com', '123123', 'Admin', 'admin', 'active', '2025-11-19 16:40:48', '2025-11-07 02:52:33', '2025-11-19 16:40:48'),
(6, 'student@ntt.edu.vn', '123123', 'Nguyen Van An', 'student', 'active', '2025-11-09 05:13:21', '2025-11-08 19:12:05', '2025-11-09 05:13:21'),
(7, 'student1@ntt.edu.vn', '123456', 'Nguy�.n V�fn A (Updated)', 'student', 'active', '2025-11-17 06:19:03', '2025-11-09 05:50:37', '2025-11-17 06:19:03'),
(11, 'test.admin@ntt.edu.vn', '123123', 'Test Admin', 'admin', 'active', '2025-11-09 06:19:01', '2025-11-09 06:18:54', '2025-11-09 06:19:01'),
(12, 'test.student@ntt.edu.vn', '123123', 'Le Van Vu', 'student', 'active', '2025-11-09 06:19:01', '2025-11-09 06:18:54', '2025-11-13 16:40:14'),
(16, 'student2@ntt.edu.vn', 'password123', 'Trần Thị B', 'student', 'active', NULL, '2025-11-14 01:06:53', '2025-11-14 01:06:53'),
(17, 'student3@ntt.edu.vn', 'password123', 'Lê Văn C', 'student', 'active', NULL, '2025-11-14 01:06:53', '2025-11-14 01:06:53'),
(18, 'student4@ntt.edu.vn', 'password123', 'Phạm Thị D', 'student', 'active', NULL, '2025-11-14 01:06:53', '2025-11-14 01:06:53'),
(19, 'sv.test@ntt.edu.vn', '123456', 'Nguyễn Văn Test', 'student', 'active', '2025-11-17 03:48:17', '2025-11-16 19:34:05', '2025-11-17 03:48:17');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `admission_methods`
--
ALTER TABLE `admission_methods`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_order` (`display_order`);

--
-- Indexes for table `admission_scores`
--
ALTER TABLE `admission_scores`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_major_year_combo` (`major_id`,`year`,`combination_code`),
  ADD KEY `idx_major_year` (`major_id`,`year`),
  ADD KEY `idx_year` (`year`);

--
-- Indexes for table `admission_timeline`
--
ALTER TABLE `admission_timeline`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_year` (`year`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_order` (`event_order`);

--
-- Indexes for table `attendance`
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
-- Indexes for table `attendance_records`
--
ALTER TABLE `attendance_records`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_attendance` (`student_id`,`course_id`,`attendance_date`),
  ADD KEY `schedule_id` (`schedule_id`),
  ADD KEY `idx_student_semester` (`student_id`,`semester`,`year`),
  ADD KEY `idx_date` (`attendance_date`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `attendance_records_student_id_idx` (`student_id`),
  ADD KEY `attendance_records_course_id_idx` (`course_id`),
  ADD KEY `attendance_records_date_idx` (`attendance_date`),
  ADD KEY `attendance_records_semester_year_idx` (`semester`,`year`),
  ADD KEY `attendance_records_student_semester_idx` (`student_id`,`semester`,`year`),
  ADD KEY `attendance_records_status_idx` (`status`);

--
-- Indexes for table `contact_submissions`
--
ALTER TABLE `contact_submissions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `resolved_by` (`resolved_by`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_created` (`created_at`),
  ADD KEY `idx_email` (`email`);

--
-- Indexes for table `courses`
--
ALTER TABLE `courses`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `code` (`code`),
  ADD KEY `program_id` (`program_id`);

--
-- Indexes for table `course_schedules`
--
ALTER TABLE `course_schedules`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_student_semester` (`student_id`,`semester`,`year`),
  ADD KEY `idx_day_of_week` (`day_of_week`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_course` (`course_id`),
  ADD KEY `idx_day_time` (`day_of_week`,`start_time`);

--
-- Indexes for table `enrollments`
--
ALTER TABLE `enrollments`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `enrollments_student_id_course_id_semester_academic_year` (`student_id`,`course_id`,`semester`,`academic_year`),
  ADD KEY `previous_enrollment_id` (`previous_enrollment_id`),
  ADD KEY `enrollments_student_id` (`student_id`),
  ADD KEY `enrollments_course_id` (`course_id`),
  ADD KEY `enrollments_semester_academic_year` (`semester`,`academic_year`),
  ADD KEY `enrollments_status` (`status`),
  ADD KEY `enrollments_attempts` (`attempts`),
  ADD KEY `enrollments_is_retake` (`is_retake`);

--
-- Indexes for table `events`
--
ALTER TABLE `events`
  ADD PRIMARY KEY (`id`),
  ADD KEY `events_category` (`category`),
  ADD KEY `events_status` (`status`),
  ADD KEY `events_event_date` (`event_date`),
  ADD KEY `events_registration_deadline` (`registration_deadline`);

--
-- Indexes for table `event_registrations`
--
ALTER TABLE `event_registrations`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_student_event` (`student_id`,`event_id`),
  ADD KEY `event_registrations_student_id` (`student_id`),
  ADD KEY `event_registrations_event_id` (`event_id`),
  ADD KEY `event_registrations_status` (`status`);

--
-- Indexes for table `exams`
--
ALTER TABLE `exams`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `exams_course_id_exam_type_semester_academic_year` (`course_id`,`exam_type`,`semester`,`academic_year`),
  ADD KEY `exams_course_id` (`course_id`),
  ADD KEY `exams_exam_date` (`exam_date`),
  ADD KEY `exams_semester_academic_year` (`semester`,`academic_year`),
  ADD KEY `exams_status` (`status`);

--
-- Indexes for table `exam_results`
--
ALTER TABLE `exam_results`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_exam_result` (`student_id`,`exam_id`),
  ADD KEY `idx_student` (`student_id`),
  ADD KEY `idx_exam` (`exam_id`);

--
-- Indexes for table `facilities`
--
ALTER TABLE `facilities`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_order` (`display_order`);

--
-- Indexes for table `faculties`
--
ALTER TABLE `faculties`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `code` (`code`),
  ADD KEY `idx_faculty_code` (`code`),
  ADD KEY `idx_faculty_status` (`status`);

--
-- Indexes for table `faqs`
--
ALTER TABLE `faqs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_faq_category` (`category`),
  ADD KEY `idx_faq_status` (`status`);
ALTER TABLE `faqs` ADD FULLTEXT KEY `idx_faq_search` (`question`,`answer`);

--
-- Indexes for table `instructors`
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
-- Indexes for table `leaders`
--
ALTER TABLE `leaders`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_order` (`display_order`);

--
-- Indexes for table `library_resources`
--
ALTER TABLE `library_resources`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_category` (`category`),
  ADD KEY `idx_course_code` (`course_code`),
  ADD KEY `idx_semester` (`semester`),
  ADD KEY `idx_is_active` (`is_active`);

--
-- Indexes for table `majors`
--
ALTER TABLE `majors`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `code` (`code`),
  ADD KEY `idx_major_code` (`code`),
  ADD KEY `idx_major_faculty` (`faculty_id`),
  ADD KEY `idx_major_status` (`status`);

--
-- Indexes for table `major_admission_methods`
--
ALTER TABLE `major_admission_methods`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_major_id` (`major_id`);

--
-- Indexes for table `major_career_opportunities`
--
ALTER TABLE `major_career_opportunities`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_major_id` (`major_id`);

--
-- Indexes for table `major_specializations`
--
ALTER TABLE `major_specializations`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_major_id` (`major_id`);

--
-- Indexes for table `news`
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
-- Indexes for table `partners`
--
ALTER TABLE `partners`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_type` (`type`),
  ADD KEY `idx_order` (`display_order`);

--
-- Indexes for table `platform_features`
--
ALTER TABLE `platform_features`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_order` (`display_order`);

--
-- Indexes for table `programs`
--
ALTER TABLE `programs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `code` (`code`),
  ADD KEY `faculty_id` (`faculty_id`);

--
-- Indexes for table `program_details`
--
ALTER TABLE `program_details`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_major_code` (`major_code`),
  ADD KEY `idx_major_id` (`major_id`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_views` (`views_count`);

--
-- Indexes for table `rentals`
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
-- Indexes for table `resources`
--
ALTER TABLE `resources`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_type` (`type`),
  ADD KEY `idx_major` (`major_id`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_category` (`category`);

--
-- Indexes for table `schedules`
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
-- Indexes for table `scholarships`
--
ALTER TABLE `scholarships`
  ADD PRIMARY KEY (`id`),
  ADD KEY `scholarships_type` (`type`),
  ADD KEY `scholarships_status` (`status`),
  ADD KEY `scholarships_academic_year` (`academic_year`),
  ADD KEY `scholarships_end_date` (`end_date`),
  ADD KEY `scholarships_min_gpa` (`min_gpa`);

--
-- Indexes for table `scholarship_applications`
--
ALTER TABLE `scholarship_applications`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_student_scholarship` (`student_id`,`scholarship_id`),
  ADD KEY `scholarship_applications_student_id` (`student_id`),
  ADD KEY `scholarship_applications_scholarship_id` (`scholarship_id`),
  ADD KEY `scholarship_applications_status` (`status`),
  ADD KEY `scholarship_applications_application_date` (`application_date`);

--
-- Indexes for table `students`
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
-- Indexes for table `student_grades`
--
ALTER TABLE `student_grades`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_student_course_semester` (`student_id`,`course_code`,`semester`),
  ADD KEY `course_id` (`course_id`),
  ADD KEY `idx_student_id` (`student_id`),
  ADD KEY `idx_course_code` (`course_code`),
  ADD KEY `idx_semester` (`semester`),
  ADD KEY `idx_student_semester` (`student_id`,`semester`);

--
-- Indexes for table `testimonials`
--
ALTER TABLE `testimonials`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_order` (`display_order`);

--
-- Indexes for table `tuition`
--
ALTER TABLE `tuition`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `tuition_student_id_semester_academic_year` (`student_id`,`semester`,`academic_year`),
  ADD KEY `tuition_student_id` (`student_id`),
  ADD KEY `tuition_status` (`status`),
  ADD KEY `tuition_due_date` (`due_date`);

--
-- Indexes for table `tuition_payments`
--
ALTER TABLE `tuition_payments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `tuition_payments_tuition_id` (`tuition_id`),
  ADD KEY `tuition_payments_payment_date` (`payment_date`);

--
-- Indexes for table `university_info`
--
ALTER TABLE `university_info`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `key_name` (`key_name`),
  ADD KEY `idx_key` (`key_name`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD UNIQUE KEY `idx_user_email` (`email`),
  ADD KEY `idx_user_role` (`role`),
  ADD KEY `idx_user_status` (`status`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `admission_methods`
--
ALTER TABLE `admission_methods`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `admission_scores`
--
ALTER TABLE `admission_scores`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=65;

--
-- AUTO_INCREMENT for table `admission_timeline`
--
ALTER TABLE `admission_timeline`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT for table `attendance`
--
ALTER TABLE `attendance`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `attendance_records`
--
ALTER TABLE `attendance_records`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=263;

--
-- AUTO_INCREMENT for table `contact_submissions`
--
ALTER TABLE `contact_submissions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `courses`
--
ALTER TABLE `courses`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=38;

--
-- AUTO_INCREMENT for table `course_schedules`
--
ALTER TABLE `course_schedules`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=171;

--
-- AUTO_INCREMENT for table `enrollments`
--
ALTER TABLE `enrollments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `events`
--
ALTER TABLE `events`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT for table `event_registrations`
--
ALTER TABLE `event_registrations`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `exams`
--
ALTER TABLE `exams`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=33;

--
-- AUTO_INCREMENT for table `exam_results`
--
ALTER TABLE `exam_results`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `facilities`
--
ALTER TABLE `facilities`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT for table `faculties`
--
ALTER TABLE `faculties`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `faqs`
--
ALTER TABLE `faqs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `instructors`
--
ALTER TABLE `instructors`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `leaders`
--
ALTER TABLE `leaders`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `library_resources`
--
ALTER TABLE `library_resources`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `majors`
--
ALTER TABLE `majors`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=112;

--
-- AUTO_INCREMENT for table `major_admission_methods`
--
ALTER TABLE `major_admission_methods`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `major_career_opportunities`
--
ALTER TABLE `major_career_opportunities`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `major_specializations`
--
ALTER TABLE `major_specializations`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `news`
--
ALTER TABLE `news`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `partners`
--
ALTER TABLE `partners`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=25;

--
-- AUTO_INCREMENT for table `platform_features`
--
ALTER TABLE `platform_features`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=25;

--
-- AUTO_INCREMENT for table `programs`
--
ALTER TABLE `programs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=37;

--
-- AUTO_INCREMENT for table `program_details`
--
ALTER TABLE `program_details`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=62;

--
-- AUTO_INCREMENT for table `rentals`
--
ALTER TABLE `rentals`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=901;

--
-- AUTO_INCREMENT for table `resources`
--
ALTER TABLE `resources`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=47;

--
-- AUTO_INCREMENT for table `schedules`
--
ALTER TABLE `schedules`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;

--
-- AUTO_INCREMENT for table `scholarships`
--
ALTER TABLE `scholarships`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT for table `scholarship_applications`
--
ALTER TABLE `scholarship_applications`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `students`
--
ALTER TABLE `students`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT for table `student_grades`
--
ALTER TABLE `student_grades`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

--
-- AUTO_INCREMENT for table `testimonials`
--
ALTER TABLE `testimonials`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT for table `tuition`
--
ALTER TABLE `tuition`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT for table `tuition_payments`
--
ALTER TABLE `tuition_payments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `university_info`
--
ALTER TABLE `university_info`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=20;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `admission_scores`
--
ALTER TABLE `admission_scores`
  ADD CONSTRAINT `admission_scores_ibfk_1` FOREIGN KEY (`major_id`) REFERENCES `majors` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `attendance`
--
ALTER TABLE `attendance`
  ADD CONSTRAINT `attendance_ibfk_1` FOREIGN KEY (`schedule_id`) REFERENCES `schedules` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `attendance_ibfk_2` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `attendance_ibfk_3` FOREIGN KEY (`recorded_by`) REFERENCES `users` (`id`) ON UPDATE CASCADE;

--
-- Constraints for table `attendance_records`
--
ALTER TABLE `attendance_records`
  ADD CONSTRAINT `attendance_records_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `attendance_records_ibfk_2` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `attendance_records_ibfk_3` FOREIGN KEY (`schedule_id`) REFERENCES `course_schedules` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `contact_submissions`
--
ALTER TABLE `contact_submissions`
  ADD CONSTRAINT `contact_submissions_ibfk_1` FOREIGN KEY (`resolved_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `courses`
--
ALTER TABLE `courses`
  ADD CONSTRAINT `courses_ibfk_1` FOREIGN KEY (`program_id`) REFERENCES `programs` (`id`);

--
-- Constraints for table `course_schedules`
--
ALTER TABLE `course_schedules`
  ADD CONSTRAINT `course_schedules_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `course_schedules_ibfk_2` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `enrollments`
--
ALTER TABLE `enrollments`
  ADD CONSTRAINT `enrollments_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`),
  ADD CONSTRAINT `enrollments_ibfk_2` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`),
  ADD CONSTRAINT `enrollments_ibfk_3` FOREIGN KEY (`previous_enrollment_id`) REFERENCES `enrollments` (`id`);

--
-- Constraints for table `event_registrations`
--
ALTER TABLE `event_registrations`
  ADD CONSTRAINT `event_registrations_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE NO ACTION ON UPDATE CASCADE,
  ADD CONSTRAINT `event_registrations_ibfk_2` FOREIGN KEY (`event_id`) REFERENCES `events` (`id`) ON DELETE NO ACTION ON UPDATE CASCADE;

--
-- Constraints for table `exams`
--
ALTER TABLE `exams`
  ADD CONSTRAINT `exams_ibfk_1` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE NO ACTION ON UPDATE CASCADE;

--
-- Constraints for table `exam_results`
--
ALTER TABLE `exam_results`
  ADD CONSTRAINT `exam_results_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `exam_results_ibfk_2` FOREIGN KEY (`exam_id`) REFERENCES `exams` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `instructors`
--
ALTER TABLE `instructors`
  ADD CONSTRAINT `instructors_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE NO ACTION ON UPDATE CASCADE;

--
-- Constraints for table `majors`
--
ALTER TABLE `majors`
  ADD CONSTRAINT `fk_major_faculty` FOREIGN KEY (`faculty_id`) REFERENCES `faculties` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `major_admission_methods`
--
ALTER TABLE `major_admission_methods`
  ADD CONSTRAINT `major_admission_methods_ibfk_1` FOREIGN KEY (`major_id`) REFERENCES `majors` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `major_career_opportunities`
--
ALTER TABLE `major_career_opportunities`
  ADD CONSTRAINT `major_career_opportunities_ibfk_1` FOREIGN KEY (`major_id`) REFERENCES `majors` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `major_specializations`
--
ALTER TABLE `major_specializations`
  ADD CONSTRAINT `major_specializations_ibfk_1` FOREIGN KEY (`major_id`) REFERENCES `majors` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `news`
--
ALTER TABLE `news`
  ADD CONSTRAINT `fk_news_author` FOREIGN KEY (`author_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `programs`
--
ALTER TABLE `programs`
  ADD CONSTRAINT `programs_ibfk_1` FOREIGN KEY (`faculty_id`) REFERENCES `faculties` (`id`);

--
-- Constraints for table `program_details`
--
ALTER TABLE `program_details`
  ADD CONSTRAINT `fk_program_details_major` FOREIGN KEY (`major_id`) REFERENCES `majors` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `resources`
--
ALTER TABLE `resources`
  ADD CONSTRAINT `resources_ibfk_1` FOREIGN KEY (`major_id`) REFERENCES `majors` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `schedules`
--
ALTER TABLE `schedules`
  ADD CONSTRAINT `schedules_ibfk_1` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE NO ACTION ON UPDATE CASCADE,
  ADD CONSTRAINT `schedules_ibfk_2` FOREIGN KEY (`instructor_id`) REFERENCES `instructors` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `scholarship_applications`
--
ALTER TABLE `scholarship_applications`
  ADD CONSTRAINT `scholarship_applications_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE NO ACTION ON UPDATE CASCADE,
  ADD CONSTRAINT `scholarship_applications_ibfk_2` FOREIGN KEY (`scholarship_id`) REFERENCES `scholarships` (`id`) ON DELETE NO ACTION ON UPDATE CASCADE;

--
-- Constraints for table `students`
--
ALTER TABLE `students`
  ADD CONSTRAINT `fk_student_major` FOREIGN KEY (`major_id`) REFERENCES `majors` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_student_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `student_grades`
--
ALTER TABLE `student_grades`
  ADD CONSTRAINT `student_grades_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `student_grades_ibfk_2` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `tuition`
--
ALTER TABLE `tuition`
  ADD CONSTRAINT `tuition_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE NO ACTION ON UPDATE CASCADE;

--
-- Constraints for table `tuition_payments`
--
ALTER TABLE `tuition_payments`
  ADD CONSTRAINT `tuition_payments_ibfk_1` FOREIGN KEY (`tuition_id`) REFERENCES `tuition` (`id`) ON DELETE NO ACTION ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
