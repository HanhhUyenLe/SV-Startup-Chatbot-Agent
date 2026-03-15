"""
Test Address Parser với Street-District Validation

Kiểm tra xem parser có reject sai district không
"""
import sys
import os
import logging

sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'backend', 'src'))

from scrapers.address_parser import AddressParser

logging.basicConfig(level=logging.DEBUG)

parser = AddressParser()

print("\n" + "=" * 80)
print("TEST: STREET-DISTRICT VALIDATION")
print("=" * 80 + "\n")

# Test cases với validation
test_cases = [
    {
        'name': 'Test 1: Correct match',
        'title': 'Phòng trọ Nguyễn Oanh giá rẻ',
        'description': 'Gần chợ',
        'api_district': 'Quận Gò Vấp',  # Correct
        'expected_district': 'Quận Gò Vấp',
        'should_validate': True
    },
    {
        'name': 'Test 2: API says wrong district (Thủ Đức)',
        'title': 'Cho thuê căn hộ Nguyễn Oanh',
        'description': '',
        'api_district': 'Thủ Đức',  # WRONG! Should be Gò Vấp
        'expected_district': 'Quận Gò Vấp',  # Parser should override
        'should_validate': True
    },
    {
        'name': 'Test 3: API says wrong district (Quận 12)',
        'title': 'NGUYỄN OANH T11',
        'description': 'Thang máy, ban công',
        'api_district': 'Quận 12',  # WRONG!
        'expected_district': 'Quận Gò Vấp',  # Parser should fix
        'should_validate': True
    },
    {
        'name': 'Test 4: Tô Ký (should be Quận 12)',
        'title': 'Phòng trọ đường Tô Ký',
        'description': '',
        'api_district': 'Quận 7',  # WRONG!
        'expected_district': 'Quận 12',  # Parser should correct
        'should_validate': True
    },
    {
        'name': 'Test 5: Nguyễn Thị Thập (should be Quận 7)',
        'title': '123 Nguyễn Thị Thập full nội thất',
        'description': '',
        'api_district': 'Quận 7',  # Correct
        'expected_district': 'Quận 7',
        'should_validate': True
    },
]

passed = 0
failed = 0

for i, test in enumerate(test_cases, 1):
    print(f"--- {test['name']} ---")
    print(f"Title: {test['title']}")
    print(f"API District: {test['api_district']}")
    
    result = parser.parse(
        title=test['title'],
        description=test['description'],
        api_district=test['api_district']
    )
    
    print(f"\nResult:")
    print(f"  Street: {result.get('street')}")
    print(f"  District: {result.get('district')}")
    
    print(f"\nExpected District: {test['expected_district']}")
    
    # Validate
    if result.get('district') == test['expected_district']:
        print(f"✅ PASS - District validated correctly!")
        passed += 1
    else:
        print(f"❌ FAIL - Expected '{test['expected_district']}', got '{result.get('district')}'")
        failed += 1
    
    print()

print("=" * 80)
print(f"RESULTS: {passed} passed, {failed} failed out of {len(test_cases)} tests")
print("=" * 80 + "\n")

if failed == 0:
    print("🎉 ALL TESTS PASSED - Validation works!")
else:
    print(f"⚠️ {failed} test(s) failed - Need improvement")
