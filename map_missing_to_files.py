#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Map missing majors to txt files in "New folder (7)"
"""

import os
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

# Get missing majors
cursor.execute('SELECT id, code, name FROM majors WHERE status="active" ORDER BY id')
all_majors = cursor.fetchall()

cursor.execute('SELECT major_id FROM program_details')
existing_ids = set([r[0] for r in cursor.fetchall()])

missing = [m for m in all_majors if m[0] not in existing_ids]

# Get all txt files
txt_dir = r'E:\DATT\chatbot_ui\New folder (7)'
txt_files = [f for f in os.listdir(txt_dir) if f.endswith('.txt')]

print(f'=== CÒN THIẾU: {len(missing)} NGÀNH ===')
print(f'=== CÓ: {len(txt_files)} FILE TXT ===\n')

# Try to match
print('=== MAPPING MAJORS TO FILES ===\n')

for major in missing:
    major_id, code, name = major
    
    # Simple name matching
    name_clean = name.lower().replace(' ', '').replace('-', '').replace('(', '').replace(')', '').replace('/', '')
    
    matched_file = None
    for txt_file in txt_files:
        file_clean = txt_file.lower().replace('.txt', '').replace(' ', '').replace('-', '').replace('(', '').replace(')', '').replace('/', '')
        
        # Check if file name contains major name parts
        if name_clean[:10] in file_clean or file_clean[:10] in name_clean:
            matched_file = txt_file
            break
    
    status = '✅' if matched_file else '❌'
    print(f'{status} ID {major_id:3d}: {name:50s} --> {matched_file if matched_file else "NO FILE"}')

cursor.close()
conn.close()
