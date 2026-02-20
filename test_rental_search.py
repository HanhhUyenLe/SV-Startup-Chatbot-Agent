#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
TEST RENTAL SEARCH - Complete Testing
Test search functionality with sample data
"""

import sys
import os

# Add path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from utils.rental_search import search_rentals_for_chatbot, initialize_rental_search

def print_divider():
    """Print divider"""
    print("\n" + "=" * 80 + "\n")

def test_rental_search():
    """Test rental search with various queries"""
    
    print("=" * 80)
    print("🧪 TESTING RENTAL SEARCH MODULE")
    print("=" * 80)
    
    # Initialize
    print("\n📋 Initializing rental searcher...")
    try:
        initialize_rental_search()
        print("✅ Rental searcher initialized")
    except Exception as e:
        print(f"❌ Initialization failed: {e}")
        return
    
    # Test queries
    test_queries = [
        # Basic queries
        "Tìm phòng trọ Quận 12",
        "Phòng trọ Quận 1 dưới 3 triệu",
        "Tìm trọ Bình Thạnh từ 2 triệu đến 4 triệu",
        
        # Advanced queries
        "Phòng trọ Quận 7 có diện tích trên 20m2",
        "Tìm phòng Quận 9 giá rẻ dưới 2 triệu",
        "Phòng trọ Thủ Đức khoảng 3 triệu",
        
        # With street
        "Phòng trọ đường Nguyễn Thị Thập Quận 7",
        
        # Edge cases
        "Phòng trọ Quận 100",  # Invalid district
        "Tìm phòng",  # No district
        "Quận 12",  # Just district name
    ]
    
    print_divider()
    
    for i, query in enumerate(test_queries, 1):
        print(f"🔍 TEST {i}/{len(test_queries)}")
        print(f"Query: \"{query}\"")
        print("-" * 80)
        
        try:
            # search_rentals_for_chatbot trả về (formatted_text, rental_ids) hoặc None
            result = search_rentals_for_chatbot(query)
            
            # Check if result is None (not a rental query)
            if result is None:
                print("⚠️  Not detected as rental query")
                print_divider()
                continue
            
            # Unpack tuple
            formatted_text, rental_ids = result
            
            # Parse result (markdown format)
            lines = formatted_text.split('\n')
            
            # Count results
            result_count = 0
            for line in lines:
                if line.startswith('###'):  # Rental title
                    result_count += 1
            
            if result_count == 0:
                if "Không tìm thấy" in formatted_text or "không có dữ liệu" in formatted_text:
                    print("✅ Correctly returned 'not found'")
                else:
                    print("⚠️  Empty result (unexpected)")
            else:
                print(f"✅ Found {result_count} rentals (IDs: {rental_ids})")
                
                # Show first 500 chars of result
                preview = formatted_text[:500]
                if len(formatted_text) > 500:
                    preview += "..."
                print("\nPreview:")
                print(preview)
        
        except Exception as e:
            print(f"❌ Error: {e}")
            import traceback
            traceback.print_exc()
        
        print_divider()
    
    print("🎯 TESTING COMPLETED!")

if __name__ == '__main__':
    test_rental_search()
