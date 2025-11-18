-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Máy chủ: 127.0.0.1
-- Thời gian đã tạo: Th10 09, 2025 lúc 11:17 AM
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
-- Chỉ mục cho bảng `courses`
--
ALTER TABLE `courses`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `code` (`code`),
  ADD KEY `program_id` (`program_id`);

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
-- AUTO_INCREMENT cho bảng `attendance`
--
ALTER TABLE `attendance`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `courses`
--
ALTER TABLE `courses`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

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
-- AUTO_INCREMENT cho bảng `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- Các ràng buộc cho các bảng đã đổ
--

--
-- Các ràng buộc cho bảng `attendance`
--
ALTER TABLE `attendance`
  ADD CONSTRAINT `attendance_ibfk_1` FOREIGN KEY (`schedule_id`) REFERENCES `schedules` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `attendance_ibfk_2` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `attendance_ibfk_3` FOREIGN KEY (`recorded_by`) REFERENCES `users` (`id`) ON UPDATE CASCADE;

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
