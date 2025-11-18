#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
TEST DISTRICT FILTERING - Automated Verification Script
Kiểm tra scraper có filter đúng quận hay không
"""

import asyncio
import sys
import json
from typing import List, Dict
from agents.agent_tro import AgentTro
from utils.rental_search import RentalListing

# Test cases: {district: [expected_districts, excluded_districts]}
TEST_CASES = {
    "Quận 1": {
        "expected": ["quận 1", "q1", "q.1"],
        "excluded": ["quận 2", "quận 3", "thủ đức", "bình thạnh"],
        "expected_count_min": 5
    },
    "Quận 4": {
        "expected": ["quận 4", "q4", "q.4"],
        "excluded": ["quận 1", "quận 12", "thủ đức", "bình tân"],
        "expected_count_min": 5
    },
    "Quận 12": {
        "expected": ["quận 12", "q12", "q.12"],
        "excluded": ["quận 1", "quận 2", "thủ đức", "gò vấp"],
        "expected_count_min": 5
    },
    "Thủ Đức": {
        "expected": ["thủ đức", "thu duc", "tp. thủ đức"],
        "excluded": ["quận 1", "quận 2", "quận 12", "bình thạnh"],
        "expected_count_min": 5
    },
    "Bình Thạnh": {
        "expected": ["bình thạnh", "binh thanh", "q. bình thạnh"],
        "excluded": ["quận 1", "quận 4", "thủ đức", "gò vấp"],
        "expected_count_min": 5
    }
}


class DistrictFilterTester:
    """Test district filtering logic"""
    
    def __init__(self):
        self.agent = AgentTro(use_llm=False)  # Disable LLM for faster testing
        self.results = []
        
    async def test_district(self, district: str, test_config: Dict) -> Dict:
        """
        Test một quận cụ thể
        
        Returns:
            {
                'district': str,
                'passed': bool,
                'total_rentals': int,
                'wrong_district_count': int,
                'wrong_districts': List[str],
                'sample_correct': List[Dict],
                'sample_wrong': List[Dict],
                'error': str | None
            }
        """
        print(f"\n{'='*80}")
        print(f"🧪 TESTING: {district}")
        print(f"{'='*80}")
        
        try:
            # Scrape rentals
            print(f"📡 Scraping rentals for {district}...")
            rentals = await self.agent.search_rentals(
                district=district,
                min_price=None,
                max_price=None,
                min_area=None,
                max_area=None,
                limit=50  # Scrape more to ensure enough data
            )
            
            if not rentals:
                return {
                    'district': district,
                    'passed': False,
                    'total_rentals': 0,
                    'wrong_district_count': 0,
                    'wrong_districts': [],
                    'sample_correct': [],
                    'sample_wrong': [],
                    'error': 'No rentals returned'
                }
            
            print(f"✅ Got {len(rentals)} rentals")
            
            # Analyze districts
            wrong_districts = []
            wrong_district_names = []
            correct_rentals = []
            
            expected = test_config['expected']
            excluded = test_config['excluded']
            
            for rental in rentals:
                rental_district_lower = rental.district.lower().strip()
                
                # Check if rental district matches expected
                is_correct = any(exp in rental_district_lower for exp in expected)
                
                # Check if rental district is in excluded list (BUG!)
                is_wrong = any(exc in rental_district_lower for exc in excluded)
                
                if is_wrong or not is_correct:
                    wrong_districts.append({
                        'title': rental.title[:60],
                        'district': rental.district,
                        'address': rental.address[:80],
                        'source': rental.source
                    })
                    if rental.district not in wrong_district_names:
                        wrong_district_names.append(rental.district)
                else:
                    correct_rentals.append({
                        'title': rental.title[:60],
                        'district': rental.district,
                        'address': rental.address[:80],
                        'source': rental.source
                    })
            
            # Calculate pass/fail
            wrong_count = len(wrong_districts)
            correct_count = len(correct_rentals)
            total = len(rentals)
            accuracy = (correct_count / total * 100) if total > 0 else 0
            
            passed = (
                wrong_count == 0 and 
                correct_count >= test_config['expected_count_min']
            )
            
            # Print results
            print(f"\n📊 RESULTS:")
            print(f"   Total Rentals: {total}")
            print(f"   Correct: {correct_count} ({accuracy:.1f}%)")
            print(f"   Wrong: {wrong_count} ({100-accuracy:.1f}%)")
            print(f"   Expected Min: {test_config['expected_count_min']}")
            
            if wrong_count > 0:
                print(f"\n❌ WRONG DISTRICTS FOUND:")
                for wrong_district in wrong_district_names:
                    print(f"   - {wrong_district}")
                
                print(f"\n🔍 SAMPLE WRONG RENTALS (first 3):")
                for item in wrong_districts[:3]:
                    print(f"   📍 {item['title']}")
                    print(f"      District: {item['district']}")
                    print(f"      Address: {item['address']}")
                    print(f"      Source: {item['source']}")
                    print()
            
            if correct_count > 0:
                print(f"\n✅ SAMPLE CORRECT RENTALS (first 3):")
                for item in correct_rentals[:3]:
                    print(f"   📍 {item['title']}")
                    print(f"      District: {item['district']}")
                    print(f"      Address: {item['address']}")
                    print(f"      Source: {item['source']}")
                    print()
            
            if passed:
                print(f"✅ TEST PASSED: {district}")
            else:
                print(f"❌ TEST FAILED: {district}")
                if wrong_count > 0:
                    print(f"   Reason: Found {wrong_count} rentals from wrong districts")
                if correct_count < test_config['expected_count_min']:
                    print(f"   Reason: Only {correct_count} correct rentals (expected >= {test_config['expected_count_min']})")
            
            return {
                'district': district,
                'passed': passed,
                'total_rentals': total,
                'correct_count': correct_count,
                'wrong_district_count': wrong_count,
                'wrong_districts': wrong_district_names,
                'accuracy': accuracy,
                'sample_correct': correct_rentals[:3],
                'sample_wrong': wrong_districts[:3],
                'error': None
            }
            
        except Exception as e:
            print(f"❌ ERROR: {str(e)}")
            import traceback
            traceback.print_exc()
            
            return {
                'district': district,
                'passed': False,
                'total_rentals': 0,
                'wrong_district_count': 0,
                'wrong_districts': [],
                'sample_correct': [],
                'sample_wrong': [],
                'error': str(e)
            }
    
    async def run_all_tests(self):
        """Chạy tất cả test cases"""
        print("\n" + "="*80)
        print("🧪 DISTRICT FILTERING TEST SUITE")
        print("="*80)
        print(f"Test Cases: {len(TEST_CASES)}")
        print(f"Districts: {', '.join(TEST_CASES.keys())}")
        print("="*80)
        
        # Run tests
        for district, config in TEST_CASES.items():
            result = await self.test_district(district, config)
            self.results.append(result)
            
            # Small delay between tests
            await asyncio.sleep(2)
        
        # Print summary
        self.print_summary()
        
        # Save results to JSON
        self.save_results()
        
        return self.results
    
    def print_summary(self):
        """In tổng kết kết quả"""
        print("\n" + "="*80)
        print("📊 TEST SUMMARY")
        print("="*80)
        
        passed_count = sum(1 for r in self.results if r['passed'])
        failed_count = len(self.results) - passed_count
        error_count = sum(1 for r in self.results if r['error'] is not None)
        
        print(f"\nTotal Tests: {len(self.results)}")
        print(f"✅ Passed: {passed_count}")
        print(f"❌ Failed: {failed_count}")
        print(f"🚨 Errors: {error_count}")
        
        if passed_count == len(self.results):
            print(f"\n🎉 ALL TESTS PASSED! District filtering is working correctly!")
        else:
            print(f"\n⚠️ SOME TESTS FAILED! District filtering needs fixing!")
        
        print(f"\n{'District':<20} {'Status':<10} {'Total':<8} {'Correct':<10} {'Wrong':<8} {'Accuracy':<10}")
        print("-" * 80)
        
        for result in self.results:
            status = "✅ PASS" if result['passed'] else "❌ FAIL"
            district = result['district']
            total = result['total_rentals']
            correct = result.get('correct_count', 0)
            wrong = result['wrong_district_count']
            accuracy = result.get('accuracy', 0)
            
            print(f"{district:<20} {status:<10} {total:<8} {correct:<10} {wrong:<8} {accuracy:<9.1f}%")
        
        print("="*80)
        
        # Print failed tests details
        failed_tests = [r for r in self.results if not r['passed']]
        if failed_tests:
            print(f"\n❌ FAILED TESTS DETAILS:")
            for result in failed_tests:
                print(f"\n   District: {result['district']}")
                if result['error']:
                    print(f"   Error: {result['error']}")
                elif result['wrong_district_count'] > 0:
                    print(f"   Found rentals from wrong districts:")
                    for wrong_district in result['wrong_districts']:
                        print(f"      - {wrong_district}")
                    print(f"\n   Sample wrong rentals:")
                    for item in result['sample_wrong'][:2]:
                        print(f"      📍 {item['title']}")
                        print(f"         District: {item['district']}")
                        print(f"         Source: {item['source']}")
                elif result.get('correct_count', 0) < TEST_CASES[result['district']]['expected_count_min']:
                    print(f"   Not enough correct rentals: {result.get('correct_count', 0)} < {TEST_CASES[result['district']]['expected_count_min']}")
    
    def save_results(self):
        """Lưu kết quả vào file JSON"""
        filename = f"test_district_filtering_results_{asyncio.get_event_loop().time():.0f}.json"
        
        with open(filename, 'w', encoding='utf-8') as f:
            json.dump({
                'timestamp': asyncio.get_event_loop().time(),
                'total_tests': len(self.results),
                'passed': sum(1 for r in self.results if r['passed']),
                'failed': sum(1 for r in self.results if not r['passed']),
                'results': self.results
            }, f, ensure_ascii=False, indent=2)
        
        print(f"\n💾 Results saved to: {filename}")


async def main():
    """Main entry point"""
    # Parse arguments
    if len(sys.argv) > 1:
        # Test specific district
        district = " ".join(sys.argv[1:])
        
        if district not in TEST_CASES:
            print(f"❌ Unknown district: {district}")
            print(f"Available districts: {', '.join(TEST_CASES.keys())}")
            sys.exit(1)
        
        tester = DistrictFilterTester()
        result = await tester.test_district(district, TEST_CASES[district])
        
        if result['passed']:
            print(f"\n✅ TEST PASSED!")
            sys.exit(0)
        else:
            print(f"\n❌ TEST FAILED!")
            sys.exit(1)
    else:
        # Run all tests
        tester = DistrictFilterTester()
        results = await tester.run_all_tests()
        
        # Exit code based on results
        if all(r['passed'] for r in results):
            sys.exit(0)
        else:
            sys.exit(1)


if __name__ == "__main__":
    print("""
╔══════════════════════════════════════════════════════════════╗
║                                                              ║
║   🧪 DISTRICT FILTERING TEST SCRIPT                          ║
║                                                              ║
║   Purpose: Verify scraper filters rentals by district       ║
║   Author: AI Assistant                                       ║
║   Date: November 7, 2025                                     ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝

Usage:
  python test_district_filtering.py              # Test all districts
  python test_district_filtering.py "Quận 1"     # Test specific district
  python test_district_filtering.py "Thủ Đức"    # Test Thủ Đức

Test Cases:
""")
    for district, config in TEST_CASES.items():
        print(f"  - {district}: Expected min {config['expected_count_min']} rentals")
    
    print("\nStarting tests in 2 seconds...")
    print("Press Ctrl+C to cancel\n")
    
    try:
        import time
        time.sleep(2)
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\n\n⚠️ Tests cancelled by user")
        sys.exit(130)
