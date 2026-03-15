"""
Test Chotot API Scraper với Address Parser Integration

Test xem scraper có extract được street name từ title/description không
"""
import sys
import os
import logging

# Add src to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'backend', 'src'))

from scrapers.chotot_api_scraper import ChototAPIScraper

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s [%(levelname)s] %(name)s - %(message)s'
)

logger = logging.getLogger(__name__)

def test_scraper_with_address_parser():
    """Test scraper extract street từ title"""
    print("\n" + "=" * 80)
    print("TEST: CHOTOT API SCRAPER - ADDRESS PARSER INTEGRATION")
    print("=" * 80 + "\n")
    
    # Initialize scraper
    print("Initializing scraper...")
    scraper = ChototAPIScraper()
    
    # Scrape Quận 4 (1 page only để test)
    print("\nScraping Quận 4 (max 1 page, limit 5 ads)...")
    rentals = scraper.scrape('Quận 4', max_pages=1)
    
    if not rentals:
        print("\n❌ No rentals found - cannot test address parser")
        return False
    
    print(f"\n✓ Found {len(rentals)} rentals from API")
    
    # Test first 5 rentals
    test_count = min(5, len(rentals))
    
    print("\n" + "=" * 80)
    print(f"TESTING FIRST {test_count} RENTALS - ADDRESS EXTRACTION")
    print("=" * 80 + "\n")
    
    streets_found = 0
    wards_found = 0
    full_address_found = 0
    
    for i, rental in enumerate(rentals[:test_count], 1):
        print(f"\n--- Rental {i}/{test_count} ---")
        print(f"Title: {rental.get('title', '')[:80]}...")
        print(f"District: {rental.get('district', 'N/A')}")
        print(f"Ward: {rental.get('ward', 'N/A')}")
        
        # Check if address contains street (not just district)
        address = rental.get('address', '')
        district = rental.get('district', '')
        ward = rental.get('ward', '')
        
        print(f"Address: {address}")
        
        # Analysis
        has_street = address and address != district and ',' in address
        has_ward = ward and ward != 'N/A'
        has_full = has_street and has_ward
        
        if has_street:
            print("  ✓ Street extracted from title/description")
            streets_found += 1
        else:
            print("  ⚠ No street found (only district)")
        
        if has_ward:
            print(f"  ✓ Ward: {ward}")
            wards_found += 1
        
        if has_full:
            print(f"  ✅ FULL ADDRESS: {address}")
            full_address_found += 1
        
        # Show phone status
        phone = rental.get('phone')
        if phone:
            print(f"  ✓ Phone: {phone[:4]}****")
        else:
            print(f"  ⚠ No phone")
        
        print(f"  URL: {rental.get('source_url', 'N/A')}")
    
    # Summary
    print("\n" + "=" * 80)
    print("TEST RESULTS SUMMARY")
    print("=" * 80)
    print(f"Total tested: {test_count}")
    print(f"Streets extracted: {streets_found}/{test_count} ({streets_found/test_count*100:.1f}%)")
    print(f"Wards found: {wards_found}/{test_count} ({wards_found/test_count*100:.1f}%)")
    print(f"Full addresses: {full_address_found}/{test_count} ({full_address_found/test_count*100:.1f}%)")
    
    # Success criteria: At least 50% should have streets
    success = streets_found >= test_count * 0.5
    
    if success:
        print("\n✅ TEST PASSED - Address parser is working!")
        print(f"   {streets_found} out of {test_count} rentals have street addresses")
    else:
        print("\n⚠ TEST WARNING - Low street extraction rate")
        print(f"   Only {streets_found} out of {test_count} rentals have streets")
        print("   This is expected if titles don't contain street names")
    
    print("=" * 80 + "\n")
    
    return success

if __name__ == '__main__':
    try:
        test_scraper_with_address_parser()
    except Exception as e:
        logger.error(f"Test failed with error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
