"""
SCRAPER AGENT - Thu thập dữ liệu phòng trọ tự động

Usage:
    python scraper-agent.py                      # Run với scheduler (mỗi 6h)
    python scraper-agent.py --once               # Run 1 lần rồi thoát
    python scraper-agent.py --district "Quận 4"  # Test 1 quận
    python scraper-agent.py --check-robots       # Check robots.txt
"""

import argparse
import logging
import sys
import os

# Add src to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'src'))

from scrapers.config import LOG_LEVEL, LOG_DIR
from scrapers.utils import check_robots_txt

# Setup logging
os.makedirs(LOG_DIR, exist_ok=True)

# Convert LOG_LEVEL string to logging constant
log_level = getattr(logging, LOG_LEVEL.upper(), logging.INFO)

logging.basicConfig(
    level=log_level,
    format='%(asctime)s [%(levelname)s] %(name)s: %(message)s',
    datefmt='%Y-%m-%d %H:%M:%S',
    handlers=[
        logging.FileHandler(os.path.join(LOG_DIR, 'scraper.log')),
        logging.StreamHandler(sys.stdout)
    ]
)

logger = logging.getLogger(__name__)


def test_base_scraper():
    """Test BaseScraper parsing functions"""
    from scrapers.base_scraper import BaseScraper
    
    class TestScraper(BaseScraper):
        def scrape(self, district, max_pages=3):
            return []
    
    scraper = TestScraper('test')
    
    print("\n=== TESTING PARSING FUNCTIONS ===\n")
    
    # Test parse_price
    test_prices = [
        "2.5 triệu/tháng",
        "3tr",
        "1,5 triệu",
        "800 nghìn",
        "4500000",
    ]
    
    print("1. Parse Price:")
    for price_text in test_prices:
        result = scraper.parse_price(price_text)
        print(f"   '{price_text}' → {result:,.0f} VNĐ")
    
    # Test parse_area
    test_areas = [
        "20 m²",
        "15.5m2",
        "25",
    ]
    
    print("\n2. Parse Area:")
    for area_text in test_areas:
        result = scraper.parse_area(area_text)
        print(f"   '{area_text}' → {result} m²")
    
    # Test clean_address
    test_addresses = [
        "123 Nguyễn Tất Thành, P.13, Q.4",
        "Đường ABC, Phường An Phú Đông, Quận 12",
        "456 Lê Văn Việt, Q. Thủ Đức",
    ]
    
    print("\n3. Clean Address:")
    for address in test_addresses:
        result = scraper.clean_address(address)
        print(f"   '{address}'")
        print(f"   → District: {result.get('district', 'N/A')}")
        print(f"   → Ward: {result.get('ward', 'N/A')}")
    
    # Test extract_amenities
    test_descriptions = [
        "Phòng có wifi, điều hòa, WC riêng",
        "Đầy đủ nội thất: giường, tủ quần áo, máy giặt, tủ lạnh",
    ]
    
    print("\n4. Extract Amenities:")
    for desc in test_descriptions:
        result = scraper.extract_amenities(desc)
        print(f"   '{desc}'")
        print(f"   → {', '.join(result)}")
    
    print("\n=== TEST COMPLETED ===\n")


def check_robots():
    """Check robots.txt for common rental websites"""
    websites = [
        'https://phongtro123.com',
        'https://muaban.net',
        'https://alonhadat.com.vn',
        'https://mogi.vn',
        'https://chotot.com',
    ]
    
    print("\n=== CHECKING ROBOTS.TXT ===\n")
    
    for url in websites:
        allowed = check_robots_txt(url)
        status = "✓ ALLOWED" if allowed else "✗ DISALLOWED"
        print(f"{status}: {url}")
    
    print("\n=== CHECK COMPLETED ===\n")


def main():
    parser = argparse.ArgumentParser(
        description='Scraper Agent for rental listings',
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  python scraper-agent.py --test          # Test parsing functions
  python scraper-agent.py --check-robots  # Check robots.txt
  python scraper-agent.py --district "Quận 4"  # Test scrape (coming soon)
        """
    )
    
    parser.add_argument('--test', action='store_true', help='Test parsing functions')
    parser.add_argument('--check-robots', action='store_true', help='Check robots.txt')
    parser.add_argument('--once', action='store_true', help='Run once and exit')
    parser.add_argument('--district', type=str, help='Test scrape single district')
    
    args = parser.parse_args()
    
    logger.info("="*60)
    logger.info("SCRAPER AGENT v1.0.0")
    logger.info("="*60)
    
    if args.test:
        # Test parsing functions
        test_base_scraper()
    
    elif args.check_robots:
        # Check robots.txt
        check_robots()
    
    elif args.district:
        # Test mode: scrape single district with Chotot API
        from scrapers.chotot_api_scraper import ChototAPIScraper
        
        logger.info(f"TEST MODE: Scraping {args.district} with Chotot API")
        
        scraper = ChototAPIScraper()
        success = scraper.test_api(args.district, max_ads=5)
        
        if success:
            print("\n✅ Chotot API test SUCCESSFUL!")
        else:
            print("\n❌ Chotot API test FAILED!")
            sys.exit(1)
    
    elif args.once:
        # Run once (coming in Day 4)
        logger.error("⚠️ Scheduler implementation coming in Day 4")
        print("\n✓ Structure is ready")
        print("✓ Next steps: Day 2 → Day 3 → Day 4")
    
    else:
        # Normal mode: start scheduler (coming in Day 4)
        logger.error("⚠️ Scheduler not implemented yet")
        print("\n📋 SCRAPER AGENT - DAY 1 SETUP COMPLETE")
        print("\nCreated:")
        print("  ✓ backend/src/scrapers/ directory")
        print("  ✓ base_scraper.py (with parsing utilities)")
        print("  ✓ config.py")
        print("  ✓ utils.py")
        print("  ✓ requirements-scraper.txt")
        print("\nNext steps:")
        print("  1. Install dependencies: pip install -r requirements-scraper.txt")
        print("  2. Test parsing: python scraper-agent.py --test")
        print("  3. Check robots.txt: python scraper-agent.py --check-robots")
        print("  4. Day 2: Implement phongtro123_scraper.py")


if __name__ == '__main__':
    main()
