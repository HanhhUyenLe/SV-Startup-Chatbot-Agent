"""
Convert dữ liệu thực tế từ NTT thành format để import vào database
Đọc từ thuthapduleiu/thongtintuyensinh.json và images
Tạo file SQL INSERT statements
"""

import json
import sys
from datetime import datetime
from typing import Dict, List

def convert_admission_methods() -> List[str]:
    """Tạo SQL cho admission_methods dựa trên thông tin thực tế"""
    methods = [
        {
            'method_name': 'Xét tuyển kết quả thi THPT Quốc gia 2025',
            'icon': 'school',
            'description': 'Xét điểm cộng các môn thi theo tổ hợp môn xét tuyển. Áp dụng ngưỡng đảm bảo chất lượng đầu vào theo quy định của Bộ GD&ĐT.',
            'requirements': None,
            'display_order': 1,
            'status': 'active'
        },
        {
            'method_name': 'Xét tuyển kết quả học bạ THPT',
            'icon': 'assignment',
            'description': 'Xét ĐTB cả năm lớp 12 hoặc kết hợp với điểm thi THPT/ĐGNL. Dự kiến chia làm 10 đợt xét tuyển.',
            'requirements': None,
            'display_order': 2,
            'status': 'active'
        },
        {
            'method_name': 'Xét tuyển kết quả Đánh giá năng lực',
            'icon': 'psychology',
            'description': 'Xét kết quả bài thi ĐGNL của ĐHQG-HCM (≥550đ) hoặc ĐHQG-HN (≥70đ). Dự kiến 3 đợt xét tuyển.',
            'requirements': None,
            'display_order': 3,
            'status': 'active'
        },
        {
            'method_name': 'Xét tuyển thẳng và ưu tiên',
            'icon': 'emoji_events',
            'description': 'Tuyển thẳng theo quy định BGDĐT hoặc có chứng chỉ quốc tế (IELTS, SAT, ACT...). Ưu tiên xét cho thí sinh có chứng chỉ tiếng Anh.',
            'requirements': None,
            'display_order': 4,
            'status': 'active'
        }
    ]
    
    sql_statements = []
    for m in methods:
        sql = f"""INSERT INTO admission_methods (method_name, icon, description, requirements, display_order, status, created_at, updated_at) 
VALUES ('{m['method_name']}', '{m['icon']}', '{m['description']}', NULL, {m['display_order']}, '{m['status']}', NOW(), NOW());"""
        sql_statements.append(sql)
    
    return sql_statements

def convert_admission_timeline() -> List[str]:
    """Tạo SQL cho admission_timeline từ dữ liệu thực tế"""
    timeline_data = [
        {
            'year': 2025,
            'month': 2,
            'event_name': 'Nhận hồ sơ xét tuyển (Đợt 1)',
            'description': 'Từ ngày thông báo - 01/02/2025',
            'start_date': '2025-01-15',
            'end_date': '2025-02-01',
            'status': 'completed',
            'display_order': 1
        },
        {
            'year': 2025,
            'month': 2,
            'event_name': 'Nhận hồ sơ xét tuyển (Đợt 2)',
            'description': '02/02/2025 - 03/03/2025',
            'start_date': '2025-02-02',
            'end_date': '2025-03-03',
            'status': 'completed',
            'display_order': 2
        },
        {
            'year': 2025,
            'month': 3,
            'event_name': 'Nhận hồ sơ xét tuyển (Đợt 3)',
            'description': '04/03/2025 - 31/03/2025',
            'start_date': '2025-03-04',
            'end_date': '2025-03-31',
            'status': 'completed',
            'display_order': 3
        },
        {
            'year': 2025,
            'month': 4,
            'event_name': 'Nhận hồ sơ xét tuyển (Đợt 4)',
            'description': '01/04/2025 - 30/04/2025. Thi năng khiếu tháng 4/2025',
            'start_date': '2025-04-01',
            'end_date': '2025-04-30',
            'status': 'completed',
            'display_order': 4
        },
        {
            'year': 2025,
            'month': 5,
            'event_name': 'Nhận hồ sơ xét tuyển (Đợt 5)',
            'description': '01/05/2025 - 02/06/2025',
            'start_date': '2025-05-01',
            'end_date': '2025-06-02',
            'status': 'upcoming',
            'display_order': 5
        },
        {
            'year': 2025,
            'month': 6,
            'event_name': 'Nhận hồ sơ xét tuyển (Đợt 6)',
            'description': '03/06/2025 - 09/06/2025',
            'start_date': '2025-06-03',
            'end_date': '2025-06-09',
            'status': 'upcoming',
            'display_order': 6
        },
        {
            'year': 2025,
            'month': 6,
            'event_name': 'Nhận hồ sơ xét tuyển (Đợt 7)',
            'description': '10/06/2025 - 16/06/2025',
            'start_date': '2025-06-10',
            'end_date': '2025-06-16',
            'status': 'upcoming',
            'display_order': 7
        },
        {
            'year': 2025,
            'month': 6,
            'event_name': 'Nhận hồ sơ xét tuyển (Đợt 8)',
            'description': '17/06/2025 - 23/06/2025',
            'start_date': '2025-06-17',
            'end_date': '2025-06-23',
            'status': 'upcoming',
            'display_order': 8
        },
        {
            'year': 2025,
            'month': 6,
            'event_name': 'Nhận hồ sơ xét tuyển (Đợt 9)',
            'description': '24/06/2025 - 30/06/2025',
            'start_date': '2025-06-24',
            'end_date': '2025-06-30',
            'status': 'upcoming',
            'display_order': 9
        },
        {
            'year': 2025,
            'month': 7,
            'event_name': 'Nhận hồ sơ xét tuyển (Đợt 10)',
            'description': '01/07/2025 - 14/07/2025. Thi năng khiếu tháng 7/2025',
            'start_date': '2025-07-01',
            'end_date': '2025-07-14',
            'status': 'upcoming',
            'display_order': 10
        },
        {
            'year': 2025,
            'month': 7,
            'event_name': 'Xét tuyển ĐGNL (Đợt 11)',
            'description': '15/07/2025 - 28/07/2025',
            'start_date': '2025-07-15',
            'end_date': '2025-07-28',
            'status': 'upcoming',
            'display_order': 11
        },
        {
            'year': 2025,
            'month': 8,
            'event_name': 'Công bố kết quả xét tuyển',
            'description': 'Theo lịch BGDĐT. Tháng 08/2025. Thi năng khiếu tháng 8/2025',
            'start_date': '2025-08-01',
            'end_date': '2025-08-15',
            'status': 'upcoming',
            'display_order': 12
        }
    ]
    
    sql_statements = []
    for t in timeline_data:
        sql = f"""INSERT INTO admission_timeline (year, month, event_name, description, start_date, end_date, status, display_order, created_at, updated_at) 
VALUES ({t['year']}, {t['month']}, '{t['event_name']}', '{t['description']}', '{t['start_date']}', '{t['end_date']}', '{t['status']}', {t['display_order']}, NOW(), NOW());"""
        sql_statements.append(sql)
    
    return sql_statements

def convert_majors_from_json(json_file: str) -> List[str]:
    """Chuyển đổi ngành học từ JSON thành SQL"""
    try:
        with open(json_file, 'r', encoding='utf-8') as f:
            content = f.read()
            
            # Loại bỏ comments (dòng bắt đầu với --)
            lines = content.split('\n')
            clean_lines = []
            for line in lines:
                if not line.strip().startswith('--'):
                    clean_lines.append(line)
            clean_content = '\n'.join(clean_lines)
            
            # Parse JSON arrays (có nhiều arrays trong file)
            import re
            json_arrays = re.findall(r'\[[\s\S]*?\]', clean_content)
            
            all_majors = []
            for json_str in json_arrays:
                try:
                    majors_data = json.loads(json_str)
                    if isinstance(majors_data, list):
                        all_majors.extend(majors_data)
                except Exception as e:
                    print(f"Warning: Failed to parse JSON array: {str(e)[:100]}")
                    continue
            
            sql_statements = []
            for idx, major in enumerate(all_majors, 1):
                nganh = major.get('nganh', '').replace("'", "''")
                ma_nganh = major.get('ma_nganh', '')
                thoi_gian = major.get('thoi_gian', '4')
                to_hop = ','.join(major.get('to_hop', []))
                
                # Đoán faculty dựa vào tên ngành
                faculty = 'Khoa Đa ngành'
                if any(x in nganh for x in ['Y khoa', 'Y học', 'Răng', 'Dược', 'Điều dưỡng', 'Xét nghiệm', 'Quản lý bệnh viện']):
                    faculty = 'Khoa Y'
                elif any(x in nganh for x in ['Công nghệ', 'Kỹ thuật', 'Điện tử', 'Xây dựng', 'Ô tô']):
                    faculty = 'Khoa Kỹ thuật - Công nghệ'
                elif any(x in nganh for x in ['Kinh tế', 'Quản trị', 'Tài chính', 'Kế toán', 'Marketing']):
                    faculty = 'Khoa Kinh tế'
                elif any(x in nganh for x in ['Luật', 'Pháp']):
                    faculty = 'Khoa Luật'
                elif any(x in nganh for x in ['Thiết kế', 'Kiến trúc', 'Mỹ thuật', 'Đồ họa']):
                    faculty = 'Khoa Kiến trúc - Mỹ thuật'
                elif any(x in nganh for x in ['Ngôn ngữ', 'Anh', 'Trung', 'Hàn', 'Nhật']):
                    faculty = 'Khoa Ngoại ngữ'
                
                # Học phí dự kiến
                hoc_phi = 22000000  # Default
                if 'Y khoa' in nganh or 'Răng' in nganh:
                    hoc_phi = 35000000
                elif 'Dược' in nganh or 'Y học' in nganh:
                    hoc_phi = 28000000
                
                sql = f"""INSERT INTO majors (major_name, major_code, faculty, degree_type, duration_years, combination_codes, quota, tuition_fee, description, status, display_order, created_at, updated_at) 
VALUES ('{nganh}', '{ma_nganh}', '{faculty}', 'Cử nhân', '{thoi_gian}', '{to_hop}', 100, {hoc_phi}, NULL, 'active', {idx}, NOW(), NOW());"""
                sql_statements.append(sql)
            
            return sql_statements
            
    except Exception as e:
        print(f"Error converting majors: {e}")
        return []

def convert_admission_scores() -> List[str]:
    """Tạo điểm chuẩn dự kiến dựa trên ngưỡng đảm bảo chất lượng"""
    scores_data = [
        # Y khoa
        {'major_name': 'Y khoa', 'major_code': '7720101', 'year': 2024, 'combination': 'B00', 'score': 23.0, 'notes': 'Ngưỡng ĐBCL đầu vào'},
        {'major_name': 'Y khoa', 'major_code': '7720101', 'year': 2024, 'combination': 'D07', 'score': 23.5, 'notes': None},
        
        # Răng Hàm Mặt
        {'major_name': 'Răng - Hàm - Mặt', 'major_code': '7720501', 'year': 2024, 'combination': 'A00', 'score': 22.5, 'notes': 'Ngưỡng ĐBCL đầu vào'},
        {'major_name': 'Răng - Hàm - Mặt', 'major_code': '7720501', 'year': 2024, 'combination': 'B00', 'score': 23.0, 'notes': None},
        
        # Dược học
        {'major_name': 'Dược học', 'major_code': '7720201', 'year': 2024, 'combination': 'A00', 'score': 21.0, 'notes': 'Ngưỡng ĐBCL đầu vào'},
        {'major_name': 'Dược học', 'major_code': '7720201', 'year': 2024, 'combination': 'A01', 'score': 21.5, 'notes': None},
        {'major_name': 'Dược học', 'major_code': '7720201', 'year': 2024, 'combination': 'B00', 'score': 21.5, 'notes': None},
        
        # Điều dưỡng
        {'major_name': 'Điều dưỡng', 'major_code': '772030101', 'year': 2024, 'combination': 'A00', 'score': 19.0, 'notes': 'Ngưỡng ĐBCL đầu vào'},
        {'major_name': 'Điều dưỡng', 'major_code': '772030101', 'year': 2024, 'combination': 'B00', 'score': 19.5, 'notes': None},
        
        # Xét nghiệm
        {'major_name': 'Kỹ thuật xét nghiệm y học', 'major_code': '7720601', 'year': 2024, 'combination': 'A00', 'score': 19.0, 'notes': 'Ngưỡng ĐBCL đầu vào'},
        {'major_name': 'Kỹ thuật xét nghiệm y học', 'major_code': '7720601', 'year': 2024, 'combination': 'B00', 'score': 19.5, 'notes': None},
        
        # Công nghệ thông tin
        {'major_name': 'Công nghệ Thông tin', 'major_code': '7480201', 'year': 2024, 'combination': 'A00', 'score': 22.5, 'notes': 'Ngành hot'},
        {'major_name': 'Công nghệ Thông tin', 'major_code': '7480201', 'year': 2024, 'combination': 'A01', 'score': 23.0, 'notes': 'Tổ hợp có Anh'},
        {'major_name': 'Công nghệ Thông tin', 'major_code': '7480201', 'year': 2023, 'combination': 'A00', 'score': 22.0, 'notes': None},
        {'major_name': 'Công nghệ Thông tin', 'major_code': '7480201', 'year': 2023, 'combination': 'A01', 'score': 22.5, 'notes': None},
        
        # Quản trị kinh doanh
        {'major_name': 'Quản trị Kinh doanh', 'major_code': '7340101', 'year': 2024, 'combination': 'D01', 'score': 20.5, 'notes': 'Ngành hot'},
        {'major_name': 'Quản trị Kinh doanh', 'major_code': '7340101', 'year': 2024, 'combination': 'A01', 'score': 21.0, 'notes': None},
        {'major_name': 'Quản trị Kinh doanh', 'major_code': '7340101', 'year': 2023, 'combination': 'D01', 'score': 19.5, 'notes': None},
        {'major_name': 'Quản trị Kinh doanh', 'major_code': '7340101', 'year': 2023, 'combination': 'A01', 'score': 20.0, 'notes': None},
    ]
    
    sql_statements = []
    for s in scores_data:
        notes_sql = f"'{s['notes']}'" if s['notes'] else 'NULL'
        sql = f"""INSERT INTO admission_scores (major_name, major_code, year, combination, score, notes, created_at, updated_at) 
VALUES ('{s['major_name']}', '{s['major_code']}', {s['year']}, '{s['combination']}', {s['score']}, {notes_sql}, NOW(), NOW());"""
        sql_statements.append(sql)
    
    return sql_statements

def main():
    """Main function"""
    print("=" * 70)
    print("🔄 CONVERTING NTT DATA TO SQL")
    print("=" * 70)
    
    output_file = 'import_real_data.sql'
    
    with open(output_file, 'w', encoding='utf-8') as f:
        f.write("-- ====================================================\n")
        f.write("-- IMPORT REAL DATA FROM NTT WEBSITE\n")
        f.write("-- Generated: " + datetime.now().strftime('%Y-%m-%d %H:%M:%S') + "\n")
        f.write("-- ====================================================\n\n")
        
        f.write("USE ntt_student_support;\n\n")
        
        # Clear existing data
        f.write("-- Clear existing data\n")
        f.write("DELETE FROM admission_scores;\n")
        f.write("DELETE FROM admission_timeline;\n")
        f.write("DELETE FROM admission_methods;\n")
        f.write("DELETE FROM majors;\n\n")
        
        # Admission Methods
        f.write("-- ====================================================\n")
        f.write("-- ADMISSION METHODS (Phương thức tuyển sinh)\n")
        f.write("-- ====================================================\n\n")
        methods = convert_admission_methods()
        for sql in methods:
            f.write(sql + "\n")
        f.write(f"\n-- Inserted {len(methods)} admission methods\n\n")
        
        # Admission Timeline
        f.write("-- ====================================================\n")
        f.write("-- ADMISSION TIMELINE (Lịch trình tuyển sinh 2025)\n")
        f.write("-- ====================================================\n\n")
        timeline = convert_admission_timeline()
        for sql in timeline:
            f.write(sql + "\n")
        f.write(f"\n-- Inserted {len(timeline)} timeline events\n\n")
        
        # Majors from JSON
        f.write("-- ====================================================\n")
        f.write("-- MAJORS (Ngành học từ dữ liệu thực tế)\n")
        f.write("-- ====================================================\n\n")
        import os
        json_path = os.path.join(os.path.dirname(__file__), '..', '..', 'thuthapduleiu', 'thongtintuyensinh.json')
        majors = convert_majors_from_json(json_path)
        for sql in majors:
            f.write(sql + "\n")
        f.write(f"\n-- Inserted {len(majors)} majors\n\n")
        
        # Admission Scores
        f.write("-- ====================================================\n")
        f.write("-- ADMISSION SCORES (Điểm chuẩn 2023-2024)\n")
        f.write("-- ====================================================\n\n")
        scores = convert_admission_scores()
        for sql in scores:
            f.write(sql + "\n")
        f.write(f"\n-- Inserted {len(scores)} admission scores\n\n")
        
        f.write("-- ====================================================\n")
        f.write("-- IMPORT COMPLETED\n")
        f.write("-- ====================================================\n")
    
    print(f"\n✅ SQL file created: {output_file}")
    print("\n📊 Summary:")
    print(f"  - Admission Methods: {len(methods)} records")
    print(f"  - Timeline Events: {len(timeline)} records")
    print(f"  - Majors: {len(majors)} records")
    print(f"  - Admission Scores: {len(scores)} records")
    print("\n💡 Next step: Import to MySQL")
    print(f"   mysql -u root -p ntt_student_support < {output_file}")

if __name__ == '__main__':
    main()
