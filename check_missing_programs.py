#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Check which majors are missing program_details
"""

import mysql.connector

# Database connection
conn = mysql.connector.connect(
    host='localhost',
    user='root',
    password='',
    database='ntt_student_support',
    charset='utf8mb4'
)
cursor = conn.cursor()

# Get all active majors
cursor.execute('SELECT id, code, name FROM majors WHERE status="active" ORDER BY id')
all_majors = cursor.fetchall()

# Get existing program_details
cursor.execute('SELECT major_id FROM program_details')
existing_ids = set([r[0] for r in cursor.fetchall()])

# Find missing
missing = [m for m in all_majors if m[0] not in existing_ids]

print(f'=== TỔNG CỘNG: {len(all_majors)} NGÀNH ===')
print(f'=== ĐÃ CÓ PROGRAM_DETAILS: {len(existing_ids)} NGÀNH ===')
print(f'=== CÒN THIẾU: {len(missing)} NGÀNH ===\n')

if missing:
    print('=== DANH SÁCH NGÀNH CÒN THIẾU ===')
    for m in missing:
        print(f'ID {m[0]:3d}: {m[1]:15s} - {m[2]}')
else:
    print('✅ ĐÃ ĐẦY ĐỦ TẤT CẢ CÁC NGÀNH!')

cursor.close()
conn.close()
