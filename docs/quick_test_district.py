#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
QUICK DISTRICT TEST - Test nhanh 1 quận
Usage: python quick_test_district.py "Quận 12"
"""

import asyncio
import sys
from agents.agent_tro import AgentTro


async def quick_test(district: str):
    """Test nhanh một quận"""
    print(f"\n🧪 QUICK TEST: {district}")
    print("="*60)
    
    agent = AgentTro(use_llm=False)
    
    print(f"📡 Scraping rentals...")
    rentals = await agent.search_rentals(
        district=district,
        min_price=None,
        max_price=None,
        min_area=None,
        max_area=None,
        limit=20
    )
    
    if not rentals:
        print("❌ No rentals found!")
        return False
    
    print(f"✅ Found {len(rentals)} rentals\n")
    
    # Check districts
    correct = 0
    wrong = 0
    
    district_lower = district.lower()
    
    print(f"{'#':<4} {'District':<20} {'Title':<50} {'Status':<10}")
    print("-"*90)
    
    for i, rental in enumerate(rentals, 1):
        rental_district_lower = rental.district.lower()
        
        # Simple check: district name in rental district
        is_correct = district_lower in rental_district_lower or rental_district_lower in district_lower
        
        # Also check district number
        if not is_correct and "quận" in district_lower:
            import re
            query_num = re.search(r'qu[aậ]n\s*(\d{1,2})', district_lower)
            rental_num = re.search(r'qu[aậ]n\s*(\d{1,2})', rental_district_lower)
            
            if query_num and rental_num:
                is_correct = (query_num.group(1) == rental_num.group(1))
        
        status = "✅ OK" if is_correct else "❌ WRONG"
        
        if is_correct:
            correct += 1
        else:
            wrong += 1
        
        title = rental.title[:47] + "..." if len(rental.title) > 50 else rental.title
        print(f"{i:<4} {rental.district:<20} {title:<50} {status:<10}")
    
    print("-"*90)
    print(f"\n📊 SUMMARY:")
    print(f"   Total: {len(rentals)}")
    print(f"   Correct: {correct} ({correct/len(rentals)*100:.1f}%)")
    print(f"   Wrong: {wrong} ({wrong/len(rentals)*100:.1f}%)")
    
    if wrong == 0:
        print(f"\n✅ PASSED! All rentals are from {district}")
        return True
    else:
        print(f"\n❌ FAILED! Found {wrong} rentals from wrong districts")
        return False


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python quick_test_district.py \"Quận 12\"")
        print("\nExamples:")
        print("  python quick_test_district.py \"Quận 1\"")
        print("  python quick_test_district.py \"Quận 4\"")
        print("  python quick_test_district.py \"Quận 12\"")
        print("  python quick_test_district.py \"Thủ Đức\"")
        sys.exit(1)
    
    district = " ".join(sys.argv[1:])
    
    try:
        passed = asyncio.run(quick_test(district))
        sys.exit(0 if passed else 1)
    except KeyboardInterrupt:
        print("\n\n⚠️ Test cancelled")
        sys.exit(130)
    except Exception as e:
        print(f"\n❌ ERROR: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
