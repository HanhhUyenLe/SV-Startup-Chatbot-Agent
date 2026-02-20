#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Quick test: Check if chatbot can see new rentals
"""

import sys
sys.path.append('E:/DATT/chatbot_ui')

from utils.rental_search import RentalSearcher

searcher = RentalSearcher()

# Test query
query = "Tìm phòng trọ Quận Phú Nhuận giá dưới 5 triệu"

print(f"\n🧪 TEST QUERY: {query}")
print("=" * 80)

is_rental, params = searcher.detect_rental_intent(query)

if is_rental:
    print(f"\n✅ Detected rental intent")
    print(f"📋 Params: {params}")
    
    # Search
    results = searcher.search_rentals(params)
    
    print(f"\n📊 RESULTS: {len(results)} rentals found")
    
    if results:
        print("\n🏠 Sample results:")
        for i, rental in enumerate(results[:3], 1):
            print(f"\n{i}. {rental.get('title', 'N/A')[:60]}")
            print(f"   District: {rental.get('district')}")
            print(f"   Price: {rental.get('price'):,.0f} VND")
            print(f"   ID: {rental.get('id')}")
    else:
        print("\n❌ NO RESULTS - Database might not be updated")
        
        # Check total count
        import mysql.connector
        conn = mysql.connector.connect(**searcher.config)
        cursor = conn.cursor()
        cursor.execute("SELECT COUNT(*) FROM rentals WHERE district = 'Quận Phú Nhuận'")
        count = cursor.fetchone()[0]
        cursor.close()
        conn.close()
        
        print(f"\n💾 Database check: {count} rentals in Quận Phú Nhuận")
        
        if count > 0:
            print("⚠️  PROBLEM: Database has data but search returned 0 results!")
            print("   Possible issue: Price/area filtering too strict")
        else:
            print("⚠️  PROBLEM: Database has 0 rentals in Quận Phú Nhuận")
            print("   Check if scraping succeeded")
else:
    print("❌ Not detected as rental query")
