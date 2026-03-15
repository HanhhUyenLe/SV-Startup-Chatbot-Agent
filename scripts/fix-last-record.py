import mysql.connector
conn = mysql.connector.connect(host='localhost', user='root', password='', database='ntt_student_support')
cursor = conn.cursor()
cursor.execute('UPDATE rentals SET data_source = "scraped" WHERE data_source IS NULL OR data_source = ""')
conn.commit()
print(f'Fixed {cursor.rowcount} records')
cursor.execute('SELECT data_source, COUNT(*) FROM rentals GROUP BY data_source')
for row in cursor.fetchall():
    print(f'{row[0]}: {row[1]}')
cursor.close()
conn.close()
