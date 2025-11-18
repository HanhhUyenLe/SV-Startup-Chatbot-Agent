#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Script để cập nhật lại dữ liệu ngành học vào MySQL từ file thongtintuyensinh.json
"""

import json
import mysql.connector
from mysql.connector import Error

DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': '',
    'database': 'ntt_student_support'
}

# Mapping khối ngành sang faculty
KHOI_TO_FACULTY = {
    'Khoi suc khoe': 'Sức khỏe',
    'Khối ngành kinh tế': 'Kinh tế',
    'khối ngành công nghệ': 'Công nghệ',
    'khối xã hội và nhân văn': 'Xã hội - Nhân văn',
    'khối khoa học giáo dục': 'Khoa học Giáo dục',
    'khối ngành nghệ thuật và mỹ thuật': 'Nghệ thuật và Mỹ thuật'
}

def get_or_create_faculty(cursor, conn, faculty_name):
    """Lấy hoặc tạo mới faculty"""
    if not faculty_name:
        return None
    
    # Tìm trong database
    cursor.execute("SELECT id FROM faculties WHERE name LIKE %s", (f'%{faculty_name}%',))
    result = cursor.fetchone()
    if result:
        return result[0]
    
    # Tạo mới faculty (không dùng code vì có thể trùng)
    try:
        cursor.execute("""
            INSERT INTO faculties (name, description, status)
            VALUES (%s, %s, 'active')
        """, (faculty_name, f'Khoa/Khối {faculty_name}'))
        conn.commit()
        faculty_id = cursor.lastrowid
        print(f"   📝 Tạo khoa mới: {faculty_name} (ID: {faculty_id})")
        return faculty_id
    except Error as e:
        print(f"   ❌ Không thể tạo khoa {faculty_name}: {e}")
        return None

def extract_duration_years(duration_str):
    """Trích xuất số năm đào tạo"""
    if not duration_str:
        return 4
    
    import re
    match = re.search(r'(\d+(?:\.\d+)?)', str(duration_str))
    if match:
        return int(float(match.group(1)))
    return 4

def parse_json_file(file_path):
    """Parse file JSON và tách theo khối ngành"""
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Tách các khối
    khoi_programs = {}
    current_khoi = None
    lines = content.split('\n')
    
    i = 0
    while i < len(lines):
        line = lines[i].strip()
        
        # Tìm dòng comment khối (--Khoi...)
        if line.startswith('--'):
            current_khoi = line[2:].strip()
            khoi_programs[current_khoi] = []
            i += 1
            continue
        
        # Nếu đang trong khối, đọc JSON array
        if current_khoi and line == '[':
            json_lines = []
            bracket_count = 1
            i += 1
            
            while i < len(lines) and bracket_count > 0:
                json_lines.append(lines[i])
                bracket_count += lines[i].count('[') - lines[i].count(']')
                i += 1
            
            # Parse JSON
            json_str = '[' + '\n'.join(json_lines)
            try:
                programs = json.loads(json_str)
                khoi_programs[current_khoi] = programs
            except json.JSONDecodeError as e:
                print(f"⚠️  Lỗi parse JSON cho khối {current_khoi}: {e}")
            
            current_khoi = None
            continue
        
        i += 1
    
    return khoi_programs

def import_programs_from_json():
    """Import dữ liệu từ thongtintuyensinh.json"""
    print("="*60)
    print("CẬP NHẬT DỮ LIỆU NGÀNH HỌC TỪ thongtintuyensinh.json")
    print("="*60)
    
    # Đọc JSON
    json_file = 'New folder (7)/thongtintuyensinh.json'
    print(f"\n📖 Đọc file: {json_file}")
    
    try:
        khoi_programs = parse_json_file(json_file)
        total_programs = sum(len(progs) for progs in khoi_programs.values())
        print(f"✓ Đã đọc {total_programs} ngành từ {len(khoi_programs)} khối")
        
        for khoi_name, programs in khoi_programs.items():
            print(f"  • {khoi_name}: {len(programs)} ngành")
    
    except Exception as e:
        print(f"❌ Lỗi đọc file: {e}")
        return
    
    # Kết nối DB
    print("\n🔌 Kết nối database...")
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor()
        print("✓ Kết nối thành công!")
    except Error as e:
        print(f"❌ Lỗi kết nối: {e}")
        return
    
    try:
        # Xóa dữ liệu cũ
        print("\n🗑️  Xóa dữ liệu cũ trong bảng majors...")
        cursor.execute("DELETE FROM majors")
        conn.commit()
        print("✓ Đã xóa!")
        
        print(f"\n📥 Bắt đầu import {total_programs} ngành...\n")
        
        success = 0
        skipped = 0
        errors = 0
        
        for khoi_name, programs in khoi_programs.items():
            # Lấy tên faculty từ khối
            faculty_name = KHOI_TO_FACULTY.get(khoi_name, khoi_name)
            print(f"\n{'='*60}")
            print(f"📚 {khoi_name.upper()} -> Faculty: {faculty_name}")
            print(f"{'='*60}")
            
            # Tạo/lấy faculty_id
            faculty_id = get_or_create_faculty(cursor, conn, faculty_name)
            
            for idx, program in enumerate(programs, 1):
                try:
                    ma_nganh = program.get('ma_nganh')
                    ten_nganh = program.get('nganh')
                    
                    if not ma_nganh or not ten_nganh:
                        print(f"[{idx}] ⚠️  Bỏ qua: Thiếu mã ngành hoặc tên ngành")
                        skipped += 1
                        continue
                    
                    # Trích xuất thời gian
                    thoi_gian = program.get('thoi_gian', '4')
                    duration = extract_duration_years(thoi_gian)
                    
                    # Tổ hợp môn
                    to_hop = program.get('to_hop', [])
                    to_hop_str = ', '.join(to_hop) if to_hop else ''
                    
                    # Description từ tên ngành (lấy phần mô tả trong ngoặc hoặc sau dấu -)
                    description = ten_nganh[:500] if len(ten_nganh) > 50 else f"Ngành {ten_nganh}"
                    
                    # Insert major
                    cursor.execute("""
                        INSERT INTO majors 
                        (code, name, faculty_id, description, duration, degree_type, status)
                        VALUES (%s, %s, %s, %s, %s, 'bachelor', 'active')
                    """, (
                        ma_nganh,
                        ten_nganh,
                        faculty_id,
                        description,
                        duration
                    ))
                    
                    conn.commit()
                    success += 1
                    
                    print(f"[{idx}] ✓ {ten_nganh[:60]}")
                    print(f"      Code: {ma_nganh} | Duration: {duration} năm | Tổ hợp: {to_hop_str[:50]}")
                    
                except Error as e:
                    errors += 1
                    print(f"[{idx}] ✗ Lỗi: {program.get('nganh', 'N/A')[:50]}")
                    print(f"      Error: {e}")
                    conn.rollback()
        
        # Thống kê
        print("\n" + "="*60)
        print("📊 KẾT QUẢ IMPORT")
        print("="*60)
        print(f"✅ Thành công: {success}/{total_programs}")
        print(f"⚠️  Bỏ qua: {skipped}/{total_programs}")
        print(f"❌ Lỗi: {errors}/{total_programs}")
        
        # Thống kê database
        cursor.execute("SELECT COUNT(*) FROM majors")
        total_majors = cursor.fetchone()[0]
        print(f"\n📚 Tổng số ngành trong DB: {total_majors}")
        
        cursor.execute("""
            SELECT f.name, COUNT(m.id) as count
            FROM faculties f
            LEFT JOIN majors m ON f.id = m.faculty_id
            GROUP BY f.id, f.name
            HAVING count > 0
            ORDER BY count DESC
        """)
        print("\n🎓 Thống kê theo khoa:")
        for faculty_name, count in cursor.fetchall():
            print(f"   • {faculty_name}: {count} ngành")
        
        print("\n✅ HOÀN THÀNH!")
        
    except Exception as e:
        print(f"\n❌ Lỗi: {e}")
        import traceback
        traceback.print_exc()
        conn.rollback()
    finally:
        cursor.close()
        conn.close()
        print("\n🔌 Đã đóng kết nối database")

if __name__ == "__main__":
    import_programs_from_json()
