"""
Quick check dashboard tables data
"""
import mysql.connector

conn = mysql.connector.connect(
    host='localhost',
    user='root',
    password='',
    database='ntt_student_support'
)

cursor = conn.cursor()

print("=" * 60)
print("DASHBOARD TABLES DATA CHECK")
print("=" * 60)

tables = [
    'courses',
    'course_schedules', 
    'attendance_records',
    'exams',
    'tuition_payments'
]

for table in tables:
    cursor.execute(f"SELECT COUNT(*) FROM {table}")
    count = cursor.fetchone()[0]
    print(f"{table:25} : {count:5} rows")
    
    if count > 0 and count < 20:
        cursor.execute(f"SELECT * FROM {table} LIMIT 3")
        rows = cursor.fetchall()
        for row in rows:
            print(f"   {row[:5]}...")  # First 5 columns

print("\n" + "=" * 60)
print("Checking student schedules...")
cursor.execute("SELECT student_id, COUNT(*) as classes FROM course_schedules GROUP BY student_id")
schedules = cursor.fetchall()
if schedules:
    for sid, count in schedules:
        print(f"   Student {sid}: {count} classes")
else:
    print("   ❌ No course schedules found!")

cursor.close()
conn.close()
