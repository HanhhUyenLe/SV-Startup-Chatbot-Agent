import mysql.connector

conn = mysql.connector.connect(
    host='localhost',
    database='ntt_student_support',
    user='root',
    password=''
)

cursor = conn.cursor()
cursor.execute('''
    SELECT u.id, u.email, u.password, u.role, s.student_code, s.id as student_id
    FROM users u 
    LEFT JOIN students s ON u.id = s.user_id 
    WHERE u.email = "student1@ntt.edu.vn"
''')

row = cursor.fetchone()
if row:
    print(f"✅ User Found:")
    print(f"   User ID: {row[0]}")
    print(f"   Email: {row[1]}")
    print(f"   Password: {row[2]}")
    print(f"   Role: {row[3]}")
    print(f"   Student Code: {row[4]}")
    print(f"   Student ID: {row[5]}")
else:
    print("❌ User not found!")

cursor.close()
conn.close()
