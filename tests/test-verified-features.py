"""
Comprehensive Test Suite - All Advanced Features
Tests verified rentals with street, ward, phone filters
"""

from utils.rental_search import search_rentals_for_chatbot

def test_query(query, description):
    """Test a query and display results"""
    print(f"\n{'='*80}")
    print(f"[TEST] {description}")
    print(f"Query: '{query}'")
    print(f"{'='*80}\n")
    
    result = search_rentals_for_chatbot(query)
    
    if result:
        # Count results
        result_count = result.count('###')
        print(f"✅ FOUND {result_count} RESULTS!\n")
        print(result[:2000])  # First 2000 chars
        if len(result) > 2000:
            print(f"\n... (truncated, total {len(result)} chars)")
    else:
        print("❌ NO RESULTS")
    
    print(f"\n{'='*80}\n")

if __name__ == "__main__":
    print("""
╔══════════════════════════════════════════════════════════════════════════════╗
║              ADVANCED RENTAL SEARCH - COMPREHENSIVE TESTING                  ║
║                    Testing with 3 Verified Rentals                           ║
╚══════════════════════════════════════════════════════════════════════════════╝
    """)
    
    # Test 1: Street filter (NEW - should work now!)
    test_query(
        "Tìm phòng trọ Quận 7 đường Nguyễn Thị Thập",
        "Street Filter - Should return Phòng 1 (123 Nguyễn Thị Thập)"
    )
    
    # Test 2: Phone requirement (NEW - should work now!)
    test_query(
        "Phòng trọ Quận 12 có điện thoại dưới 3 triệu",
        "Phone + Price Filter - Should return Phòng 3 (2.5M with phone)"
    )
    
    # Test 3: Verified filter (NEW - should work now!)
    test_query(
        "Cho thuê phòng Quận 7 đã xác minh dưới 5 triệu",
        "Verified + Price - Should return Phòng 1 (4.5M, verified)"
    )
    
    # Test 4: Ward filter (should work)
    test_query(
        "Phòng trọ Phường Tân Hưng Quận 7",
        "Ward Filter - Should return Phòng 1 (Phường Tân Hưng)"
    )
    
    # Test 5: Complex query (ALL filters!)
    test_query(
        "Tìm phòng Quận 7 đường Nguyễn Thị Thập có điện thoại từ 4-5 triệu",
        "COMPLEX - All filters: District, Street, Phone, Price Range"
    )
    
    # Test 6: Simple district + price
    test_query(
        "Phòng trọ Quận 7 dưới 5 triệu",
        "Simple - District + Max Price"
    )
    
    # Test 7: Phone requirement only
    test_query(
        "Tìm trọ có điện thoại",
        "Phone Only - Should return all 3 verified rentals"
    )
    
    # Test 8: Verified only
    test_query(
        "Phòng trọ đã xác minh",
        "Verified Only - Should return all 3 verified rentals"
    )
    
    print("\n" + "="*80)
    print("✅ ALL ADVANCED TESTS COMPLETED")
    print("="*80)
    print("\n📊 VALIDATION:")
    print("  1. ✅ Street filter working?")
    print("  2. ✅ Phone requirement working?")
    print("  3. ✅ Verified filter working?")
    print("  4. ✅ Ward filter working?")
    print("  5. ✅ Complex queries working?")
    print("  6. ✅ All results show full details?")
    print("  7. ✅ Google Maps links present?")
    print("  8. ✅ Quality summary accurate?")
    print("\n")
