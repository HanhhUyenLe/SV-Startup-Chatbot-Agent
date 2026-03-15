#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Test District Extraction Logic
Kiểm tra xem extract_district có hoạt động với tất cả quận/huyện không
"""

import re

def extract_district(text):
    """Extract district from user query - UPDATED VERSION"""
    districts = [
        'Quận Bình Thạnh', 'Quận Tân Bình', 'Quận Tân Phú', 'Quận Phú Nhuận', 
        'Quận Gò Vấp', 'Quận Bình Tân', 'Huyện Bình Chánh', 'Huyện Hóc Môn', 
        'Huyện Củ Chi', 'Huyện Nhà Bè', 'Quận 10', 'Quận 11', 'Quận 12', 
        'Thủ Đức', 'Quận 1', 'Quận 2', 'Quận 3', 'Quận 4', 'Quận 5', 
        'Quận 6', 'Quận 7', 'Quận 8', 'Quận 9'
    ]
    
    text_lower = text.lower()
    
    # CRITICAL FIX: Check for Huyện names even if user says "quận"
    huyen_mappings = {
        'bình chánh': 'Huyện Bình Chánh',
        'binh chanh': 'Huyện Bình Chánh',
        'hóc môn': 'Huyện Hóc Môn',
        'hoc mon': 'Huyện Hóc Môn',
        'củ chi': 'Huyện Củ Chi',
        'cu chi': 'Huyện Củ Chi',
        'nhà bè': 'Huyện Nhà Bè',
        'nha be': 'Huyện Nhà Bè'
    }
    
    # Check Huyện mappings first (more specific)
    for key, huyen in huyen_mappings.items():
        if key in text_lower:
            return huyen
    
    # Exact match with word boundary
    for district in districts:
        district_pattern = r'\b' + re.escape(district.lower()) + r'\b'
        if re.search(district_pattern, text_lower):
            return district
    
    # Number patterns like "quận 7", "q7"
    patterns = [
        r'qu[aậ]n\s*(\d{1,2})',
        r'q\.?\s*(\d{1,2})',
        r'district\s*(\d{1,2})'
    ]
    
    for pattern in patterns:
        match = re.search(pattern, text_lower)
        if match:
            num = match.group(1)
            return f'Quận {num}'
    
    return None

# Test cases from user's log
test_cases = [
    ('tìm phòng trọ ở quận 6', 'Quận 6'),
    ('tìm cho tôi phòng trọ ở quận 5', 'Quận 5'),
    ('tìm cho tôi phòng trọ ở quận 3', 'Quận 3'),
    ('tìm cho tôi phòng trọ ở quận 2', 'Quận 2'),
    ('tìm cho tôi phòng trọ ở quận bình chánh', 'Huyện Bình Chánh'),
    ('tìm cho tôi phòng trọ ở hóc môn', 'Huyện Hóc Môn'),
    ('tìm cho tôi phòng trọ ở quận bình tân', 'Quận Bình Tân'),
    ('tìm phòng trọ quận 7', 'Quận 7'),
    ('phòng trọ quận 12', 'Quận 12'),
]

print("=" * 80)
print("TEST DISTRICT EXTRACTION")
print("=" * 80)

passed = 0
failed = 0

for query, expected in test_cases:
    result = extract_district(query)
    status = "✅ PASS" if result == expected else "❌ FAIL"
    
    if result == expected:
        passed += 1
    else:
        failed += 1
    
    print(f"\n{status}")
    print(f"Query:    '{query}'")
    print(f"Expected: {expected}")
    print(f"Got:      {result}")

print("\n" + "=" * 80)
print(f"RESULTS: {passed} passed, {failed} failed out of {len(test_cases)} tests")
print("=" * 80)
