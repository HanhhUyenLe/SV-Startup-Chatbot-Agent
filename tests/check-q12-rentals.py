import mysql.connector

conn = mysql.connector.connect(
    host='localhost',
    user='root',
    password='',
    database='ntt_student_support'
)
cursor = conn.cursor()

cursor.execute("SELECT COUNT(*) FROM rentals WHERE district='Quận 12' AND is_active=1")
total = cursor.fetchone()[0]
print(f"Total rentals in Quận 12: {total}")

cursor.execute("SELECT id, title FROM rentals WHERE district='Quận 12' AND is_active=1 ORDER BY scraped_at DESC LIMIT 15")
rentals = cursor.fetchall()
print(f"\nFirst 15 rental IDs:")
for r in rentals:
    print(f"  {r[0]}: {r[1][:50]}")

cursor.close()
conn.close()
