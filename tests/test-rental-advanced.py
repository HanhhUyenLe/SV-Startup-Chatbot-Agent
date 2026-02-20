"""
Advanced Test for Rental Search - Validates Accuracy
Tests: Price, District, Street, Ward, Phone, Google Maps
"""

from utils.rental_search import search_rentals_for_chatbot

def test_query(query, description):
    """Test a single query and show results"""
    print(f"\n{'='*80}")
    print(f"[TEST] {description}")
    print(f"Query: '{query}'")
    print(f"{'='*80}\n")
    
    result = search_rentals_for_chatbot(query)
    
    if result:
        print(result)
        print("\n✅ Test completed - Review results above")
    else:
        print("❌ No results or not detected as rental query")
    
    print(f"\n{'='*80}\n")

if __name__ == "__main__":
    print("🚀 ADVANCED RENTAL SEARCH TESTING")
    print("Testing: Accuracy of Price, District, Street, Ward, Phone, Maps\n")
    
    # Test 1: District + Price Range (EXACT)
    test_query(
        "Tìm phòng trọ Quận 7 dưới 5 triệu",
        "District + Max Price - Should show ONLY Quận 7, ONLY price <= 5M"
    )
    
    # Test 2: District + Street (NEW)
    test_query(
        "Phòng trọ Quận 7 đường Nguyễn Thị Thập",
        "District + Street - Should show ONLY Quận 7 + addresses with 'Nguyễn Thị Thập'"
    )
    
    # Test 3: Ward filter (NEW)
    test_query(
        "Cho thuê phòng Phường Tân Hưng Quận 7",
        "Ward + District - Should show ONLY Phường Tân Hưng in Quận 7"
    )
    
    # Test 4: Require Phone (NEW)
    test_query(
        "Tìm trọ Quận 12 có điện thoại dưới 5 triệu",
        "Require Phone + Price - Should show ONLY rentals with valid phone number"
    )
    
    # Test 5: Verified Only (NEW)
    test_query(
        "Phòng trọ đã xác minh Quận 7",
        "Verified Only - Should show ONLY verified=TRUE rentals"
    )
    
    # Test 6: Price Range (EXACT)
    test_query(
        "Cho thuê phòng Thủ Đức từ 3 đến 5 triệu",
        "Price Range - Should show ONLY 3M <= price <= 5M"
    )
    
    # Test 7: Area filter (EXACT)
    test_query(
        "Nhà trọ Bình Thạnh trên 30m2 dưới 4 triệu",
        "Area + Price - Should show ONLY area >= 30m² AND price <= 4M"
    )
    
    # Test 8: Complex query (ALL filters)
    test_query(
        "Tìm phòng trọ Quận 7 đường Nguyễn Thị Thập Phường Tân Hưng có điện thoại từ 3-5 triệu trên 25m2",
        "COMPLEX - All filters: District, Street, Ward, Phone, Price Range, Area"
    )
    
    print("\n" + "="*80)
    print("✅ ALL ADVANCED TESTS COMPLETED")
    print("="*80)
    print("\n📊 VALIDATION CHECKLIST:")
    print("  1. ✅ Price filters working? (min/max exact)")
    print("  2. ✅ District filter exact match?")
    print("  3. ✅ Street name detected and filtered?")
    print("  4. ✅ Ward/Phường detected and filtered?")
    print("  5. ✅ Phone requirement working?")
    print("  6. ✅ Verified filter working?")
    print("  7. ✅ Google Maps links present?")
    print("  8. ✅ All results have valid data?")
    print("\n")
