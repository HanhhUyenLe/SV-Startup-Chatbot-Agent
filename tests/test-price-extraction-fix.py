#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Quick Verification Test: Price Extraction Fix
Tests various price formats to ensure robustness
"""

import sys
import os

current_dir = os.path.dirname(os.path.abspath(__file__))
utils_dir = os.path.join(current_dir, 'utils')
sys.path.insert(0, current_dir)
sys.path.insert(0, utils_dir)

from utils.rental_search import RentalSearcher

def test_price_formats():
    """Test price extraction with various formats"""
    
    print("=" * 80)
    print("🧪 PRICE EXTRACTION - FORMAT VERIFICATION")
    print("=" * 80)
    
    searcher = RentalSearcher()
    
    test_cases = [
        # Format: (query, expected_min, expected_max)
        ("từ 2 triệu 5 đến 5 triệu", 2_500_000, 5_000_000),
        ("từ 3 triệu 8 đến 6 triệu", 3_800_000, 6_000_000),
        ("từ 4 triệu đến 7 triệu 5", 4_000_000, 7_500_000),
        ("giá từ 2tr5 đến 5tr", 2_500_000, 5_000_000),  # Should this work?
        ("từ 1 triệu 5 đến 3 triệu", 1_500_000, 3_000_000),
        ("từ 2.5 triệu đến 5 triệu", 2_500_000, 5_000_000),  # Decimal format
        ("từ 2,5 triệu đến 5 triệu", 2_500_000, 5_000_000),  # Comma format
        ("dưới 5 triệu", None, 5_000_000),
        ("trên 3 triệu", 3_000_000, None),
        ("khoảng 4 triệu", None, 4_000_000),
    ]
    
    print(f"\n📊 Testing {len(test_cases)} price formats...\n")
    
    passed = 0
    failed = 0
    
    for i, (query, expected_min, expected_max) in enumerate(test_cases, 1):
        print(f"Test {i}: \"{query}\"")
        
        is_rental, params = searcher.detect_rental_intent(f"tìm phòng trọ {query}")
        
        actual_min = params.get('min_price')
        actual_max = params.get('max_price')
        
        # Check min price
        min_match = (expected_min is None and actual_min is None) or (actual_min == expected_min)
        max_match = (expected_max is None and actual_max is None) or (actual_max == expected_max)
        
        if min_match and max_match:
            print(f"  ✅ PASS")
            print(f"     min: {actual_min:,} VND (expected: {expected_min:,} VND)" if expected_min else f"     min: None")
            print(f"     max: {actual_max:,} VND (expected: {expected_max:,} VND)" if expected_max else f"     max: None")
            passed += 1
        else:
            print(f"  ❌ FAIL")
            if not min_match:
                print(f"     min: {actual_min} (expected: {expected_min})")
            if not max_match:
                print(f"     max: {actual_max} (expected: {expected_max})")
            failed += 1
        print()
    
    # Summary
    print("=" * 80)
    print("📊 SUMMARY")
    print("=" * 80)
    print(f"Total tests: {len(test_cases)}")
    print(f"Passed: {passed} ✅")
    print(f"Failed: {failed} ❌")
    print(f"Success rate: {passed/len(test_cases)*100:.1f}%")
    
    if failed == 0:
        print("\n🎉 ALL PRICE FORMATS WORKING CORRECTLY!")
        return True
    else:
        print(f"\n⚠️  {failed} price formats need attention")
        return False

if __name__ == '__main__':
    success = test_price_formats()
    exit(0 if success else 1)
