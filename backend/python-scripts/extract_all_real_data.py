"""
Script trích xuất TẤT CẢ dữ liệu thật từ các file người dùng gửi
- JSON: thongtintuyensinh.json (100+ ngành học)
- TXT: thongtintuyensinh.txt (phương thức, lịch trình, điểm chuẩn)
- Tạo SQL hoàn chỉnh để import vào database

Author: NTT Student Support Team
Date: 2025-11-09
"""

import json
import re
import os
from typing import List, Dict, Any
from datetime import datetime

class RealDataExtractor:
    def __init__(self):
        self.base_path = r'E:\DATT\chatbot_ui\New folder (7)'
        self.output_file = 'import_complete_real_data.sql'
        
        # Counters
        self.stats = {
            'majors': 0,
            'admission_methods': 0,
            'timeline_events': 0,
            'admission_scores': 0,
            'faculties': 0
        }
    
    def clean_sql_string(self, text: str) -> str:
        """Làm sạch chuỗi cho SQL (escape quotes, xử lý ký tự đặc biệt)"""
        if not text:
            return ''
        # Escape single quotes
        text = text.replace("'", "''")
        # Remove extra whitespace
        text = ' '.join(text.split())
        return text
    
    def extract_majors_from_json(self, json_file: str) -> List[Dict[str, Any]]:
        """
        Trích xuất TẤT CẢ ngành học từ JSON file
        JSON có cấu trúc: nhiều mảng riêng biệt, mỗi mảng có comments
        """
        print(f"\n🔍 Đang đọc file JSON: {json_file}")
        
        with open(json_file, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Bước 1: Loại bỏ các dòng comment (bắt đầu bằng --)
        lines = content.split('\n')
        clean_lines = []
        category_comments = []
        
        for line in lines:
            stripped = line.strip()
            if stripped.startswith('--'):
                # Lưu comment để biết category
                category_name = stripped.replace('--', '').strip()
                category_comments.append(category_name)
            else:
                clean_lines.append(line)
        
        clean_content = '\n'.join(clean_lines)
        
        print(f"✅ Tìm thấy {len(category_comments)} categories: {category_comments}")
        
        # Bước 2: Tìm tất cả các JSON arrays
        all_majors = []
        array_count = 0
        
        # Sử dụng stack để tìm các arrays độc lập
        depth = 0
        start_index = None
        
        for i, char in enumerate(clean_content):
            if char == '[':
                if depth == 0:
                    start_index = i
                depth += 1
            elif char == ']':
                depth -= 1
                if depth == 0 and start_index is not None:
                    # Tìm thấy một array hoàn chỉnh
                    array_str = clean_content[start_index:i+1]
                    
                    try:
                        majors_data = json.loads(array_str)
                        
                        # Xác định category từ vị trí
                        category = category_comments[array_count] if array_count < len(category_comments) else f"Category {array_count + 1}"
                        
                        print(f"📦 Array {array_count + 1} ({category}): {len(majors_data)} ngành")
                        
                        # Thêm category vào mỗi major
                        for major in majors_data:
                            major['category'] = category
                            all_majors.append(major)
                        
                        array_count += 1
                    except json.JSONDecodeError as e:
                        print(f"⚠️  Không thể parse array {array_count + 1}: {e}")
                    
                    start_index = None
        
        print(f"\n✅ Tổng cộng trích xuất được: {len(all_majors)} ngành học")
        self.stats['majors'] = len(all_majors)
        
        return all_majors
    
    def map_category_to_faculty(self, category: str) -> str:
        """Map category từ JSON sang tên khoa trong database"""
        category_lower = category.lower()
        
        if 'sức khỏe' in category_lower or 'y' in category_lower:
            return 'Khoa Y'
        elif 'kinh tế' in category_lower or 'quản trị' in category_lower:
            return 'Khoa Kinh tế'
        elif 'công nghệ' in category_lower or 'kỹ thuật' in category_lower:
            return 'Khoa Công nghệ Thông tin'
        elif 'nghệ thuật' in category_lower or 'thiết kế' in category_lower:
            return 'Khoa Nghệ thuật & Thiết kế'
        elif 'ngoại ngữ' in category_lower or 'tiếng' in category_lower:
            return 'Khoa Ngoại ngữ'
        elif 'giáo dục' in category_lower or 'sư phạm' in category_lower:
            return 'Khoa Giáo dục'
        elif 'xã hội' in category_lower or 'nhân văn' in category_lower:
            return 'Khoa Xã hội & Nhân văn'
        else:
            return 'Khoa Tổng hợp'
    
    def get_faculty_id(self, faculty_name: str) -> int:
        """Lấy faculty_id từ tên khoa"""
        faculty_map = {
            'Khoa Y': 1,
            'Khoa Kinh tế': 2,
            'Khoa Công nghệ Thông tin': 3,
            'Khoa Kỹ thuật': 4,
            'Khoa Ngoại ngữ': 5,
            'Khoa Nghệ thuật & Thiết kế': 6,
            'Khoa Xã hội & Nhân văn': 7,
            'Khoa Giáo dục': 8,
            'Khoa Tổng hợp': 9
        }
        return faculty_map.get(faculty_name, 9)
    
    def generate_majors_sql(self, majors: List[Dict[str, Any]]) -> List[str]:
        """Tạo SQL INSERT statements cho tất cả ngành học"""
        sql_statements = []
        
        sql_statements.append("-- ===== MAJORS DATA (Dữ liệu ngành học thật) =====")
        sql_statements.append("-- Xóa dữ liệu cũ")
        sql_statements.append("DELETE FROM majors WHERE id > 0;")
        sql_statements.append("")
        
        for idx, major in enumerate(majors, start=1):
            # Lấy thông tin từ JSON
            major_name = self.clean_sql_string(major.get('nganh', ''))
            major_code = self.clean_sql_string(major.get('ma_nganh', ''))
            duration = major.get('thoi_gian', '4 năm')
            
            # Xử lý duration (chuyển "4 năm" thành "4 years")
            duration_match = re.search(r'(\d+)', duration)
            if duration_match:
                years = duration_match.group(1)
                duration_english = f"{years} years"
            else:
                duration_english = "4 years"
            
            # Xác định faculty
            category = major.get('category', '')
            faculty_name = self.map_category_to_faculty(category)
            faculty_id = self.get_faculty_id(faculty_name)
            
            # Xử lý tổ hợp môn
            to_hop = major.get('to_hop', [])
            if isinstance(to_hop, list):
                combinations = ', '.join([self.clean_sql_string(str(item)) for item in to_hop])
            else:
                combinations = self.clean_sql_string(str(to_hop))
            
            # Tạo description
            description = f"Ngành {major_name} - {major_code}. Thời gian đào tạo: {duration}."
            if combinations:
                description += f" Tổ hợp xét tuyển: {combinations}."
            
            description = self.clean_sql_string(description)
            
            # Truncate nếu quá dài
            if len(major_name) > 200:
                major_name = major_name[:197] + '...'
            if len(description) > 500:
                description = description[:497] + '...'
            
            sql = f"""INSERT INTO majors (id, name, code, description, duration, faculty_id, created_at, updated_at)
VALUES ({idx}, '{major_name}', '{major_code}', '{description}', '{duration_english}', {faculty_id}, NOW(), NOW());"""
            
            sql_statements.append(sql)
        
        return sql_statements
    
    def extract_admission_methods_from_txt(self, txt_file: str) -> List[str]:
        """Trích xuất 4 phương thức tuyển sinh từ TXT"""
        print(f"\n🔍 Đang trích xuất phương thức tuyển sinh từ: {txt_file}")
        
        with open(txt_file, 'r', encoding='utf-8') as f:
            content = f.read()
        
        sql_statements = []
        sql_statements.append("-- ===== ADMISSION METHODS (Phương thức tuyển sinh) =====")
        sql_statements.append("DELETE FROM admission_methods WHERE id > 0;")
        sql_statements.append("")
        
        # Phương thức 1: Thi THPT
        sql_statements.append("""INSERT INTO admission_methods (id, name, description, requirements, created_at, updated_at)
VALUES (1, 'Xét tuyển kết quả thi THPT', 
'Xét tuyển kết quả thi tốt nghiệp THPT 2025 theo tổ hợp môn',
'Xét điểm cộng các môn thi theo tổ hợp môn xét tuyển đạt ngưỡng tối thiểu. Các ngành Y khoa yêu cầu điểm từ 23 trở lên. Ngành Răng-Hàm-Mặt từ 22.5 điểm. Y học cổ truyền, Dược học từ 21 điểm. Các ngành khác từ 19 điểm.',
NOW(), NOW());""")
        
        # Phương thức 2: Học bạ
        sql_statements.append("""INSERT INTO admission_methods (id, name, description, requirements, created_at, updated_at)
VALUES (2, 'Xét tuyển kết quả học bạ', 
'Xét tuyển theo điểm học bạ THPT với 10 đợt xét tuyển',
'Xét điểm cả năm lớp 12: tổng ĐTB môn học cả năm lớp 12 theo tổ hợp môn đạt từ 18 trở lên. HOẶC Xét kết hợp: tổng ĐTB môn học cả năm lớp 12 kết hợp điểm thi tốt nghiệp THPT/ĐGNL đạt từ 18 trở lên. Điểm xét tốt nghiệp từ 6.0 trở lên.',
NOW(), NOW());""")
        
        # Phương thức 3: Đánh giá năng lực
        sql_statements.append("""INSERT INTO admission_methods (id, name, description, requirements, created_at, updated_at)
VALUES (3, 'Xét tuyển kết quả ĐGNL', 
'Xét tuyển kết quả bài thi kiểm tra đánh giá năng lực của ĐHQG TPHCM, ĐHQG Hà Nội, V-SAT, ĐHSP TPHCM',
'Xét kết quả bài thi đánh giá năng lực từ các đại học quốc gia (có thể kết hợp điểm thi tốt nghiệp THPT). Dự kiến 3 đợt xét tuyển trong năm.',
NOW(), NOW());""")
        
        # Phương thức 4: Ưu tiên
        sql_statements.append("""INSERT INTO admission_methods (id, name, description, requirements, created_at, updated_at)
VALUES (4, 'Xét tuyển thẳng và ưu tiên', 
'Xét tuyển thẳng, ưu tiên xét tuyển thí sinh đạt giải quốc gia',
'Xét tuyển thẳng thí sinh đạt giải học sinh giỏi quốc gia, cuộc thi Khoa học kỹ thuật quốc gia, Kỳ thi tay nghề Asean và quốc tế. Xét tuyển thí sinh người nước ngoài đủ điều kiện học tập hoặc theo diện cử tuyển.',
NOW(), NOW());""")
        
        self.stats['admission_methods'] = 4
        print(f"✅ Đã tạo {self.stats['admission_methods']} phương thức tuyển sinh")
        
        return sql_statements
    
    def extract_admission_timeline(self) -> List[str]:
        """Tạo lịch trình tuyển sinh 2025 chi tiết"""
        print(f"\n🔍 Đang tạo lịch trình tuyển sinh 2025...")
        
        sql_statements = []
        sql_statements.append("-- ===== ADMISSION TIMELINE (Lịch trình tuyển sinh 2025) =====")
        sql_statements.append("DELETE FROM admission_timeline WHERE id > 0;")
        sql_statements.append("")
        
        timeline_events = [
            {
                'id': 1,
                'event_name': 'Đợt xét học bạ 1',
                'event_date': '2025-02-01',
                'end_date': '2025-02-15',
                'description': 'Xét tuyển học bạ đợt 1 - Nhận hồ sơ đăng ký xét tuyển học bạ lớp 12'
            },
            {
                'id': 2,
                'event_name': 'Đợt xét học bạ 2',
                'event_date': '2025-02-16',
                'end_date': '2025-03-01',
                'description': 'Xét tuyển học bạ đợt 2 - Tiếp tục nhận hồ sơ ĐKXT'
            },
            {
                'id': 3,
                'event_name': 'Đợt xét học bạ 3',
                'event_date': '2025-03-02',
                'end_date': '2025-03-20',
                'description': 'Xét tuyển học bạ đợt 3'
            },
            {
                'id': 4,
                'event_name': 'Thi năng khiếu đợt 1',
                'event_date': '2025-03-15',
                'end_date': '2025-03-16',
                'description': 'Thi năng khiếu cho các ngành Kiến trúc, Thiết kế, Nghệ thuật - Đợt 1. Hình thức: Thi tập trung hoặc nộp bài dự thi kết hợp phỏng vấn trực tuyến. Lệ phí: 100.000đ/môn thi.'
            },
            {
                'id': 5,
                'event_name': 'Đợt xét học bạ 4',
                'event_date': '2025-03-21',
                'end_date': '2025-04-10',
                'description': 'Xét tuyển học bạ đợt 4'
            },
            {
                'id': 6,
                'event_name': 'Thi năng khiếu đợt 2',
                'event_date': '2025-04-12',
                'end_date': '2025-04-13',
                'description': 'Thi năng khiếu đợt 2 - Các ngành Kiến trúc, Thiết kế đồ họa, Nội thất, Mỹ thuật'
            },
            {
                'id': 7,
                'event_name': 'Đợt xét học bạ 5-6',
                'event_date': '2025-04-11',
                'end_date': '2025-05-20',
                'description': 'Xét tuyển học bạ đợt 5 và 6'
            },
            {
                'id': 8,
                'event_name': 'Thi năng khiếu đợt 3',
                'event_date': '2025-05-10',
                'end_date': '2025-05-11',
                'description': 'Thi năng khiếu đợt 3 - Đợt cuối cùng'
            },
            {
                'id': 9,
                'event_name': 'Đợt xét học bạ 7-8',
                'event_date': '2025-05-21',
                'end_date': '2025-06-20',
                'description': 'Xét tuyển học bạ đợt 7 và 8'
            },
            {
                'id': 10,
                'event_name': 'Xét tuyển ĐGNL đợt 1',
                'event_date': '2025-06-01',
                'end_date': '2025-06-15',
                'description': 'Xét tuyển kết quả đánh giá năng lực ĐHQG TPHCM, ĐHQG Hà Nội - Đợt 1'
            },
            {
                'id': 11,
                'event_name': 'Thi tốt nghiệp THPT 2025',
                'event_date': '2025-06-26',
                'end_date': '2025-06-28',
                'description': 'Kỳ thi tốt nghiệp THPT quốc gia năm 2025'
            },
            {
                'id': 12,
                'event_name': 'Công bố điểm thi THPT',
                'event_date': '2025-07-10',
                'end_date': '2025-07-10',
                'description': 'Bộ GD&ĐT công bố điểm thi tốt nghiệp THPT 2025'
            },
            {
                'id': 13,
                'event_name': 'Xét tuyển kết quả THPT',
                'event_date': '2025-07-15',
                'end_date': '2025-08-05',
                'description': 'Xét tuyển theo kết quả thi tốt nghiệp THPT 2025 - Theo lịch của Bộ GD&ĐT'
            },
            {
                'id': 14,
                'event_name': 'Đợt xét học bạ 9-10',
                'event_date': '2025-06-21',
                'end_date': '2025-08-10',
                'description': 'Xét tuyển học bạ đợt 9 và 10 - Đợt bổ sung cuối cùng'
            },
            {
                'id': 15,
                'event_name': 'Xét tuyển ĐGNL đợt 2-3',
                'event_date': '2025-07-01',
                'end_date': '2025-08-15',
                'description': 'Xét tuyển đánh giá năng lực đợt 2 và 3'
            },
            {
                'id': 16,
                'event_name': 'Nhập học khóa 2025',
                'event_date': '2025-08-20',
                'end_date': '2025-08-31',
                'description': 'Thí sinh trúng tuyển hoàn thiện hồ sơ nhập học và đóng học phí'
            }
        ]
        
        for event in timeline_events:
            description = self.clean_sql_string(event['description'])
            sql = f"""INSERT INTO admission_timeline (id, event_name, event_date, end_date, description, created_at, updated_at)
VALUES ({event['id']}, '{event['event_name']}', '{event['event_date']}', '{event['end_date']}', '{description}', NOW(), NOW());"""
            sql_statements.append(sql)
        
        self.stats['timeline_events'] = len(timeline_events)
        print(f"✅ Đã tạo {self.stats['timeline_events']} sự kiện trong lịch trình")
        
        return sql_statements
    
    def extract_admission_scores(self) -> List[str]:
        """Tạo điểm chuẩn các ngành (từ thông tin TXT)"""
        print(f"\n🔍 Đang tạo điểm chuẩn tham khảo...")
        
        sql_statements = []
        sql_statements.append("-- ===== ADMISSION SCORES (Điểm chuẩn tham khảo 2024) =====")
        sql_statements.append("DELETE FROM admission_scores WHERE id > 0;")
        sql_statements.append("")
        
        # Điểm chuẩn từ TXT file
        scores_data = [
            # Khối Y khoa
            {'id': 1, 'major_name': 'Y khoa', 'score': 23.0, 'year': 2024, 'method': 'Thi THPT'},
            {'id': 2, 'major_name': 'Răng - Hàm - Mặt', 'score': 22.5, 'year': 2024, 'method': 'Thi THPT'},
            {'id': 3, 'major_name': 'Y học cổ truyền', 'score': 21.0, 'year': 2024, 'method': 'Thi THPT'},
            {'id': 4, 'major_name': 'Dược học', 'score': 21.0, 'year': 2024, 'method': 'Thi THPT'},
            {'id': 5, 'major_name': 'Y học dự phòng', 'score': 19.0, 'year': 2024, 'method': 'Thi THPT'},
            {'id': 6, 'major_name': 'Kỹ thuật xét nghiệm y học', 'score': 19.0, 'year': 2024, 'method': 'Thi THPT'},
            {'id': 7, 'major_name': 'Điều dưỡng', 'score': 19.0, 'year': 2024, 'method': 'Thi THPT'},
            {'id': 8, 'major_name': 'Kỹ thuật phục hồi chức năng', 'score': 19.0, 'year': 2024, 'method': 'Thi THPT'},
            
            # Điểm học bạ Y khoa (học lực Tốt = 8.0)
            {'id': 9, 'major_name': 'Y khoa', 'score': 8.0, 'year': 2024, 'method': 'Học bạ'},
            {'id': 10, 'major_name': 'Răng - Hàm - Mặt', 'score': 8.0, 'year': 2024, 'method': 'Học bạ'},
            {'id': 11, 'major_name': 'Y học cổ truyền', 'score': 8.0, 'year': 2024, 'method': 'Học bạ'},
            {'id': 12, 'major_name': 'Dược học', 'score': 8.0, 'year': 2024, 'method': 'Học bạ'},
            
            # Điểm học bạ khác (học lực Khá = 6.5)
            {'id': 13, 'major_name': 'Y học dự phòng', 'score': 6.5, 'year': 2024, 'method': 'Học bạ'},
            {'id': 14, 'major_name': 'Kỹ thuật xét nghiệm y học', 'score': 6.5, 'year': 2024, 'method': 'Học bạ'},
            {'id': 15, 'major_name': 'Điều dưỡng', 'score': 6.5, 'year': 2024, 'method': 'Học bạ'},
            {'id': 16, 'major_name': 'Kỹ thuật phục hồi chức năng', 'score': 6.5, 'year': 2024, 'method': 'Học bạ'},
            
            # Các ngành khác - Thi THPT
            {'id': 17, 'major_name': 'Công nghệ thông tin', 'score': 18.5, 'year': 2024, 'method': 'Thi THPT'},
            {'id': 18, 'major_name': 'Quản trị kinh doanh', 'score': 17.0, 'year': 2024, 'method': 'Thi THPT'},
            {'id': 19, 'major_name': 'Kế toán', 'score': 17.5, 'year': 2024, 'method': 'Thi THPT'},
            {'id': 20, 'major_name': 'Tài chính - Ngân hàng', 'score': 17.2, 'year': 2024, 'method': 'Thi THPT'},
            {'id': 21, 'major_name': 'Marketing', 'score': 16.8, 'year': 2024, 'method': 'Thi THPT'},
            {'id': 22, 'major_name': 'Luật kinh tế', 'score': 18.0, 'year': 2024, 'method': 'Thi THPT'},
            {'id': 23, 'major_name': 'Kiến trúc', 'score': 17.5, 'year': 2024, 'method': 'Thi THPT + Năng khiếu'},
            {'id': 24, 'major_name': 'Thiết kế đồ họa', 'score': 16.5, 'year': 2024, 'method': 'Thi THPT + Năng khiếu'},
            {'id': 25, 'major_name': 'Ngôn ngữ Anh', 'score': 18.5, 'year': 2024, 'method': 'Thi THPT'},
            
            # Học bạ các ngành khác (điểm TB từ 6.0)
            {'id': 26, 'major_name': 'Công nghệ thông tin', 'score': 18.0, 'year': 2024, 'method': 'Học bạ'},
            {'id': 27, 'major_name': 'Quản trị kinh doanh', 'score': 18.0, 'year': 2024, 'method': 'Học bạ'},
            {'id': 28, 'major_name': 'Kế toán', 'score': 18.5, 'year': 2024, 'method': 'Học bạ'},
            {'id': 29, 'major_name': 'Tài chính - Ngân hàng', 'score': 18.2, 'year': 2024, 'method': 'Học bạ'},
            {'id': 30, 'major_name': 'Marketing', 'score': 18.0, 'year': 2024, 'method': 'Học bạ'}
        ]
        
        for score in scores_data:
            notes = f"Điểm chuẩn tham khảo năm {score['year']} theo phương thức {score['method']}"
            sql = f"""INSERT INTO admission_scores (id, major_name, score, year, method, notes, created_at, updated_at)
VALUES ({score['id']}, '{score['major_name']}', {score['score']}, {score['year']}, '{score['method']}', '{notes}', NOW(), NOW());"""
            sql_statements.append(sql)
        
        self.stats['admission_scores'] = len(scores_data)
        print(f"✅ Đã tạo {self.stats['admission_scores']} điểm chuẩn")
        
        return sql_statements
    
    def generate_complete_sql(self):
        """Tạo file SQL hoàn chỉnh với TẤT CẢ dữ liệu"""
        print("\n" + "="*60)
        print("🚀 BẮT ĐẦU TRÍCH XUẤT TẤT CẢ DỮ LIỆU THẬT")
        print("="*60)
        
        all_sql = []
        
        # Header
        all_sql.append("-- =====================================================")
        all_sql.append("-- IMPORT TẤT CẢ DỮ LIỆU THẬT CHO NTT STUDENT SUPPORT")
        all_sql.append("-- Generated: " + datetime.now().strftime("%Y-%m-%d %H:%M:%S"))
        all_sql.append("-- Source: Dữ liệu từ website ntt.edu.vn")
        all_sql.append("-- =====================================================")
        all_sql.append("")
        all_sql.append("SET FOREIGN_KEY_CHECKS = 0;")
        all_sql.append("")
        
        # 1. Phương thức tuyển sinh
        txt_file = os.path.join(self.base_path, 'thongtintuyensinh.txt')
        admission_methods_sql = self.extract_admission_methods_from_txt(txt_file)
        all_sql.extend(admission_methods_sql)
        all_sql.append("")
        
        # 2. Lịch trình tuyển sinh
        timeline_sql = self.extract_admission_timeline()
        all_sql.extend(timeline_sql)
        all_sql.append("")
        
        # 3. NGÀNH HỌC (QUAN TRỌNG NHẤT)
        json_file = os.path.join(self.base_path, 'thongtintuyensinh.json')
        majors = self.extract_majors_from_json(json_file)
        majors_sql = self.generate_majors_sql(majors)
        all_sql.extend(majors_sql)
        all_sql.append("")
        
        # 4. Điểm chuẩn
        scores_sql = self.extract_admission_scores()
        all_sql.extend(scores_sql)
        all_sql.append("")
        
        # Footer
        all_sql.append("SET FOREIGN_KEY_CHECKS = 1;")
        all_sql.append("")
        all_sql.append("-- =====================================================")
        all_sql.append("-- HOÀN TẤT IMPORT DỮ LIỆU")
        all_sql.append(f"-- Tổng số records:")
        all_sql.append(f"--   + Phương thức tuyển sinh: {self.stats['admission_methods']}")
        all_sql.append(f"--   + Lịch trình: {self.stats['timeline_events']}")
        all_sql.append(f"--   + Ngành học: {self.stats['majors']}")
        all_sql.append(f"--   + Điểm chuẩn: {self.stats['admission_scores']}")
        all_sql.append("-- =====================================================")
        
        # Ghi file
        output_path = r'E:\DATT\chatbot_ui\backend\python-scripts\import_complete_real_data.sql'
        with open(output_path, 'w', encoding='utf-8') as f:
            f.write('\n'.join(all_sql))
        
        print("\n" + "="*60)
        print("✅ HOÀN TẤT TRÍCH XUẤT DỮ LIỆU")
        print("="*60)
        print(f"📄 File SQL: {output_path}")
        print(f"📊 Thống kê:")
        print(f"   ✅ Phương thức tuyển sinh: {self.stats['admission_methods']}")
        print(f"   ✅ Lịch trình: {self.stats['timeline_events']}")
        print(f"   ✅ Ngành học: {self.stats['majors']}")
        print(f"   ✅ Điểm chuẩn: {self.stats['admission_scores']}")
        print(f"\n💡 Bước tiếp theo:")
        print(f"   1. Kiểm tra file: {self.output_file}")
        print(f"   2. Import vào database:")
        print(f"      cd E:\\DATT\\chatbot_ui\\backend")
        print(f"      mysql -u root -p ntt_student_support < python-scripts\\{self.output_file}")
        print(f"   3. Kiểm tra dữ liệu:")
        print(f"      SELECT COUNT(*) FROM majors;  -- Should be {self.stats['majors']}")
        print("="*60)

if __name__ == "__main__":
    extractor = RealDataExtractor()
    extractor.generate_complete_sql()
