import mysql.connector

conn = mysql.connector.connect(
    host='localhost',
    user='root',
    password='',
    database='ntt_student_support'
)

c = conn.cursor()

# Fix verified rentals
c.execute('UPDATE rentals SET address="123 Nguyễn Thị Thập, Phường Tân Hưng, Quận 7" WHERE id=36')
c.execute('UPDATE rentals SET address="45 Huỳnh Tấn Phát, Phường Tân Thuận Đông, Quận 7" WHERE id=37')
c.execute('UPDATE rentals SET address="250 Tô Ký, Phường Tân Chánh Hiệp, Quận 12" WHERE id=38')

conn.commit()
print('✓ Fixed addresses for rental IDs 36, 37, 38')

conn.close()
