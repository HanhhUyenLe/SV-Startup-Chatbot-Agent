#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Script import 10 ngành khối Sức khỏe vào database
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

# 10 ngành khối Sức khỏe từ thongtintuyensinh.json
HEALTH_PROGRAMS = [
    {
        "stt": 1,
        "nganh": "Y khoa",
        "ma_nganh": "7720101",
        "thoi_gian": "6",
        "to_hop": ["B00", "D07", "B08"]
    },
    {
        "stt": 2,
        "nganh": "Y học dự phòng",
        "ma_nganh": "7720110",
        "thoi_gian": "6",
        "to_hop": ["B00", "D07", "B08"]
    },
    {
        "stt": 3,
        "nganh": "Răng - Hàm - Mặt",
        "ma_nganh": "7720501",
        "thoi_gian": "6",
        "to_hop": ["A00", "B00", "B08", "D07"]
    },
    {
        "stt": 4,
        "nganh": "Dược học (Quản lý và cung ứng thuốc / Sản xuất và phát triển thuốc / Dược lâm sàng)",
        "ma_nganh": "7720201",
        "thoi_gian": "5 - 5.5",
        "to_hop": ["A00", "A01", "B00", "D07"]
    },
    {
        "stt": 5,
        "nganh": "Điều dưỡng (Điều dưỡng đa khoa / Hộ sinh / Gây mê hồi sức / Răng Hàm Mặt)",
        "ma_nganh": "772030101",
        "thoi_gian": "4",
        "to_hop": ["A00", "A01", "B00", "D07"]
    },
    {
        "stt": 6,
        "nganh": "Kỹ thuật xét nghiệm y học",
        "ma_nganh": "7720601",
        "thoi_gian": "4 - 4.5",
        "to_hop": ["A00", "B00", "B08", "D07"]
    },
    {
        "stt": 7,
        "nganh": "Quản lý bệnh viện (Quản trị bệnh viện / Thư ký y khoa / Công tác xã hội bệnh viện / Marketing bệnh viện / Quản lý chất lượng bệnh viện)",
        "ma_nganh": "7720802",
        "thoi_gian": "3 - 4",
        "to_hop": ["B00", "C00", "C04", "D01"]
    },
    {
        "stt": 8,
        "nganh": "Kỹ thuật Phục hồi chức năng",
        "ma_nganh": "7720603",
        "thoi_gian": "4",
        "to_hop": ["A00", "A01", "B00", "D07"]
    },
    {
        "stt": 9,
        "nganh": "Y học cổ truyền",
        "ma_nganh": "7720115",
        "thoi_gian": "6",
        "to_hop": ["A00", "A01", "B00", "D07"]
    },
    {
        "stt": 10,
        "nganh": "Thú y (Bệnh học Động vật / Dược Thú y / Thú y thủy sản / Thú cưng)",
        "ma_nganh": "7640101",
        "thoi_gian": "4.5",
        "to_hop": ["A00", "B00", "B08", "D07"]
    }
]

def get_or_create_faculty(cursor, conn, faculty_name):
    """Lấy hoặc tạo mới faculty Sức khỏe"""
    # Tìm trong database
    cursor.execute("SELECT id FROM faculties WHERE name LIKE %s", (f'%{faculty_name}%',))
    result = cursor.fetchone()
    if result:
        print(f"   ✓ Tìm thấy khoa: {faculty_name} (ID: {result[0]})")
        return result[0]
    
    # Tạo code từ tên faculty (bỏ dấu, viết tắt)
    import re
    # Lấy chữ cái đầu của mỗi từ
    words = faculty_name.split()
    code = ''.join([w[0].upper() for w in words[:3]]) if words else 'FAC'
    
    # Nếu code rỗng hoặc quá ngắn, dùng phần đầu tên
    if not code or len(code) < 2:
        code = faculty_name[:3].upper()
    
    # Đảm bảo code unique bằng cách thêm số nếu cần
    base_code = code
    counter = 1
    while True:
        try:
            cursor.execute("""
                INSERT INTO faculties (name, code, description, status)
                VALUES (%s, %s, %s, 'active')
            """, (faculty_name, code, f'Khoa/Khối {faculty_name}'))
            conn.commit()
            faculty_id = cursor.lastrowid
            print(f"   📝 Tạo khoa mới: {faculty_name} (ID: {faculty_id}, Code: {code})")
            return faculty_id
        except Error as e:
            if 'Duplicate entry' in str(e) and counter < 100:
                code = f"{base_code}{counter}"
                counter += 1
            else:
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

def import_health_programs():
    """Import 10 ngành khối Sức khỏe"""
    print("="*60)
    print("IMPORT 10 NGÀNH KHỐI SỨC KHỎE")
    print("="*60)
    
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
        print(f"\n📥 Bắt đầu import {len(HEALTH_PROGRAMS)} ngành khối Sức khỏe...\n")
        
        # Tạo/lấy faculty Sức khỏe
        faculty_name = "Sức khỏe"
        faculty_id = get_or_create_faculty(cursor, conn, faculty_name)
        
        if not faculty_id:
            print("❌ Không thể tạo/lấy faculty Sức khỏe")
            return
        
        print(f"\n{'='*60}")
        print(f"📚 KHỐI SỨC KHỎE -> Faculty: {faculty_name} (ID: {faculty_id})")
        print(f"{'='*60}\n")
        
        success = 0
        skipped = 0
        errors = 0
        
        for idx, program in enumerate(HEALTH_PROGRAMS, 1):
            try:
                ma_nganh = program.get('ma_nganh')
                ten_nganh = program.get('nganh')
                
                if not ma_nganh or not ten_nganh:
                    print(f"[{idx}] ⚠️  Bỏ qua: Thiếu mã ngành hoặc tên ngành")
                    skipped += 1
                    continue
                
                # Kiểm tra trùng mã ngành
                cursor.execute("SELECT id FROM majors WHERE code = %s", (ma_nganh,))
                if cursor.fetchone():
                    print(f"[{idx}] ⚠️  Bỏ qua (đã tồn tại): {ten_nganh[:50]}")
                    print(f"      Code: {ma_nganh}")
                    skipped += 1
                    continue
                
                # Trích xuất thời gian
                thoi_gian = program.get('thoi_gian', '4')
                duration = extract_duration_years(thoi_gian)
                
                # Tổ hợp môn
                to_hop = program.get('to_hop', [])
                to_hop_str = ', '.join(to_hop) if to_hop else ''
                
                # Description từ tên ngành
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
                
                print(f"[{idx}] ✓ {ten_nganh[:70]}")
                print(f"      Code: {ma_nganh} | Duration: {duration} năm | Tổ hợp: {to_hop_str}")
                
            except Error as e:
                errors += 1
                print(f"[{idx}] ✗ Lỗi: {program.get('nganh', 'N/A')[:50]}")
                print(f"      Error: {e}")
                conn.rollback()
        
        # Thống kê
        print("\n" + "="*60)
        print("📊 KẾT QUẢ IMPORT KHỐI SỨC KHỎE")
        print("="*60)
        print(f"✅ Thành công: {success}/{len(HEALTH_PROGRAMS)}")
        print(f"⚠️  Bỏ qua: {skipped}/{len(HEALTH_PROGRAMS)}")
        print(f"❌ Lỗi: {errors}/{len(HEALTH_PROGRAMS)}")
        
        # Thống kê tổng database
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
    import_health_programs()
