import mysql.connector

conn = mysql.connector.connect(
    host='localhost',
    database='ntt_student_support',
    user='root',
    password=''
)

cursor = conn.cursor()

# Update password for student1
cursor.execute('''
    UPDATE users 
    SET password = 'password123'
    WHERE email = 'student1@ntt.edu.vn'
''')

# Create student record for student1
cursor.execute('''
    INSERT INTO students (user_id, student_code, major_id, status, enrollment_year, gpa)
    VALUES (7, 'SV2024001', NULL, 'active', 2024, 0.0)
''')

conn.commit()

print("✅ Updated student1:")
print("   Password: password123")
print("   Student Code: SV2024001")

cursor.close()
conn.close()
