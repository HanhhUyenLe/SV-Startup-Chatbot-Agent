#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Import ALL missing 30 majors into program_details table
Reads from txt files in "New folder (7)"
"""

import os
import re
import mysql.connector
import json
from datetime import datetime

# Database connection
conn = mysql.connector.connect(
    host='localhost',
    user='root',
    password='',
    database='ntt_student_support',
    charset='utf8mb4'
)
cursor = conn.cursor()

txt_dir = r'E:\DATT\chatbot_ui\New folder (7)'

# Mapping: major_id -> txt_file
mappings = {
    52: 'Quản trị kinh doanh (Kinh doanh quốc tế) - Chuẩn quốc tế.txt',
    53: 'Quản trị kinh doanh Dược mỹ phẩm và Thực phẩm.txt',
    54: None,  # NO FILE - will use default
    55: 'Quản trị kinh doanh - Chuẩn quốc tế (Quản trị doanh nghiệp và công nghệ).txt',
    56: 'Quản trị nhân lực.txt',
    58: 'marketing.txt',
    59: 'Kinh doanh quốc tế.txt',
    60: 'Thương mại điện tử.txt',
    61: 'Thương mại điện tử - Chuẩn quốc tế.txt',
    64: 'Kế Toán (Kế toán tài chính) - Chuẩn quốc tế.txt',
    67: 'Luật kinh tế - Chuẩn quốc tế.txt',
    68: 'Kinh tế số.txt',
    74: 'Công nghệ thông tin (Kỹ thuật phần mềm)- Chuẩn quốc tế.txt',
    79: 'Khoa học vật liệu (Vật liệu tiên tiến và Công nghệ nano).txt',
    81: 'Tự động hóa.txt',
    82: None,  # NO FILE - will use default
    87: 'Tâm lý học.txt',
    88: 'Đông phương học.txt',
    89: 'Truyền thông đa phương tiện.txt',
    90: 'Quan hệ công chúng.txt',
    93: 'Quản trị khách sạn - Chuẩn quốc tế.txt',
    94: 'Quản trị Nhà hàng và Dịch vụ ăn uống.txt',
    96: 'Thanh nhạc.txt',
    98: 'Diễn viên kịch, điện ảnh - truyền hình.txt',
    99: 'Thiết kế đồ họa.txt',
    100: 'Thiết kế thời trang.txt',
    102: 'y.txt',  # Y khoa
    103: 'Y học dự phòng.txt',
    110: 'yhoccotruyen.txt',
    111: 'Thú y.txt'
}

def extract_info_from_txt(file_path):
    """Extract program information from txt file"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Extract data
        data = {
            'introduction': '',
            'program_description': '',
            'career_opportunities': '',
            'learning_environment': '',
            'admission_methods': '',
            'images': [],
            'videos': [],
            'specializations': []
        }
        
        # Extract images
        image_pattern = r'https?://[^\s<>"]+?\.(jpg|png|jpeg|gif)'
        data['images'] = list(set(re.findall(image_pattern, content, re.IGNORECASE)))[:10]
        
        # Extract basic info
        lines = content.split('\n')
        current_section = None
        section_content = []
        
        for line in lines:
            line = line.strip()
            
            # Detect sections
            if any(keyword in line.lower() for keyword in ['giới thiệu', 'tổng quan', 'là ngành']):
                if current_section and section_content:
                    data[current_section] = '\n'.join(section_content).strip()
                current_section = 'introduction'
                section_content = []
            elif any(keyword in line.lower() for keyword in ['chương trình', 'nội dung', 'kiến thức']):
                if current_section and section_content:
                    data[current_section] = '\n'.join(section_content).strip()
                current_section = 'program_description'
                section_content = []
            elif any(keyword in line.lower() for keyword in ['cơ hội', 'nghề nghiệp', 'việc làm']):
                if current_section and section_content:
                    data[current_section] = '\n'.join(section_content).strip()
                current_section = 'career_opportunities'
                section_content = []
            elif any(keyword in line.lower() for keyword in ['môi trường', 'cơ sở', 'trang thiết bị']):
                if current_section and section_content:
                    data[current_section] = '\n'.join(section_content).strip()
                current_section = 'learning_environment'
                section_content = []
            elif any(keyword in line.lower() for keyword in ['xét tuyển', 'phương thức', 'tuyển sinh']):
                if current_section and section_content:
                    data[current_section] = '\n'.join(section_content).strip()
                current_section = 'admission_methods'
                section_content = []
            elif line and not line.startswith('http') and not line.startswith('ic-'):
                if current_section:
                    section_content.append(line)
        
        # Save last section
        if current_section and section_content:
            data[current_section] = '\n'.join(section_content).strip()
        
        # Extract metadata
        data['faculty_name'] = ''
        data['faculty_phone'] = ''
        data['faculty_website'] = ''
        data['degree_type'] = 'Cử nhân'
        data['duration'] = '4 năm'
        data['campus_location'] = 'Q4'
        data['tuition_fee'] = ''
        
        # Extract from content
        if 'Khoa ' in content:
            faculty_match = re.search(r'Khoa ([^\n]+)', content)
            if faculty_match:
                data['faculty_name'] = 'Khoa ' + faculty_match.group(1).strip()
        
        phone_match = re.search(r'(\d{10})', content)
        if phone_match:
            data['faculty_phone'] = phone_match.group(1)
        
        website_match = re.search(r'(https?://[a-z]+\.ntt\.edu\.vn)', content)
        if website_match:
            data['faculty_website'] = website_match.group(1)
        
        degree_match = re.search(r'(Bằng|Văn bằng)\s*:\s*([^\n]+)', content)
        if degree_match:
            data['degree_type'] = degree_match.group(2).strip()
        
        duration_match = re.search(r'(Thời gian|đào tạo)\s*:\s*(\d+\s*năm)', content, re.IGNORECASE)
        if duration_match:
            data['duration'] = duration_match.group(2).strip()
        
        tuition_match = re.search(r'Học phí[^\d]*:([^\n]+)', content, re.IGNORECASE)
        if tuition_match:
            data['tuition_fee'] = tuition_match.group(1).strip()
        
        return data
        
    except Exception as e:
        print(f'   ⚠️  Error reading file: {e}')
        return None

def create_default_data(major_id, major_code, major_name):
    """Create default data for majors without txt file"""
    return {
        'faculty_name': '',
        'faculty_phone': '',
        'faculty_website': '',
        'degree_type': 'Cử nhân',
        'duration': '4 năm',
        'campus_location': 'Q4',
        'tuition_fee': '',
        'introduction': f'Ngành {major_name} là một trong những ngành đào tạo tại Đại học Nguyễn Tất Thành.',
        'program_description': f'Chương trình đào tạo ngành {major_name} được thiết kế theo chuẩn quốc tế, đáp ứng nhu cầu thị trường lao động.',
        'specializations': [],
        'career_opportunities': 'Sinh viên tốt nghiệp có thể làm việc tại các doanh nghiệp, tổ chức trong và ngoài nước.',
        'learning_environment': 'Môi trường học tập hiện đại với đội ngũ giảng viên giàu kinh nghiệm.',
        'images': [],
        'videos': [],
        'admission_methods': 'Xét tuyển theo học bạ THPT, kết quả thi tốt nghiệp THPT, hoặc đánh giá năng lực.',
        'admission_criteria': 'Theo quy định của Bộ Giáo dục và Đào tạo'
    }

# Get all missing majors
cursor.execute('''
    SELECT m.id, m.code, m.name, f.name as faculty_name
    FROM majors m
    LEFT JOIN faculties f ON m.faculty_id = f.id
    WHERE m.status="active" AND m.id NOT IN (SELECT major_id FROM program_details)
    ORDER BY m.id
''')
missing_majors = cursor.fetchall()

print(f'\n=== IMPORTING {len(missing_majors)} MISSING MAJORS ===\n')

success_count = 0
skip_count = 0
error_count = 0

for major in missing_majors:
    major_id, major_code, major_name, faculty_name = major
    
    print(f'Processing ID {major_id}: {major_name}...')
    
    # Check if already exists
    cursor.execute('SELECT id FROM program_details WHERE major_id = %s', (major_id,))
    if cursor.fetchone():
        print(f'  ⏭️  Already exists, skipping')
        skip_count += 1
        continue
    
    # Get data from file or default
    txt_file = mappings.get(major_id)
    
    if txt_file and os.path.exists(os.path.join(txt_dir, txt_file)):
        print(f'  📄 Reading from: {txt_file}')
        data = extract_info_from_txt(os.path.join(txt_dir, txt_file))
        
        if not data:
            print(f'  ⚠️  Failed to extract data, using default')
            data = create_default_data(major_id, major_code, major_name)
    else:
        print(f'  📝 No file found, using default data')
        data = create_default_data(major_id, major_code, major_name)
    
    # Override with major info
    if not data.get('faculty_name'):
        data['faculty_name'] = faculty_name or 'Đại học Nguyễn Tất Thành'
    
    # Prepare for insert
    try:
        insert_query = '''
        INSERT INTO program_details (
            major_id, major_code, major_name, faculty_name, faculty_phone, faculty_website,
            degree_type, duration, campus_location, tuition_fee,
            introduction, program_description, specializations, career_opportunities,
            learning_environment, images, videos, admission_methods, admission_criteria,
            views_count, status
        ) VALUES (
            %s, %s, %s, %s, %s, %s,
            %s, %s, %s, %s,
            %s, %s, %s, %s,
            %s, %s, %s, %s, %s,
            0, 'active'
        )
        '''
        
        cursor.execute(insert_query, (
            major_id,
            major_code,
            major_name,
            data.get('faculty_name', ''),
            data.get('faculty_phone', ''),
            data.get('faculty_website', ''),
            data.get('degree_type', 'Cử nhân'),
            data.get('duration', '4 năm'),
            data.get('campus_location', 'Q4'),
            data.get('tuition_fee', ''),
            data.get('introduction', '')[:5000],  # Limit length
            data.get('program_description', '')[:5000],
            json.dumps(data.get('specializations', []), ensure_ascii=False),
            data.get('career_opportunities', '')[:5000],
            data.get('learning_environment', '')[:5000],
            json.dumps(data.get('images', []), ensure_ascii=False),
            json.dumps(data.get('videos', []), ensure_ascii=False),
            data.get('admission_methods', '')[:3000],
            data.get('admission_criteria', '')[:3000]
        ))
        
        conn.commit()
        print(f'  ✅ Successfully imported!')
        success_count += 1
        
    except Exception as e:
        print(f'  ❌ Error: {e}')
        error_count += 1
        conn.rollback()

cursor.close()
conn.close()

print(f'\n=== IMPORT SUMMARY ===')
print(f'✅ Success: {success_count}')
print(f'⏭️  Skipped: {skip_count}')
print(f'❌ Errors: {error_count}')
print(f'Total: {success_count + skip_count + error_count}/{len(missing_majors)}')
