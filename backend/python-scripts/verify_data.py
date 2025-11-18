"""
Verify imported data
"""

import mysql.connector

conn = mysql.connector.connect(
    host='localhost',
    user='root',
    password='',
    database='ntt_student_support'
)

cursor = conn.cursor()

print("\n=== DATA VERIFICATION ===\n")

# Majors
cursor.execute("SELECT COUNT(*) FROM majors")
majors_count = cursor.fetchone()[0]
print(f"Majors: {majors_count} records")

if majors_count > 0:
    cursor.execute("SELECT id, name, code FROM majors LIMIT 10")
    print("\nFirst 10 majors:")
    for row in cursor.fetchall():
        print(f"  {row[0]}. {row[1]} ({row[2]})")

# Admission methods
cursor.execute("SELECT COUNT(*) FROM admission_methods")
methods_count = cursor.fetchone()[0]
print(f"\nAdmission Methods: {methods_count} records")

if methods_count > 0:
    cursor.execute("SELECT id, title FROM admission_methods ORDER BY display_order")
    for row in cursor.fetchall():
        print(f"  {row[0]}. {row[1]}")

# Timeline
cursor.execute("SELECT COUNT(*) FROM admission_timeline")
timeline_count = cursor.fetchone()[0]
print(f"\nAdmission Timeline: {timeline_count} records")

# Scores
cursor.execute("SELECT COUNT(*) FROM admission_scores")
scores_count = cursor.fetchone()[0]
print(f"\nAdmission Scores: {scores_count} records")

print("\n" + "="*60)

if majors_count == 78:
    print("SUCCESS! All 78 majors imported correctly!")
else:
    print(f"WARNING: Expected 78 majors but got {majors_count}")

cursor.close()
conn.close()
