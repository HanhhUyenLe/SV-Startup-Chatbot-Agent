import mysql.connector

conn = mysql.connector.connect(
    host='localhost',
    database='ntt_student_support',
    user='root',
    password=''
)

cursor = conn.cursor(dictionary=True)
cursor.execute('SELECT id, title, district, phone, price FROM rentals WHERE district="Quận 12" AND phone IS NOT NULL')
rows = cursor.fetchall()

print(f"Quận 12 with phone: {len(rows)} results")
for r in rows:
    print(f"  - {r['title'][:50]}... - Price: {r['price']:,}")
