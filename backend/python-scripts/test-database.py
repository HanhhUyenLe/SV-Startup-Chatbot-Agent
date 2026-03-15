#!/usr/bin/env python
"""Test database connection and rentals table"""

import sys
import logging
import os
from dotenv import load_dotenv

# Load environment
load_dotenv()

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s [%(levelname)s] %(name)s: %(message)s'
)

from src.scrapers.database_handler import MySQLRentalHandler

print("=" * 60)
print("DATABASE CONNECTION TEST")
print("=" * 60)

# Get DB config from .env
db_config = {
    'host': os.getenv('DB_HOST', 'localhost'),
    'database': os.getenv('DB_NAME', 'ntt_student_support'),
    'user': os.getenv('DB_USER', 'root'),
    'password': os.getenv('DB_PASSWORD', '')
}

print(f"\nConnecting to database:")
print(f"  Host: {db_config['host']}")
print(f"  Database: {db_config['database']}")
print(f"  User: {db_config['user']}")

try:
    # Create handler
    handler = MySQLRentalHandler(**db_config)
    print("\n[SUCCESS] Connected to database!")
    
    # Get stats
    print("\nGetting database statistics...")
    stats = handler.get_stats()
    
    print("\n" + "=" * 60)
    print("DATABASE STATISTICS")
    print("=" * 60)
    print(f"Total rentals: {stats.get('total', 0)}")
    print(f"Active rentals: {stats.get('active', 0)}")
    print(f"Verified rentals: {stats.get('verified', 0)}")
    
    if stats.get('by_district'):
        print("\nBy district:")
        for item in stats['by_district'][:10]:  # Top 10
            print(f"  {item['district']}: {item['count']} rentals")
    
    if stats.get('by_source'):
        print("\nBy source:")
        for item in stats['by_source']:
            print(f"  {item['data_source']}: {item['count']} rentals")
    
    print("=" * 60)
    
    # Test insert
    print("\nTest: Insert sample rental...")
    sample_rental = {
        'title': 'Test Rental - Phong tro gan truong NTT',
        'price': 3500000,
        'area': 25,
        'address': 'Test Address',
        'district': 'Quan 4',
        'ward': 'Phuong 6',
        'latitude': 10.7623,
        'longitude': 106.6822,
        'description': 'Test rental for database testing',
        'amenities': ['WiFi', 'Air conditioning', 'Kitchen'],
        'images': ['https://example.com/image1.jpg'],
        'phone': '0901234567',
        'contact_url': 'https://test.com/rental',
        'source_site': 'test',
        'source_url': f'https://test.com/rental-{sys.argv[1] if len(sys.argv) > 1 else "123"}',
        'data_source': 'manual',
        'verified': True
    }
    
    result = handler.save_rental(sample_rental)
    
    if result:
        print("[SUCCESS] Sample rental inserted!")
        
        # Verify
        saved = handler.get_rental_by_url(sample_rental['source_url'])
        if saved:
            print(f"[VERIFY] Retrieved rental (ID: {saved['id']})")
    else:
        print("[INFO] Rental already exists (duplicate URL)")
    
    # Get updated stats
    stats = handler.get_stats()
    print(f"\nUpdated total: {stats.get('total', 0)} rentals")
    
    handler.close()
    print("\n[SUCCESS] Database test complete!")
    print("=" * 60)
    
except Exception as e:
    print(f"\n[ERROR] {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)
