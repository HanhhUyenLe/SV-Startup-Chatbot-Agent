#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Test End-to-End Rental Search
Kiểm tra toàn bộ flow từ query → extract → search → response
"""

import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from utils.rental_search import RentalSearcher

def test_search_flow():
    """Test complete search flow with real queries from user's log"""
    
    engine = RentalSearcher()
    
    test_cases = [
        # Case 1: Valid district with data (should return results)
        {
            'query': 'tìm phòng trọ ở quận 7',
            'should_find': True,
            'expected_district': 'Quận 7',
            'description': 'Valid district with 21 rentals in DB'
        },
        
        # Case 2: Valid district with data
        {
            'query': 'phòng trọ quận 12',
            'should_find': True,
            'expected_district': 'Quận 12',
            'description': 'Valid district with 15 rentals in DB'
        },
        
        # Case 3: Valid district but NO data (should return empty)
        {
            'query': 'tìm phòng trọ ở quận 6',
            'should_find': False,
            'expected_district': 'Quận 6',
            'description': 'Valid district but no data in DB - should return 0'
        },
        
        # Case 4: Valid district but NO data
        {
            'query': 'tìm cho tôi phòng trọ ở quận 5',
            'should_find': False,
            'expected_district': 'Quận 5',
            'description': 'Valid district but no data in DB - should return 0'
        },
        
        # Case 5: Huyện with flexible matching (user says "quận")
        {
            'query': 'tìm cho tôi phòng trọ ở quận bình chánh',
            'should_find': False,  # No data for Huyện Bình Chánh in DB
            'expected_district': 'Huyện Bình Chánh',
            'description': 'User says "quận" but corrected to "Huyện Bình Chánh" - no data'
        },
        
        # Case 6: Huyện without prefix
        {
            'query': 'tìm cho tôi phòng trọ ở hóc môn',
            'should_find': False,  # No data for Huyện Hóc Môn in DB
            'expected_district': 'Huyện Hóc Môn',
            'description': 'Huyện name without prefix - should map correctly, no data'
        },
        
        # Case 7: Complex query with price
        {
            'query': 'tìm phòng trọ quận 7 dưới 5 triệu',
            'should_find': True,
            'expected_district': 'Quận 7',
            'description': 'District + price filter'
        },
    ]
    
    print("=" * 80)
    print("TEST END-TO-END RENTAL SEARCH")
    print("=" * 80)
    
    passed = 0
    failed = 0
    
    for i, test in enumerate(test_cases, 1):
        query = test['query']
        should_find = test['should_find']
        expected_district = test['expected_district']
        description = test['description']
        
        print(f"\n{'='*80}")
        print(f"TEST CASE {i}: {description}")
        print(f"{'='*80}")
        print(f"Query: '{query}'")
        print(f"Expected district: {expected_district}")
        print(f"Should find results: {should_find}")
        
        # Step 1: Detect intent
        is_rental, params = engine.detect_rental_intent(query)
        
        print(f"\n✓ Intent detected: {is_rental}")
        print(f"✓ Extracted params:")
        for key, value in params.items():
            if value is not None:
                print(f"  - {key}: {value}")
        
        # Verify district extraction
        extracted_district = params.get('district')
        if extracted_district != expected_district:
            print(f"\n❌ FAIL - District extraction wrong!")
            print(f"   Expected: {expected_district}")
            print(f"   Got: {extracted_district}")
            failed += 1
            continue
        
        # Step 2: Search rentals
        results = engine.search_rentals(params, limit=5)
        
        print(f"\n✓ Search executed: {len(results)} results found")
        
        # Verify results match expectation
        if should_find and len(results) == 0:
            print(f"\n❌ FAIL - Expected to find results but got 0")
            failed += 1
        elif not should_find and len(results) > 0:
            print(f"\n❌ FAIL - Expected 0 results but got {len(results)}")
            print(f"   This means query returned ALL rentals instead of filtering!")
            print(f"   Sample result districts: {set(r['district'] for r in results)}")
            failed += 1
        else:
            print(f"\n✅ PASS - Results match expectation")
            if len(results) > 0:
                print(f"   Sample results:")
                for r in results[:2]:
                    print(f"   - {r['title'][:50]}... ({r['district']})")
            passed += 1
    
    print("\n" + "=" * 80)
    print(f"FINAL RESULTS: {passed} passed, {failed} failed out of {len(test_cases)} tests")
    print("=" * 80)
    
    if failed == 0:
        print("🎉 ALL TESTS PASSED - Rental search is working correctly!")
    else:
        print("❌ SOME TESTS FAILED - Please review the errors above")
    
    return failed == 0

if __name__ == '__main__':
    success = test_search_flow()
    sys.exit(0 if success else 1)
