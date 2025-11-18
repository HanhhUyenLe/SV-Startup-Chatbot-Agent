#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Extract và import dữ liệu chi tiết ngành học từ các file txt vào bảng program_details
"""

import os
import re
import json
import mysql.connector
from mysql.connector import Error

DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': '',
    'database': 'ntt_student_support'
}

# Mapping tên file -> mã ngành (từ database)
FILE_TO_CODE_MAPPING = {
    'Công nghệ thông tin.txt': '7480201',
    'duochoc.txt': '7720201',
    'Kỹ thuật phần mềm.txt': '7480103',
    'Mạng máy tính và Truyền thông dữ liệu.txt': '7480102',
    'Trí tuệ nhân tạo.txt': '7480107',
    'Khoa học dữ liệu.txt': '7460108',
    'Công nghệ thông tin - Chuẩn quốc tế (Công nghệ và Đổi mới sáng tạo).txt': '7480201_CNST',
    'Công nghệ thông tin và dữ liệu Tài nguyên môi trường': '7480201_DLMT',
    'Quản trị kinh doanh.txt': '7340101',
    'marketing.txt': '7340115',
    'Kế toán.txt': '7340301',
    'Tài chính - Ngân hàng.txt': '7340201',
    'luat.txt': '7380101',
    'Luật kinh tế.txt': '7380107',
    'Ngôn ngữ Anh.txt': '7220201',
    'Ngôn ngữ Trung Quốc.txt': '7220204',
    'Du lịch.txt': '7810101',
    'Quản trị khách sạn.txt': '7810201',
    'Điều dưỡng.txt': '772030101',
    'ranghammat.txt': '7720501',
    'Kỹ thuật xét nghiệm y học.txt': '7720601',
    'Quản lý bệnh viện.txt': '7720802',
    'Kỹ thuật Phục hồi chức năng.txt': '7720603',
    'Công nghệ sinh học.txt': '7420201',
    'Khoa học y sinh.txt': '7420204',
    'Công nghệ thực phẩm.txt': '7540101',
    'Công nghệ kỹ thuật Hóa học.txt': '7510401',
    'Logistics và Quản lý chuỗi cung ứng.txt': '7510605',
    'Kỹ thuật điện, điện tử.txt': '751030101',
    'Cơ điện tử.txt': '751020301',
    'Robot và trí tuệ nhân tạo.txt': '751020302',
    'Công nghệ kỹ thuật ô tô.txt': '751020501',
    'Kiến trúc.txt': '7580101',
    'Kỹ thuật xây dựng.txt': '7580201',
    'Công nghệ Giáo dục.txt': '7140103',
    'Piano.txt': '7210208',
    'Biên đạo múa.txt': '7210243',
}

def extract_text_between(content, start_marker, end_marker=None):
    """Trích xuất text giữa 2 marker"""
    try:
        start_idx = content.find(start_marker)
        if start_idx == -1:
            return None
        
        start_idx += len(start_marker)
        
        if end_marker:
            end_idx = content.find(end_marker, start_idx)
            if end_idx == -1:
                return content[start_idx:].strip()
            return content[start_idx:end_idx].strip()
        
        return content[start_idx:].strip()
    except:
        return None

def extract_field(content, field_name):
    """Trích xuất giá trị của một field"""
    pattern = f"{field_name}\\s*[:]\\s*([^\n]+)"
    match = re.search(pattern, content)
    if match:
        return match.group(1).strip()
    return None

def parse_program_file(file_path):
    """Parse file txt và trích xuất thông tin ngành học"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        data = {}
        
        # Tên khoa
        faculty_match = re.search(r'Khoa\s+([^\n]+)', content)
        if faculty_match:
            data['faculty_name'] = faculty_match.group(0).strip()
        
        # Tên ngành (dòng sau tên khoa)
        major_lines = content.split('\n')
        for i, line in enumerate(major_lines):
            if line.startswith('Khoa ') and i + 1 < len(major_lines):
                next_line = major_lines[i + 1].strip()
                if next_line and len(next_line) > 3:
                    data['major_name'] = next_line
                    break
        
        # Thông tin liên hệ
        data['faculty_phone'] = extract_field(content, 'ic-21.png')
        
        website_match = re.search(r'(http[s]?://[^\s]+)', content)
        if website_match:
            data['faculty_website'] = website_match.group(1).strip()
        
        # Thông tin cơ bản
        data['major_code'] = extract_field(content, 'Mã ngành')
        data['degree_type'] = extract_field(content, 'Văn bằng')
        data['duration'] = extract_field(content, 'Thời gian đào tạo')
        data['campus_location'] = extract_field(content, 'Địa điểm học')
        data['tuition_fee'] = extract_field(content, 'Học phí trung bình')
        
        # Giới thiệu chung
        intro_start = content.find('Giới thiệu')
        if intro_start != -1:
            intro_section = content[intro_start:intro_start+2000]
            # Lấy đoạn text sau "Giới thiệu chung" đến section tiếp theo
            intro_match = re.search(r'Giới thiệu[^\n]*\n+(.*?)(?=\n\n[A-Z]|\nChương trình|\n\n\n)', intro_section, re.DOTALL)
            if intro_match:
                data['introduction'] = intro_match.group(1).strip()
        
        # Chương trình đào tạo
        program_start = content.find('Chương trình đào tạo')
        if program_start != -1:
            program_section = content[program_start:program_start+3000]
            program_match = re.search(r'Chương trình đào tạo[^\n]*\n+(.*?)(?=Cơ hội nghề nghiệp|Môi trường học tập|\n\n\n)', program_section, re.DOTALL)
            if program_match:
                data['program_description'] = program_match.group(1).strip()
        
        # Các chuyên ngành (parse thành JSON array)
        specializations = []
        spec_patterns = [
            r'\.\s*([A-ZÀÁẢÃẠĂẰẮẲẴẶÂẦẤẨẪẬÈÉẺẼẸÊỀẾỂỄỆÌÍỈĨỊÒÓỎÕỌÔỒỐỔỖỘƠỜỚỞỠỢÙÚỦŨỤƯỪỨỬỮỰỲÝỶỸỴĐ\s]+)[:\n]',
            r'\d+\.\s*([A-ZÀÁẢÃẠĂẰẮẲẴẶÂẦẤẨẪẬÈÉẺẼẸÊỀẾỂỄỆÌÍỈĨỊÒÓỎÕỌÔỒỐỔỖỘƠỜỚỞỠỢÙÚỦŨỤƯỪỨỬỮỰỲÝỶỸỴĐ\s]+)[:\n]'
        ]
        
        for pattern in spec_patterns:
            matches = re.findall(pattern, content)
            for match in matches:
                spec_name = match.strip()
                if 5 < len(spec_name) < 100 and spec_name not in specializations:
                    specializations.append(spec_name)
        
        if specializations:
            data['specializations'] = json.dumps(specializations, ensure_ascii=False)
        
        # Cơ hội nghề nghiệp
        career_start = content.find('Cơ hội nghề nghiệp')
        if career_start != -1:
            career_section = content[career_start:career_start+1500]
            career_match = re.search(r'Cơ hội nghề nghiệp[^\n]*\n+(.*?)(?=Môi trường học tập|Phương thức xét tuyển|\n\n\n)', career_section, re.DOTALL)
            if career_match:
                data['career_opportunities'] = career_match.group(1).strip()
        
        # Môi trường học tập
        env_start = content.find('Môi trường học tập')
        if env_start != -1:
            env_section = content[env_start:env_start+1000]
            env_match = re.search(r'Môi trường học tập[^\n]*\n+(.*?)(?=Phương thức xét tuyển|ic-26|\n\n\n)', env_section, re.DOTALL)
            if env_match:
                data['learning_environment'] = env_match.group(1).strip()
        
        # Hình ảnh (tìm các URL hình ảnh)
        images = re.findall(r'https?://[^\s]+\.(?:jpg|jpeg|png|gif)', content)
        if images:
            data['images'] = json.dumps(images[:10], ensure_ascii=False)  # Lấy tối đa 10 ảnh
        
        # Phương thức xét tuyển
        admission_start = content.find('Phương thức xét tuyển')
        if admission_start != -1:
            admission_section = content[admission_start:admission_start+800]
            data['admission_methods'] = admission_section[:500]
        
        return data
        
    except Exception as e:
        print(f"❌ Lỗi parse file {file_path}: {e}")
        return None

def import_program_details():
    """Import dữ liệu chi tiết ngành học"""
    print("="*60)
    print("IMPORT DỮ LIỆU CHI TIẾT NGÀNH HỌC")
    print("="*60)
    
    folder_path = 'New folder (7)'
    
    if not os.path.exists(folder_path):
        print(f"❌ Không tìm thấy folder: {folder_path}")
        return
    
    # Kết nối database
    print("\n🔌 Kết nối database...")
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor(dictionary=True)
        print("✓ Kết nối thành công!")
    except Error as e:
        print(f"❌ Lỗi kết nối: {e}")
        return
    
    try:
        # Lấy danh sách majors từ database
        cursor.execute("SELECT id, code, name FROM majors")
        majors = {row['code']: row for row in cursor.fetchall()}
        
        print(f"\n📚 Có {len(majors)} ngành trong database")
        print(f"📁 Có {len(FILE_TO_CODE_MAPPING)} file txt để parse\n")
        
        success = 0
        skipped = 0
        errors = 0
        
        for filename, major_code in FILE_TO_CODE_MAPPING.items():
            file_path = os.path.join(folder_path, filename)
            
            if not os.path.exists(file_path):
                print(f"⚠️  Bỏ qua: {filename} (file không tồn tại)")
                skipped += 1
                continue
            
            # Kiểm tra major_code có trong database không
            if major_code not in majors:
                print(f"⚠️  Bỏ qua: {filename} (mã ngành {major_code} không tồn tại trong DB)")
                skipped += 1
                continue
            
            major = majors[major_code]
            
            # Parse file
            print(f"📖 Đang parse: {filename}")
            data = parse_program_file(file_path)
            
            if not data:
                print(f"   ❌ Không parse được dữ liệu")
                errors += 1
                continue
            
            # Kiểm tra đã tồn tại chưa
            cursor.execute("SELECT id FROM program_details WHERE major_code = %s", (major_code,))
            existing = cursor.fetchone()
            
            if existing:
                print(f"   ⚠️  Đã tồn tại, bỏ qua")
                skipped += 1
                continue
            
            # Insert vào database
            try:
                insert_sql = """
                    INSERT INTO program_details 
                    (major_id, major_code, major_name, faculty_name, faculty_phone, 
                     faculty_website, degree_type, duration, campus_location, tuition_fee,
                     introduction, program_description, specializations, career_opportunities,
                     learning_environment, images, admission_methods, status)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, 'active')
                """
                
                cursor.execute(insert_sql, (
                    major['id'],
                    major_code,
                    data.get('major_name') or major['name'],
                    data.get('faculty_name'),
                    data.get('faculty_phone'),
                    data.get('faculty_website'),
                    data.get('degree_type'),
                    data.get('duration'),
                    data.get('campus_location'),
                    data.get('tuition_fee'),
                    data.get('introduction'),
                    data.get('program_description'),
                    data.get('specializations'),
                    data.get('career_opportunities'),
                    data.get('learning_environment'),
                    data.get('images'),
                    data.get('admission_methods')
                ))
                
                conn.commit()
                success += 1
                print(f"   ✓ Import thành công: {major['name']}")
                
            except Error as e:
                errors += 1
                print(f"   ❌ Lỗi insert: {e}")
                conn.rollback()
        
        # Thống kê
        print("\n" + "="*60)
        print("📊 KẾT QUẢ IMPORT")
        print("="*60)
        print(f"✅ Thành công: {success}/{len(FILE_TO_CODE_MAPPING)}")
        print(f"⚠️  Bỏ qua: {skipped}/{len(FILE_TO_CODE_MAPPING)}")
        print(f"❌ Lỗi: {errors}/{len(FILE_TO_CODE_MAPPING)}")
        
        cursor.execute("SELECT COUNT(*) as total FROM program_details")
        total = cursor.fetchone()['total']
        print(f"\n📚 Tổng số program_details trong DB: {total}")
        
        print("\n✅ HOÀN THÀNH!")
        
    except Exception as e:
        print(f"\n❌ Lỗi: {e}")
        import traceback
        traceback.print_exc()
        conn.rollback()
    finally:
        cursor.close()
        conn.close()

if __name__ == "__main__":
    import_program_details()
