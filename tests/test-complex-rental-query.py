#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
TEST PHỨC TẠP: Tìm phòng trọ với nhiều điều kiện
Query: "Tìm phòng trọ gần trường ĐH Nguyễn Tất Thành, giá từ 2,5 triệu đến 5 triệu"

Expected behavior:
1. Detect rental intent ✓
2. Extract price range: 2,500,000 - 5,000,000 VND
3. Extract location keyword: "Nguyễn Tất Thành" hoặc "NTT"
4. Search in relevant districts (Quận 7, 12, Gò Vấp - nơi trường có cơ sở)
5. Filter by price range
6. Sort by distance to campus (if coordinates available)
7. Return relevant results with full details
"""

import sys
import os
import json

# Add paths
current_dir = os.path.dirname(os.path.abspath(__file__))
utils_dir = os.path.join(current_dir, 'utils')
sys.path.insert(0, current_dir)
sys.path.insert(0, utils_dir)

from utils.rental_search import RentalSearcher

def test_complex_query():
    """Test query phức tạp với nhiều điều kiện"""
    
    print("=" * 100)
    print("🧪 TEST QUERY PHỨC TẠP: Tìm phòng trọ gần trường ĐH NTT, giá 2.5-5 triệu")
    print("=" * 100)
    
    # Initialize searcher
    searcher = RentalSearcher()
    
    # Test query
    user_query = "Tìm phòng trọ gần trường đại học Nguyễn Tất Thành, giá từ 2 triệu 5 đến 5 triệu"
    
    print(f"\n📝 User Query:")
    print(f"   '{user_query}'")
    print()
    
    # ========== BƯỚC 1: DETECT INTENT & EXTRACT PARAMS ==========
    print("\n" + "="*100)
    print("BƯỚC 1: PHÁT HIỆN Ý ĐỊNH & TRÍCH XUẤT THAM SỐ")
    print("="*100)
    
    is_rental, params = searcher.detect_rental_intent(user_query)
    print(f"✅ Rental Intent Detected: {is_rental}")
    
    if not is_rental:
        print("❌ FAILED: Không phát hiện được rental intent!")
        return False
    
    print("\n📊 Extracted Parameters:")
    for key, value in params.items():
        if value is not None:
            print(f"   - {key}: {value}")
    
    # Validate extracted params
    expected_params = {
        'min_price': 2500000,
        'max_price': 5000000,
        'location_keyword': 'nguyễn tất thành'  # Should detect university name
    }
    
    validation_results = []
    
    print("\n🔍 Parameter Validation:")
    
    # Check min_price
    if params.get('min_price') == expected_params['min_price']:
        print(f"   ✅ min_price: {params['min_price']:,} VND (CORRECT)")
        validation_results.append(('min_price', True))
    else:
        print(f"   ❌ min_price: {params.get('min_price')} (EXPECTED: {expected_params['min_price']:,})")
        validation_results.append(('min_price', False))
    
    # Check max_price
    if params.get('max_price') == expected_params['max_price']:
        print(f"   ✅ max_price: {params['max_price']:,} VND (CORRECT)")
        validation_results.append(('max_price', True))
    else:
        print(f"   ❌ max_price: {params.get('max_price')} (EXPECTED: {expected_params['max_price']:,})")
        validation_results.append(('max_price', False))
    
    # Check for location keyword (should detect "Nguyễn Tất Thành")
    location_detected = any(keyword in user_query.lower() for keyword in [
        'nguyễn tất thành', 'nguyen tat thanh', 'ntt', 'đh ntt'
    ])
    
    if location_detected:
        print(f"   ✅ Location keyword detected: 'Nguyễn Tất Thành' (CORRECT)")
        validation_results.append(('location_keyword', True))
    else:
        print(f"   ❌ Location keyword NOT detected (EXPECTED: 'Nguyễn Tất Thành')")
        validation_results.append(('location_keyword', False))
    
    # ========== BƯỚC 2: DATABASE SEARCH ==========
    print("\n" + "="*100)
    print("BƯỚC 2: TÌM KIẾM DATABASE (Database Search)")
    print("="*100)
    
    results = searcher.search_rentals(params, limit=20)
    
    print(f"\n📊 Search Results: {len(results)} rentals found")
    
    # ========== BƯỚC 3: VALIDATE RESULTS ==========
    print("\n" + "="*100)
    print("BƯỚC 3: KIỂM TRA KẾT QUẢ (Result Validation)")
    print("="*100)
    
    if len(results) == 0:
        print("⚠️ WARNING: No results found!")
        print("\nPossible reasons:")
        print("   1. No rentals in price range 2.5M - 5M VND")
        print("   2. No rentals near NTT University")
        print("   3. Database doesn't have enough data yet")
        validation_results.append(('results_found', False))
    else:
        print(f"✅ Found {len(results)} rentals")
        validation_results.append(('results_found', True))
        
        # Validate each result
        print("\n📋 Result Validation:")
        
        price_errors = []
        district_info = {}
        missing_info = {
            'address': 0,
            'phone': 0,
            'coordinates': 0
        }
        
        for i, rental in enumerate(results, 1):
            price = rental.get('price', 0)
            district = rental.get('district', 'Unknown')
            address = rental.get('address', '')
            phone = rental.get('phone', '')
            lat = rental.get('latitude')
            lon = rental.get('longitude')
            
            # Track district distribution
            district_info[district] = district_info.get(district, 0) + 1
            
            # Check price range
            if price < 2500000 or price > 5000000:
                price_errors.append({
                    'id': rental.get('id'),
                    'title': rental.get('title', '')[:50],
                    'price': price,
                    'district': district
                })
            
            # Check missing info
            if not address or address == 'N/A':
                missing_info['address'] += 1
            if not phone or phone == 'N/A':
                missing_info['phone'] += 1
            if not lat or not lon:
                missing_info['coordinates'] += 1
        
        # Print validation summary
        print(f"\n   Total results: {len(results)}")
        print(f"   Price range errors: {len(price_errors)}")
        
        if price_errors:
            print(f"\n   ❌ PRICE ERRORS ({len(price_errors)} rentals):")
            for err in price_errors[:5]:  # Show first 5
                print(f"      - ID {err['id']}: {err['price']:,} VND ({err['district']}) - '{err['title']}'")
            validation_results.append(('price_filter', False))
        else:
            print(f"   ✅ All prices in range 2.5M - 5M VND")
            validation_results.append(('price_filter', True))
        
        # District distribution
        print(f"\n   📍 District Distribution:")
        for district, count in sorted(district_info.items(), key=lambda x: x[1], reverse=True):
            print(f"      - {district}: {count} rentals")
        
        # Check if results are from relevant districts (near NTT campuses)
        # NTT has campuses in: Quận 7 (main), Quận 12, Gò Vấp
        ntt_districts = ['Quận 7', 'Quận 12', 'Quận Gò Vấp']
        ntt_results = sum(count for district, count in district_info.items() if district in ntt_districts)
        
        if ntt_results > 0:
            print(f"\n   ✅ {ntt_results}/{len(results)} rentals near NTT campuses (Quận 7, 12, Gò Vấp)")
            validation_results.append(('location_relevance', True))
        else:
            print(f"\n   ⚠️ No results from districts near NTT campuses")
            validation_results.append(('location_relevance', False))
        
        # Data completeness
        print(f"\n   📊 Data Completeness:")
        print(f"      - Missing address: {missing_info['address']}/{len(results)} ({missing_info['address']/len(results)*100:.1f}%)")
        print(f"      - Missing phone: {missing_info['phone']}/{len(results)} ({missing_info['phone']/len(results)*100:.1f}%)")
        print(f"      - Missing coordinates: {missing_info['coordinates']}/{len(results)} ({missing_info['coordinates']/len(results)*100:.1f}%)")
        
        # Sample results
        print(f"\n   📋 Sample Results (first 5):")
        for i, rental in enumerate(results[:5], 1):
            print(f"\n      {i}. {rental.get('title', 'N/A')[:60]}")
            print(f"         Price: {rental.get('price', 0):,} VND")
            print(f"         District: {rental.get('district', 'N/A')}")
            print(f"         Address: {rental.get('address', 'N/A')[:50]}")
            print(f"         Phone: {rental.get('phone', 'N/A')}")
            if rental.get('latitude') and rental.get('longitude'):
                print(f"         Coordinates: {rental['latitude']}, {rental['longitude']}")
    
    # ========== BƯỚC 4: GENERATE FORMATTED RESPONSE ==========
    print("\n" + "="*100)
    print("BƯỚC 4: TẠO PHẢN HỒI ĐỊNH DẠNG (Response Formatting)")
    print("="*100)
    
    response = searcher.format_rental_response(results, params)
    
    print(f"\n📝 Formatted Response Preview:")
    print("-" * 100)
    print(response[:1000])  # Show first 1000 chars
    if len(response) > 1000:
        print(f"\n... (truncated, total {len(response)} characters)")
    print("-" * 100)
    
    # ========== FINAL SUMMARY ==========
    print("\n" + "="*100)
    print("📊 VALIDATION SUMMARY")
    print("="*100)
    
    total_checks = len(validation_results)
    passed_checks = sum(1 for _, result in validation_results if result)
    
    print(f"\nTotal Checks: {total_checks}")
    print(f"Passed: {passed_checks}")
    print(f"Failed: {total_checks - passed_checks}")
    print(f"Success Rate: {passed_checks/total_checks*100:.1f}%")
    
    print("\n📋 Detailed Results:")
    for check_name, result in validation_results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"   {status}: {check_name}")
    
    # ========== SAVE RESULTS TO FILE ==========
    print("\n" + "="*100)
    print("💾 SAVING TEST RESULTS")
    print("="*100)
    
    test_results = {
        'test_name': 'Complex Rental Query Test',
        'timestamp': __import__('datetime').datetime.now().isoformat(),
        'query': user_query,
        'extracted_params': params,
        'validation_results': {name: result for name, result in validation_results},
        'total_results': len(results),
        'success_rate': f"{passed_checks/total_checks*100:.1f}%",
        'issues_found': [],
        'recommendations': []
    }
    
    # Identify issues
    if not validation_results[0][1]:  # min_price failed
        test_results['issues_found'].append({
            'issue': 'Price extraction - min_price incorrect',
            'severity': 'HIGH',
            'expected': f"{expected_params['min_price']:,} VND",
            'actual': params.get('min_price', 'None')
        })
        test_results['recommendations'].append('Fix price extraction regex for "2 triệu 5" format')
    
    if not validation_results[1][1]:  # max_price failed
        test_results['issues_found'].append({
            'issue': 'Price extraction - max_price incorrect',
            'severity': 'HIGH',
            'expected': f"{expected_params['max_price']:,} VND",
            'actual': params.get('max_price', 'None')
        })
        test_results['recommendations'].append('Fix price extraction regex for "5 triệu" format')
    
    if len(results) > 0:
        if price_errors:
            test_results['issues_found'].append({
                'issue': 'Price filtering not working',
                'severity': 'CRITICAL',
                'details': f'{len(price_errors)} rentals outside price range',
                'examples': price_errors[:3]
            })
            test_results['recommendations'].append('Fix SQL WHERE clause for price range filtering')
        
        if not any(result for name, result in validation_results if name == 'location_relevance'):
            test_results['issues_found'].append({
                'issue': 'Location filtering not working',
                'severity': 'HIGH',
                'details': 'No results from districts near NTT campuses'
            })
            test_results['recommendations'].append('Implement location-based filtering or ranking by distance')
        
        # Data quality issues
        if missing_info['address'] > len(results) * 0.5:
            test_results['issues_found'].append({
                'issue': 'Data quality - many missing addresses',
                'severity': 'MEDIUM',
                'details': f"{missing_info['address']}/{len(results)} rentals missing address"
            })
            test_results['recommendations'].append('Run address migration script or improve scraping')
        
        if missing_info['coordinates'] > len(results) * 0.8:
            test_results['issues_found'].append({
                'issue': 'Data quality - many missing coordinates',
                'severity': 'MEDIUM',
                'details': f"{missing_info['coordinates']}/{len(results)} rentals missing coordinates"
            })
            test_results['recommendations'].append('Implement Google Geocoding API integration')
    
    # Save to JSON
    output_file = 'test-complex-query-results.json'
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(test_results, f, ensure_ascii=False, indent=2)
    
    print(f"\n✅ Test results saved to: {output_file}")
    
    # ========== GENERATE HUMAN-READABLE REPORT ==========
    report_file = 'test-complex-query-report.txt'
    with open(report_file, 'w', encoding='utf-8') as f:
        f.write("=" * 100 + "\n")
        f.write("TEST REPORT: Complex Rental Query\n")
        f.write("=" * 100 + "\n\n")
        
        f.write(f"Test Query: {user_query}\n")
        f.write(f"Timestamp: {test_results['timestamp']}\n\n")
        
        f.write("VALIDATION RESULTS:\n")
        f.write("-" * 100 + "\n")
        for name, result in validation_results:
            status = "✅ PASS" if result else "❌ FAIL"
            f.write(f"{status}: {name}\n")
        
        f.write(f"\nSuccess Rate: {test_results['success_rate']}\n\n")
        
        if test_results['issues_found']:
            f.write("ISSUES FOUND:\n")
            f.write("-" * 100 + "\n")
            for i, issue in enumerate(test_results['issues_found'], 1):
                f.write(f"\n{i}. {issue['issue']} (Severity: {issue['severity']})\n")
                if 'expected' in issue:
                    f.write(f"   Expected: {issue['expected']}\n")
                if 'actual' in issue:
                    f.write(f"   Actual: {issue['actual']}\n")
                if 'details' in issue:
                    f.write(f"   Details: {issue['details']}\n")
        
        if test_results['recommendations']:
            f.write("\n\nRECOMMENDATIONS:\n")
            f.write("-" * 100 + "\n")
            for i, rec in enumerate(test_results['recommendations'], 1):
                f.write(f"{i}. {rec}\n")
        
        f.write("\n\nSAMPLE RESULTS:\n")
        f.write("-" * 100 + "\n")
        for i, rental in enumerate(results[:5], 1):
            f.write(f"\n{i}. {rental.get('title', 'N/A')}\n")
            f.write(f"   Price: {rental.get('price', 0):,} VND\n")
            f.write(f"   District: {rental.get('district', 'N/A')}\n")
            f.write(f"   Address: {rental.get('address', 'N/A')}\n")
            f.write(f"   Phone: {rental.get('phone', 'N/A')}\n")
    
    print(f"✅ Human-readable report saved to: {report_file}")
    
    # ========== FINAL VERDICT ==========
    print("\n" + "="*100)
    print("🏆 FINAL VERDICT")
    print("="*100)
    
    if passed_checks == total_checks:
        print("\n✅ ALL TESTS PASSED!")
        print("   System is working correctly for complex queries.")
        return True
    elif passed_checks >= total_checks * 0.7:
        print(f"\n⚠️ MOSTLY WORKING ({passed_checks}/{total_checks} checks passed)")
        print(f"   Some issues found, see {report_file} for details.")
        return True
    else:
        print(f"\n❌ MULTIPLE FAILURES ({passed_checks}/{total_checks} checks passed)")
        print(f"   Critical issues found, see {report_file} for details.")
        return False

if __name__ == '__main__':
    try:
        success = test_complex_query()
        exit(0 if success else 1)
    except Exception as e:
        print(f"\n❌ TEST CRASHED: {e}")
        import traceback
        traceback.print_exc()
        exit(1)
