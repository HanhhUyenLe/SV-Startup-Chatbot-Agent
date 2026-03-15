#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
TEST TẤT CẢ 24 QUẬN/HUYỆN TP.HCM
Kiểm tra xem district extraction hoạt động với mọi quận/huyện
"""

import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from utils.rental_search import RentalSearcher

def test_all_districts():
    """Test TẤT CẢ 24 quận/huyện của TP.HCM"""
    
    engine = RentalSearcher()
    
    # TẤT CẢ 24 quận/huyện TP.HCM (đầy đủ)
    all_districts = [
        # 12 Quận nội thành
        ('tìm phòng trọ quận 1', 'Quận 1', False),
        ('phòng trọ quận 2', 'Quận 2', False),
        ('tìm trọ quận 3', 'Quận 3', False),
        ('cho thuê phòng quận 4', 'Quận 4', True),  # CÓ DATA
        ('tìm phòng trọ ở quận 5', 'Quận 5', False),
        ('phòng trọ ở quận 6', 'Quận 6', False),
        ('tìm phòng trọ quận 7', 'Quận 7', True),   # CÓ DATA (21 phòng)
        ('phòng trọ quận 8', 'Quận 8', False),
        ('tìm trọ quận 9', 'Quận 9', False),
        ('cho thuê phòng quận 10', 'Quận 10', False),
        ('tìm phòng trọ ở quận 11', 'Quận 11', False),
        ('phòng trọ quận 12', 'Quận 12', True),     # CÓ DATA (15 phòng)
        
        # 5 Quận mở rộng
        ('tìm phòng trọ bình thạnh', 'Quận Bình Thạnh', False),
        ('phòng trọ quận gò vấp', 'Quận Gò Vấp', True),  # CÓ DATA (1 phòng)
        ('tìm trọ phú nhuận', 'Quận Phú Nhuận', False),
        ('cho thuê phòng tân bình', 'Quận Tân Bình', False),
        ('tìm phòng trọ tân phú', 'Quận Tân Phú', False),
        ('phòng trọ bình tân', 'Quận Bình Tân', False),
        
        # 1 Thành phố
        ('tìm phòng trọ thủ đức', 'Thủ Đức', False),
        
        # 5 Huyện ngoại thành
        ('tìm phòng trọ bình chánh', 'Huyện Bình Chánh', False),
        ('phòng trọ hóc môn', 'Huyện Hóc Môn', False),
        ('tìm trọ củ chi', 'Huyện Củ Chi', False),
        ('cho thuê phòng nhà bè', 'Huyện Nhà Bè', False),
        ('phòng trọ cần giờ', 'Huyện Cần Giờ', False),
    ]
    
    # Test với nhiều variations
    variations = [
        # Huyện với prefix "quận" (lỗi phổ biến)
        ('tìm phòng trọ quận bình chánh', 'Huyện Bình Chánh', False),
        ('phòng trọ quận hóc môn', 'Huyện Hóc Môn', False),
        ('tìm trọ quận củ chi', 'Huyện Củ Chi', False),
        ('cho thuê phòng quận nhà bè', 'Huyện Nhà Bè', False),
        
        # Không dấu
        ('tim phong tro quan 7', 'Quận 7', True),
        ('phong tro binh thanh', 'Quận Bình Thạnh', False),
        ('tim tro go vap', 'Quận Gò Vấp', True),
        ('cho thue phong hoc mon', 'Huyện Hóc Môn', False),
        ('phong tro binh chanh', 'Huyện Bình Chánh', False),
        
        # Viết tắt
        ('phòng trọ q7', 'Quận 7', True),
        ('tìm trọ q12', 'Quận 12', True),
        ('cho thuê q.10', 'Quận 10', False),
        ('phòng trọ q.3', 'Quận 3', False),
        
        # Có "ở", "tại"
        ('tìm phòng trọ ở quận 7', 'Quận 7', True),
        ('cho thuê phòng tại quận 12', 'Quận 12', True),
        ('phòng trọ ở bình thạnh', 'Quận Bình Thạnh', False),
        ('tìm trọ tại thủ đức', 'Thủ Đức', False),
    ]
    
    all_tests = all_districts + variations
    
    print("=" * 100)
    print("TEST TẤT CẢ QUẬN/HUYỆN TP.HCM (24 + Variations)")
    print("=" * 100)
    print(f"Total test cases: {len(all_tests)}")
    print()
    
    passed = 0
    failed = 0
    failed_cases = []
    
    for query, expected_district, has_data in all_tests:
        # Detect intent and extract district
        is_rental, params = engine.detect_rental_intent(query)
        extracted = params.get('district')
        
        # Search
        results = engine.search_rentals(params, limit=5)
        
        # Validation
        status = "✅"
        error_msg = None
        
        # Check 1: District extraction
        if extracted != expected_district:
            status = "❌"
            error_msg = f"Extract FAIL: Expected '{expected_district}', got '{extracted}'"
        
        # Check 2: Results match data availability
        elif has_data and len(results) == 0:
            status = "❌"
            error_msg = f"Search FAIL: Should have data but got 0 results"
        
        elif not has_data and len(results) > 0:
            status = "❌"
            error_msg = f"Search FAIL: Should have 0 results but got {len(results)}"
            # Show which districts were returned (BUG indicator)
            wrong_districts = set(r['district'] for r in results)
            error_msg += f" from {wrong_districts}"
        
        if status == "✅":
            passed += 1
            result_info = f"{len(results)} results" if has_data else "0 results (correct)"
            print(f"{status} '{query}' → {expected_district} → {result_info}")
        else:
            failed += 1
            failed_cases.append({
                'query': query,
                'expected': expected_district,
                'extracted': extracted,
                'error': error_msg
            })
            print(f"{status} '{query}' → {error_msg}")
    
    print("\n" + "=" * 100)
    print(f"RESULTS: {passed} passed, {failed} failed out of {len(all_tests)} tests")
    print("=" * 100)
    
    if failed > 0:
        print("\n❌ FAILED CASES:")
        for i, case in enumerate(failed_cases, 1):
            print(f"\n{i}. Query: '{case['query']}'")
            print(f"   Expected: {case['expected']}")
            print(f"   Extracted: {case['extracted']}")
            print(f"   Error: {case['error']}")
    else:
        print("\n🎉 ALL TESTS PASSED!")
        print("\n📊 DATABASE COVERAGE:")
        print("   - Quận 7: ✅ 21 phòng")
        print("   - Quận 12: ✅ 15 phòng")
        print("   - Quận Gò Vấp: ✅ 1 phòng")
        print("   - Quận 4: ✅ 1 phòng")
        print("   - Các quận/huyện khác: ❌ Chưa có data (trả về 0 results - ĐÚNG)")
    
    return failed == 0

if __name__ == '__main__':
    success = test_all_districts()
    sys.exit(0 if success else 1)
