"""
Extract major descriptions from txt files and generate SQL updates
Reads all .txt files from 'New folder (7)' and creates UPDATE statements for majors table
"""

import os
import re
import json
import mysql.connector
from pathlib import Path

# Path to txt files
TXT_FOLDER = Path(r"E:\DATT\chatbot_ui\New folder (7)")
OUTPUT_SQL = Path(__file__).parent / "update_major_descriptions.sql"

# Connect to database to get existing majors
def get_existing_majors():
    """Get all majors from database with id, code, name"""
    try:
        conn = mysql.connector.connect(
            host='localhost',
            user='root',
            password='',
            database='ntt_student_support',
            charset='utf8mb4',
            collation='utf8mb4_unicode_ci'
        )
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT id, code, name FROM majors")
        majors = cursor.fetchall()
        cursor.close()
        conn.close()
        return majors
    except Exception as e:
        print(f"❌ Database error: {e}")
        return []

def clean_text(text):
    """Clean and normalize text"""
    # Remove extra whitespace
    text = re.sub(r'\s+', ' ', text)
    # Remove special characters that might break SQL
    text = text.strip()
    return text

def extract_description_from_file(file_path):
    """Read txt file and extract description"""
    try:
        # Try different encodings
        encodings = ['utf-8', 'utf-8-sig', 'cp1252', 'latin1']
        content = None
        
        for encoding in encodings:
            try:
                with open(file_path, 'r', encoding=encoding) as f:
                    content = f.read()
                break
            except UnicodeDecodeError:
                continue
        
        if not content:
            print(f"⚠️  Could not read file: {file_path.name}")
            return None
        
        # Clean content
        content = clean_text(content)
        
        # Remove file name from content if it appears at the start
        file_name = file_path.stem
        if content.startswith(file_name):
            content = content[len(file_name):].strip()
        
        # Limit length to 1000 characters for database TEXT field
        if len(content) > 1000:
            content = content[:997] + "..."
        
        return content
        
    except Exception as e:
        print(f"❌ Error reading {file_path.name}: {e}")
        return None

def normalize_name(name):
    """Normalize name for matching"""
    # Remove common suffixes and prefixes
    name = name.lower().strip()
    
    # Remove common variations
    name = re.sub(r'\s*-\s*chuẩn quốc tế.*', '', name)
    name = re.sub(r'\s*\(.*?\)', '', name)  # Remove parentheses content
    name = re.sub(r'\s+', ' ', name)
    
    return name.strip()

def match_file_to_major(file_name, majors):
    """Match txt file name to major in database"""
    # Normalize file name (remove .txt)
    file_name_normalized = normalize_name(file_name.replace('.txt', ''))
    
    # Try exact match first
    for major in majors:
        major_name_normalized = normalize_name(major['name'])
        if file_name_normalized == major_name_normalized:
            return major
    
    # Try partial match (file name contains major name or vice versa)
    for major in majors:
        major_name_normalized = normalize_name(major['name'])
        if file_name_normalized in major_name_normalized or major_name_normalized in file_name_normalized:
            return major
    
    # Try matching by keywords
    keywords = file_name_normalized.split()
    for major in majors:
        major_name_normalized = normalize_name(major['name'])
        major_keywords = major_name_normalized.split()
        
        # If at least 50% keywords match
        matching = sum(1 for k in keywords if k in major_keywords)
        if matching >= len(keywords) * 0.5:
            return major
    
    return None

def generate_sql_updates():
    """Main function to generate SQL updates"""
    print("🚀 BẮT ĐẦU TRÍCH XUẤT MÔ TẢ NGÀNH HỌC\n")
    
    # Get existing majors from database
    print("📊 Lấy danh sách ngành từ database...")
    majors = get_existing_majors()
    print(f"✅ Tìm thấy {len(majors)} ngành trong database\n")
    
    if not majors:
        print("❌ Không thể kết nối database hoặc không có dữ liệu")
        return
    
    # Get all txt files
    txt_files = list(TXT_FOLDER.glob("*.txt"))
    print(f"📁 Tìm thấy {len(txt_files)} file .txt\n")
    
    # Process each file
    updates = []
    matched = 0
    unmatched = []
    
    for txt_file in txt_files:
        print(f"📄 Đang xử lý: {txt_file.name}")
        
        # Extract description
        description = extract_description_from_file(txt_file)
        if not description:
            continue
        
        # Match to major
        major = match_file_to_major(txt_file.name, majors)
        
        if major:
            matched += 1
            # Escape single quotes for SQL
            description_sql = description.replace("'", "''")
            
            update_sql = f"UPDATE majors SET description = '{description_sql}' WHERE id = {major['id']};"
            updates.append(update_sql)
            
            print(f"  ✅ Matched: {major['name']} (code: {major['code']})")
        else:
            unmatched.append(txt_file.name)
            print(f"  ⚠️  No match found")
        
        print()
    
    # Write SQL file
    if updates:
        with open(OUTPUT_SQL, 'w', encoding='utf-8') as f:
            f.write("-- Update major descriptions from txt files\n")
            f.write("-- Generated automatically\n\n")
            f.write("USE ntt_student_support;\n\n")
            f.write('\n'.join(updates))
        
        print(f"\n✅ HOÀN TẤT!")
        print(f"📊 Thống kê:")
        print(f"  - Tổng file txt: {len(txt_files)}")
        print(f"  - Matched: {matched}")
        print(f"  - Unmatched: {len(unmatched)}")
        print(f"  - SQL statements: {len(updates)}")
        print(f"\n📄 File SQL: {OUTPUT_SQL}")
        
        if unmatched:
            print(f"\n⚠️  Các file không match:")
            for name in unmatched[:10]:  # Show first 10
                print(f"  - {name}")
            if len(unmatched) > 10:
                print(f"  ... và {len(unmatched) - 10} file khác")
    else:
        print("❌ Không có dữ liệu để tạo SQL")

if __name__ == "__main__":
    generate_sql_updates()
