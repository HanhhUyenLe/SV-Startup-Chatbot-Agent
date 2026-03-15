#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Check for fake/manual data in database
"""

import mysql.connector

conn = mysql.connector.connect(
    host='localhost',
    user='root',
    password='',
    database='ntt_student_support'
)
cursor = conn.cursor(dictionary=True)

# Summary
cursor.execute('''
    SELECT 
        COUNT(*) as total,
        SUM(verified=1) as verified,
        SUM(data_source='manual') as manual,
        SUM(data_source='chotot_api') as chotot
    FROM rentals
''')
result = cursor.fetchone()

print('\n' + '='*100)
print('📊 DATABASE SUMMARY')
print('='*100)
print(f'   Total rentals: {result["total"]}')
print(f'   ✅ Verified (includes fake test data): {result["verified"]}')
print(f'   🤖 Manual (fake for testing): {result["manual"]}')
print(f'   🌐 Real from Chotot API: {result["chotot"]}')
print()

# Show fake data
cursor.execute('''
    SELECT id, title, district, ward, verified, data_source, phone
    FROM rentals 
    WHERE verified=1 OR data_source='manual'
    ORDER BY id
''')
fakes = cursor.fetchall()

if fakes:
    print('⚠️  FAKE/TEST DATA FOUND:')
    print('='*100)
    print(f"{'ID':<5} {'Title':<50} {'District':<20} {'Source':<10} {'Verified'}")
    print('='*100)
    
    for r in fakes:
        title = r['title'][:47] + '...' if len(r['title']) > 50 else r['title']
        print(f"{r['id']:<5} {title:<50} {r['district']:<20} {r['data_source']:<10} {r['verified']}")
    
    print('\n💡 RECOMMENDATION:')
    print('   These are FAKE entries created for testing.')
    print('   Should we DELETE them to ensure chatbot only shows REAL data?')
    print()
    
    confirm = input('❓ Delete all fake/manual data? (type "DELETE" to confirm): ').strip()
    
    if confirm == 'DELETE':
        cursor.execute('DELETE FROM rentals WHERE verified=1 OR data_source="manual"')
        deleted = cursor.rowcount
        conn.commit()
        print(f'\n✅ Deleted {deleted} fake entries')
        print(f'✅ Database now contains ONLY real Chotot data')
    else:
        print('\n❌ Cancelled - fake data still in database')
else:
    print('✅ No fake data found - all rentals are real from Chotot!')

cursor.close()
conn.close()

print('\n' + '='*100)
