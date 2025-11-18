"""
Create test student accounts for testing Student Dashboard APIs
Run: python create_test_students.py
"""

import mysql.connector
from mysql.connector import Error
import hashlib
import sys

# Database connection
DB_CONFIG = {
    'host': 'localhost',
    'database': 'ntt_student_support',
    'user': 'root',
    'password': ''
}

def create_connection():
    """Create database connection"""
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        if conn.is_connected():
            print("✅ Connected to MySQL database")
            return conn
    except Error as e:
        print(f"❌ Error connecting to MySQL: {e}")
        sys.exit(1)

def hash_password(password):
    """
    Return plaintext password (no hashing)
    Backend uses plaintext comparison for development
    """
    return password  # No hashing - backend compares plaintext

def create_student_user(conn, email, username, password, full_name, student_code, major_id=1):
    """Create a student user with associated student record"""
    cursor = conn.cursor()
    
    try:
        # Check if user exists
        cursor.execute("SELECT id FROM users WHERE email = %s", (email,))
        existing = cursor.fetchone()
        
        if existing:
            print(f"⚠️  User {email} already exists (ID: {existing[0]})")
            return existing[0]
        
        # Create user
        hashed_pwd = hash_password(password)
        insert_user = """
            INSERT INTO users (email, password, full_name, role, status)
            VALUES (%s, %s, %s, 'student', 'active')
        """
        cursor.execute(insert_user, (email, hashed_pwd, full_name))
        user_id = cursor.lastrowid
        
        print(f"✅ Created user: {email} (ID: {user_id})")
        
        # Create student record
        insert_student = """
            INSERT INTO students (user_id, student_code, major_id, status, enrollment_year, gpa)
            VALUES (%s, %s, %s, 'active', 2024, 0.0)
        """
        # Use NULL for major_id if not valid
        actual_major_id = major_id if major_id and major_id > 0 else None
        cursor.execute(insert_student, (user_id, student_code, actual_major_id))
        student_id = cursor.lastrowid
        
        print(f"✅ Created student record: {student_code} (ID: {student_id})")
        
        conn.commit()
        return user_id
        
    except Error as e:
        print(f"❌ Error creating student: {e}")
        conn.rollback()
        return None
    finally:
        cursor.close()

def main():
    print("=" * 60)
    print(" Creating Test Student Accounts")
    print("=" * 60)
    print()
    
    conn = create_connection()
    
    # Test students data
    students = [
        {
            'email': 'student1@ntt.edu.vn',
            'username': 'student1',
            'password': 'password123',
            'full_name': 'Nguyễn Văn A',
            'student_code': 'SV2024001',
            'major_id': None  # NULL - no major assigned
        },
        {
            'email': 'student2@ntt.edu.vn',
            'username': 'student2',
            'password': 'password123',
            'full_name': 'Trần Thị B',
            'student_code': 'SV2024002',
            'major_id': None
        },
        {
            'email': 'student3@ntt.edu.vn',
            'username': 'student3',
            'password': 'password123',
            'full_name': 'Lê Văn C',
            'student_code': 'SV2024003',
            'major_id': None
        },
        {
            'email': 'student4@ntt.edu.vn',
            'username': 'student4',
            'password': 'password123',
            'full_name': 'Phạm Thị D',
            'student_code': 'SV2024004',
            'major_id': None
        }
    ]
    
    print(f"Creating {len(students)} test student accounts...")
    print()
    
    created_count = 0
    for student in students:
        print(f"📝 Creating: {student['full_name']} ({student['email']})")
        user_id = create_student_user(
            conn,
            student['email'],
            student['username'],
            student['password'],
            student['full_name'],
            student['student_code'],
            student['major_id']
        )
        if user_id:
            created_count += 1
        print()
    
    conn.close()
    
    print("=" * 60)
    print(f"✅ Student Account Creation Complete!")
    print(f"   Created/Verified: {created_count}/{len(students)} accounts")
    print("=" * 60)
    print()
    print("📋 Test Credentials:")
    print("-" * 60)
    for student in students:
        print(f"Email: {student['email']}")
        print(f"Password: {student['password']}")
        print(f"Student Code: {student['student_code']}")
        print(f"Name: {student['full_name']}")
        print("-" * 60)
    print()
    print("🧪 To test login:")
    print(f"curl -X POST http://localhost:3000/api/auth/login \\")
    print(f'  -H "Content-Type: application/json" \\')
    print(f'  -d \'{{"email":"student1@ntt.edu.vn","password":"password123"}}\'')
    print()

if __name__ == "__main__":
    main()
