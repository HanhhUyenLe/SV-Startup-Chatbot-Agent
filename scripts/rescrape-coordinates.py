"""
RE-SCRAPE COORDINATES for all rentals missing lat/lon
Fetches coordinates from Chotot API and updates database
Target: 338 rentals (90.9% of total)
"""

import mysql.connector
import requests
import re
import time
from typing import Optional, Tuple

class CoordinateReScaper:
    """Re-scrape coordinates for existing rentals"""
    
    def __init__(self):
        self.db_config = {
            'host': 'localhost',
            'user': 'root',
            'password': '',
            'database': 'ntt_student_support'
        }
        self.chotot_api = "https://gateway.chotot.com/v1/public/ad-listing"
        self.headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
        
        # Statistics
        self.total_missing = 0
        self.processed = 0
        self.updated = 0
        self.failed = 0
        self.no_chotot_id = 0
    
    def extract_chotot_id(self, source_url: str) -> Optional[str]:
        """
        Extract Chotot ID from URL
        Example: https://www.chotot.com/127545893.htm -> 127545893
        """
        if not source_url:
            return None
        
        # Match pattern: /XXXXXXXX.htm or /XXXXXXXX
        match = re.search(r'/(\d{6,10})(?:\.htm)?', source_url)
        if match:
            return match.group(1)
        return None
    
    def fetch_coordinates_from_chotot(self, chotot_id: str) -> Optional[Tuple[float, float]]:
        """
        Fetch coordinates from Chotot API
        Returns: (latitude, longitude) or None
        """
        try:
            url = f"{self.chotot_api}/{chotot_id}"
            response = requests.get(url, headers=self.headers, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                
                # Extract coordinates
                lat = data.get('ad', {}).get('latitude')
                lon = data.get('ad', {}).get('longitude')
                
                if lat and lon:
                    return (float(lat), float(lon))
            
            return None
            
        except Exception as e:
            print(f"   ❌ API Error for {chotot_id}: {e}")
            return None
    
    def get_rentals_missing_coordinates(self, start_from_id: int = None):
        """Get all rentals without coordinates, optionally starting from a specific ID"""
        conn = mysql.connector.connect(**self.db_config)
        cursor = conn.cursor(dictionary=True)
        
        query = """
            SELECT id, title, district, source_url 
            FROM rentals 
            WHERE (latitude IS NULL OR longitude IS NULL)
            AND is_active = TRUE
        """
        
        if start_from_id:
            query += f" AND id >= {start_from_id}"
        
        query += " ORDER BY id"
        
        cursor.execute(query)
        rentals = cursor.fetchall()
        
        cursor.close()
        conn.close()
        
        return rentals
    
    def update_coordinates(self, rental_id: int, latitude: float, longitude: float) -> bool:
        """Update coordinates in database with retry logic"""
        max_retries = 3
        
        for attempt in range(max_retries):
            try:
                conn = mysql.connector.connect(**self.db_config)
                cursor = conn.cursor()
                
                query = """
                    UPDATE rentals 
                    SET latitude = %s, longitude = %s, updated_at = NOW()
                    WHERE id = %s
                """
                
                cursor.execute(query, (latitude, longitude, rental_id))
                conn.commit()
                
                cursor.close()
                conn.close()
                
                return True
                
            except mysql.connector.Error as e:
                if attempt < max_retries - 1:
                    print(f"   ⚠️  DB connection failed (attempt {attempt + 1}/{max_retries}), retrying...")
                    time.sleep(2)  # Wait 2 seconds before retry
                    continue
                else:
                    print(f"   ❌ DB Error for rental {rental_id} after {max_retries} attempts: {e}")
                    return False
            except Exception as e:
                print(f"   ❌ Unexpected error for rental {rental_id}: {e}")
                return False
        
        return False
    
    def run(self, start_from_id: int = None):
        """Main re-scrape process with resume capability"""
        print("🚀 STARTING COORDINATE RE-SCRAPE\n")
        print("=" * 60)
        
        if start_from_id:
            print(f"📌 RESUME MODE: Starting from rental ID {start_from_id}")
        
        # Get rentals
        rentals = self.get_rentals_missing_coordinates(start_from_id)
        self.total_missing = len(rentals)
        
        print(f"📊 Found {self.total_missing} rentals missing coordinates")
        if start_from_id:
            print(f"   (Remaining after ID {start_from_id})")
        print(f"🎯 Target: Update all to 100% coverage\n")
        print("=" * 60 + "\n")
        
        # Process each rental
        for rental in rentals:
            self.processed += 1
            rental_id = rental['id']
            title = rental['title'][:50]
            district = rental['district']
            source_url = rental['source_url']
            
            print(f"[{self.processed}/{self.total_missing}] Processing ID {rental_id}...")
            print(f"   📍 {district} - {title}...")
            
            # Extract Chotot ID
            chotot_id = self.extract_chotot_id(source_url)
            
            if not chotot_id:
                print(f"   ⚠️  No Chotot ID in URL: {source_url}")
                self.no_chotot_id += 1
                self.failed += 1
                print()
                continue
            
            print(f"   🔍 Chotot ID: {chotot_id}")
            
            # Fetch coordinates from API
            coords = self.fetch_coordinates_from_chotot(chotot_id)
            
            if coords:
                lat, lon = coords
                print(f"   ✅ Found coordinates: {lat}, {lon}")
                
                # Update database
                if self.update_coordinates(rental_id, lat, lon):
                    print(f"   💾 Database updated!")
                    self.updated += 1
                else:
                    self.failed += 1
            else:
                print(f"   ❌ No coordinates found in Chotot API")
                self.failed += 1
            
            print()
            
            # Rate limiting (be nice to Chotot API)
            time.sleep(0.5)  # 500ms between requests
            
            # Progress summary every 50 rentals
            if self.processed % 50 == 0:
                self.print_progress()
        
        # Final summary
        self.print_final_summary()
    
    def print_progress(self):
        """Print progress update"""
        print("\n" + "=" * 60)
        print(f"📊 PROGRESS UPDATE - {self.processed}/{self.total_missing} processed")
        print("=" * 60)
        print(f"   ✅ Updated: {self.updated}")
        print(f"   ❌ Failed: {self.failed}")
        print(f"   ⚠️  No Chotot ID: {self.no_chotot_id}")
        print(f"   📈 Success rate: {self.updated/self.processed*100:.1f}%")
        print("=" * 60 + "\n")
    
    def print_final_summary(self):
        """Print final statistics"""
        print("\n" + "=" * 60)
        print("🎉 RE-SCRAPE COMPLETE!")
        print("=" * 60)
        print(f"\n📊 FINAL STATISTICS:")
        print(f"   Total processed: {self.processed}")
        print(f"   ✅ Successfully updated: {self.updated}")
        print(f"   ❌ Failed: {self.failed}")
        print(f"   ⚠️  No Chotot ID: {self.no_chotot_id}")
        print(f"\n📈 Success rate: {self.updated/self.processed*100:.1f}%")
        
        # Check current coverage
        conn = mysql.connector.connect(**self.db_config)
        cursor = conn.cursor()
        
        cursor.execute("SELECT COUNT(*) FROM rentals")
        total = cursor.fetchone()[0]
        
        cursor.execute("""
            SELECT COUNT(*) FROM rentals 
            WHERE latitude IS NOT NULL AND longitude IS NOT NULL
        """)
        with_coords = cursor.fetchone()[0]
        
        cursor.close()
        conn.close()
        
        print(f"\n🗺️  COORDINATE COVERAGE:")
        print(f"   Total rentals: {total}")
        print(f"   WITH coordinates: {with_coords} ({with_coords/total*100:.1f}%)")
        print(f"   WITHOUT coordinates: {total - with_coords} ({(total-with_coords)/total*100:.1f}%)")
        print("\n" + "=" * 60)
        
        if with_coords / total >= 0.95:
            print("\n🎉 EXCELLENT! 95%+ coverage achieved!")
            print("✅ Google Maps links will be accurate for most rentals!")
        elif with_coords / total >= 0.80:
            print("\n👍 GOOD! 80%+ coverage achieved!")
            print("⚠️  Some rentals may still use text address fallback")
        else:
            print("\n⚠️  Coverage below 80% - may need manual intervention")


if __name__ == "__main__":
    import sys
    
    scraper = CoordinateReScaper()
    
    # Check if resume ID provided
    start_from = None
    if len(sys.argv) > 1:
        try:
            start_from = int(sys.argv[1])
            print(f"\n✅ RESUME MODE: Will start from rental ID {start_from}")
        except ValueError:
            print("\n⚠️  Invalid rental ID, starting from beginning")
    
    if not start_from:
        print("\n⚠️  WARNING: This will update rentals in the database!")
        print("⏱️  Estimated time: ~3-5 minutes")
        print("\n💡 TIP: To resume from a specific ID, run: python rescrape-coordinates.py <rental_id>")
        print("\nPress ENTER to start or Ctrl+C to cancel...")
        input()
    
    try:
        scraper.run(start_from)
    except KeyboardInterrupt:
        print("\n\n⚠️  INTERRUPTED by user")
        print(f"📊 Progress: {scraper.processed}/{scraper.total_missing} processed")
        print(f"✅ Updated: {scraper.updated}")
        print(f"❌ Failed: {scraper.failed}")
        print(f"\n💡 To resume, run: python rescrape-coordinates.py {scraper.processed + 1}")
    except Exception as e:
        print(f"\n\n❌ FATAL ERROR: {e}")
        print(f"📊 Progress: {scraper.processed}/{scraper.total_missing} processed")
        print(f"✅ Updated: {scraper.updated}")
        print(f"❌ Failed: {scraper.failed}")
