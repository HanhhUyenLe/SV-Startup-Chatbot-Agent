#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Kiểm tra cấu trúc bảng faculties và dữ liệu hiện tại
"""

import mysql.connector
from mysql.connector import Error

DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': '',
    'database': 'ntt_student_support'
}

try:
    conn = mysql.connector.connect(**DB_CONFIG)
    cursor = conn.cursor()
    
    print("="*60)
    print("CẤU TRÚC BẢNG FACULTIES")
    print("="*60)
    
    cursor.execute("DESCRIBE faculties")
    columns = cursor.fetchall()
    print("\nCác cột:")
    for col in columns:
        print(f"  • {col[0]}: {col[1]} {col[2]} {col[3]}")
    
    print("\n" + "="*60)
    print("DỮ LIỆU HIỆN TẠI TRONG FACULTIES")
    print("="*60)
    
    cursor.execute("SELECT id, code, name, status FROM faculties")
    faculties = cursor.fetchall()
    
    if faculties:
        print(f"\nCó {len(faculties)} khoa:")
        for f in faculties:
            print(f"  ID: {f[0]} | Code: '{f[1]}' | Name: {f[2]} | Status: {f[3]}")
    else:
        print("\nKhông có khoa nào trong database")
    
    cursor.close()
    conn.close()
    
except Error as e:
    print(f"Lỗi: {e}")
