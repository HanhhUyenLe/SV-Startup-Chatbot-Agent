#!/usr/bin/env python
"""
Rental Scraper Scheduler
Automatically scrape rental listings at configured intervals
"""

import logging
import time
from datetime import datetime, timedelta
from typing import Dict, List, Optional
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.interval import IntervalTrigger
from apscheduler.triggers.cron import CronTrigger
from apscheduler.events import EVENT_JOB_EXECUTED, EVENT_JOB_ERROR

# Try relative import, fallback to absolute for standalone testing
try:
    from .chotot_api_scraper import ChototAPIScraper
    from .config import PRIORITY_DISTRICTS
except ImportError:
    import sys
    import os
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from chotot_api_scraper import ChototAPIScraper
    from config import PRIORITY_DISTRICTS


class RentalScraperScheduler:
    """
    Scheduler for automatic rental scraping
    
    Features:
    - Scheduled scraping at intervals
    - Rotating districts to avoid rate limits
    - Error handling and retry logic
    - Statistics tracking
    - Database integration
    """
    
    def __init__(self, 
                 interval_hours: int = 6,
                 max_pages_per_district: int = 5,
                 database_handler=None):
        """
        Initialize scheduler
        
        Args:
            interval_hours: Hours between scraping runs (default: 6)
            max_pages_per_district: Max pages to scrape per district (default: 5)
            database_handler: Optional database handler for saving results
        """
        self.logger = logging.getLogger('scrapers.scheduler')
        self.scheduler = BackgroundScheduler()
        self.scraper = ChototAPIScraper()
        
        # Configuration
        self.interval_hours = interval_hours
        self.max_pages_per_district = max_pages_per_district
        self.database_handler = database_handler
        
        # Priority districts (6 districts near NTT)
        self.priority_districts = [
            'Quận 1',
            'Quận 4',
            'Quận 7',
            'Quận 12',
            'Thủ Đức',
            'Quận Bình Thạnh'
        ]
        
        # Statistics
        self.stats = {
            'total_runs': 0,
            'successful_runs': 0,
            'failed_runs': 0,
            'total_rentals_scraped': 0,
            'total_rentals_saved': 0,
            'last_run': None,
            'next_run': None,
            'districts_scraped': {}
        }
        
        # Last scrape times (avoid scraping same district too frequently)
        self.last_scrape_times = {}
        
        self.logger.info(f"[INIT] Scheduler initialized (interval: {interval_hours}h, max_pages: {max_pages_per_district})")
    
    def start(self):
        """Start the scheduler"""
        # Add job with interval trigger
        self.scheduler.add_job(
            func=self.scrape_all_districts,
            trigger=IntervalTrigger(hours=self.interval_hours),
            id='scrape_all_districts',
            name='Scrape All Priority Districts',
            replace_existing=True,
            max_instances=1  # Only one instance at a time
        )
        
        # Add event listeners
        self.scheduler.add_listener(
            self._job_executed_listener,
            EVENT_JOB_EXECUTED | EVENT_JOB_ERROR
        )
        
        # Start scheduler
        self.scheduler.start()
        
        # Update next run time
        jobs = self.scheduler.get_jobs()
        if jobs:
            self.stats['next_run'] = jobs[0].next_run_time
        
        self.logger.info(f"[START] Scheduler started. Next run: {self.stats['next_run']}")
        self.logger.info(f"[START] Will scrape {len(self.priority_districts)} districts: {', '.join(self.priority_districts)}")
    
    def stop(self):
        """Stop the scheduler gracefully"""
        self.logger.info("[STOP] Stopping scheduler...")
        self.scheduler.shutdown(wait=True)
        self.logger.info("[STOP] Scheduler stopped")
    
    def scrape_all_districts(self):
        """
        Scrape all priority districts
        Called by scheduler at configured intervals
        """
        start_time = datetime.now()
        self.stats['total_runs'] += 1
        self.stats['last_run'] = start_time
        
        self.logger.info("=" * 60)
        self.logger.info(f"[RUN #{self.stats['total_runs']}] Starting scheduled scrape")
        self.logger.info(f"[RUN #{self.stats['total_runs']}] Time: {start_time}")
        self.logger.info("=" * 60)
        
        total_rentals = 0
        total_saved = 0
        success = True
        
        try:
            # Scrape each priority district
            for district in self.priority_districts:
                try:
                    # Check if we should skip this district (scraped too recently)
                    if self._should_skip_district(district):
                        self.logger.info(f"[SKIP] {district} (scraped recently)")
                        continue
                    
                    self.logger.info(f"\n[SCRAPING] {district}...")
                    
                    # Scrape district
                    rentals = self.scraper.scrape(
                        district=district,
                        max_pages=self.max_pages_per_district
                    )
                    
                    total_rentals += len(rentals)
                    
                    # Update district stats
                    if district not in self.stats['districts_scraped']:
                        self.stats['districts_scraped'][district] = {
                            'total_runs': 0,
                            'total_rentals': 0,
                            'last_scrape': None
                        }
                    
                    self.stats['districts_scraped'][district]['total_runs'] += 1
                    self.stats['districts_scraped'][district]['total_rentals'] += len(rentals)
                    self.stats['districts_scraped'][district]['last_scrape'] = datetime.now()
                    
                    # Update last scrape time
                    self.last_scrape_times[district] = datetime.now()
                    
                    # Save to database (if handler provided)
                    if self.database_handler and rentals:
                        saved_count = self._save_to_database(district, rentals)
                        total_saved += saved_count
                        self.logger.info(f"[SAVED] {saved_count}/{len(rentals)} rentals to database")
                    
                    self.logger.info(f"[SUCCESS] {district}: {len(rentals)} valid rentals")
                    
                    # Sleep between districts to avoid rate limits
                    time.sleep(2)
                    
                except Exception as e:
                    self.logger.error(f"[ERROR] Failed to scrape {district}: {e}")
                    success = False
                    continue
            
            # Update stats
            self.stats['total_rentals_scraped'] += total_rentals
            self.stats['total_rentals_saved'] += total_saved
            
            if success:
                self.stats['successful_runs'] += 1
            else:
                self.stats['failed_runs'] += 1
            
            # Log summary
            duration = (datetime.now() - start_time).total_seconds()
            self.logger.info("\n" + "=" * 60)
            self.logger.info(f"[SUMMARY] Run #{self.stats['total_runs']} complete")
            self.logger.info(f"[SUMMARY] Duration: {duration:.1f} seconds")
            self.logger.info(f"[SUMMARY] Total rentals: {total_rentals}")
            self.logger.info(f"[SUMMARY] Saved to DB: {total_saved}")
            self.logger.info(f"[SUMMARY] Success: {success}")
            self.logger.info("=" * 60)
            
        except Exception as e:
            self.logger.error(f"[ERROR] Scheduler run failed: {e}")
            self.stats['failed_runs'] += 1
    
    def scrape_district_now(self, district: str, max_pages: Optional[int] = None):
        """
        Scrape a specific district immediately (manual trigger)
        
        Args:
            district: District name
            max_pages: Optional override for max pages
            
        Returns:
            List of scraped rentals
        """
        self.logger.info(f"[MANUAL] Scraping {district} now...")
        
        pages = max_pages or self.max_pages_per_district
        rentals = self.scraper.scrape(district=district, max_pages=pages)
        
        # Save to database
        if self.database_handler and rentals:
            saved_count = self._save_to_database(district, rentals)
            self.logger.info(f"[SAVED] {saved_count}/{len(rentals)} rentals to database")
        
        # Update last scrape time
        self.last_scrape_times[district] = datetime.now()
        
        return rentals
    
    def _should_skip_district(self, district: str, min_hours: int = 3) -> bool:
        """
        Check if district was scraped too recently
        
        Args:
            district: District name
            min_hours: Minimum hours between scrapes (default: 3)
            
        Returns:
            True if should skip, False otherwise
        """
        if district not in self.last_scrape_times:
            return False
        
        last_scrape = self.last_scrape_times[district]
        time_since_scrape = datetime.now() - last_scrape
        
        return time_since_scrape < timedelta(hours=min_hours)
    
    def _save_to_database(self, district: str, rentals: List[Dict]) -> int:
        """
        Save rentals to database
        
        Args:
            district: District name
            rentals: List of rental dicts
            
        Returns:
            Number of rentals saved
        """
        if not self.database_handler:
            return 0
        
        saved_count = 0
        
        for rental in rentals:
            try:
                # Add metadata
                rental['data_source'] = 'scraped'
                rental['verified'] = False
                rental['scraped_district'] = district
                
                # Save to database
                result = self.database_handler.save_rental(rental)
                
                if result:
                    saved_count += 1
                    
            except Exception as e:
                self.logger.error(f"[DB ERROR] Failed to save rental: {e}")
                continue
        
        return saved_count
    
    def _job_executed_listener(self, event):
        """Listener for job execution events"""
        if event.exception:
            self.logger.error(f"[JOB ERROR] Job failed: {event.exception}")
        else:
            self.logger.debug(f"[JOB SUCCESS] Job executed successfully")
    
    def get_stats(self) -> Dict:
        """Get scheduler statistics"""
        return {
            **self.stats,
            'is_running': self.scheduler.running,
            'current_time': datetime.now()
        }
    
    def print_stats(self):
        """Print scheduler statistics"""
        stats = self.get_stats()
        
        print("\n" + "=" * 60)
        print("SCHEDULER STATISTICS")
        print("=" * 60)
        print(f"Status: {'Running' if stats['is_running'] else 'Stopped'}")
        print(f"Total runs: {stats['total_runs']}")
        print(f"Successful: {stats['successful_runs']}")
        print(f"Failed: {stats['failed_runs']}")
        print(f"Total rentals scraped: {stats['total_rentals_scraped']}")
        print(f"Total rentals saved: {stats['total_rentals_saved']}")
        print(f"Last run: {stats['last_run']}")
        print(f"Next run: {stats['next_run']}")
        
        if stats['districts_scraped']:
            print("\nDistricts:")
            for district, district_stats in stats['districts_scraped'].items():
                print(f"  {district}:")
                print(f"    Runs: {district_stats['total_runs']}")
                print(f"    Rentals: {district_stats['total_rentals']}")
                print(f"    Last: {district_stats['last_scrape']}")
        
        print("=" * 60)


# Simple database handler interface
class DatabaseHandler:
    """
    Interface for database operations
    Implement this in your actual database layer
    """
    
    def save_rental(self, rental: Dict) -> bool:
        """
        Save rental to database
        
        Args:
            rental: Rental dict with all fields
            
        Returns:
            True if saved, False otherwise
        """
        raise NotImplementedError("Implement in subclass")
    
    def get_rental_by_url(self, source_url: str) -> Optional[Dict]:
        """
        Get rental by source URL (for duplicate detection)
        
        Args:
            source_url: Source URL
            
        Returns:
            Rental dict or None
        """
        raise NotImplementedError("Implement in subclass")
    
    def update_rental(self, source_url: str, updates: Dict) -> bool:
        """
        Update existing rental
        
        Args:
            source_url: Source URL
            updates: Fields to update
            
        Returns:
            True if updated, False otherwise
        """
        raise NotImplementedError("Implement in subclass")


# Example usage
if __name__ == '__main__':
    import sys
    
    # Setup logging
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s [%(levelname)s] %(name)s: %(message)s',
        handlers=[
            logging.StreamHandler(sys.stdout)
        ]
    )
    
    print("=" * 60)
    print("RENTAL SCRAPER SCHEDULER TEST")
    print("=" * 60)
    
    # Create scheduler (without database for testing)
    scheduler = RentalScraperScheduler(
        interval_hours=6,
        max_pages_per_district=2
    )
    
    # Test manual scrape
    print("\nTest 1: Manual scrape of Quận 4")
    rentals = scheduler.scrape_district_now('Quận 4', max_pages=1)
    print(f"Result: {len(rentals)} valid rentals")
    
    # Print stats
    scheduler.print_stats()
    
    # Start scheduler (commented out - would run indefinitely)
    # print("\nStarting scheduler...")
    # scheduler.start()
    # 
    # try:
    #     # Keep running
    #     while True:
    #         time.sleep(60)
    # except KeyboardInterrupt:
    #     print("\nStopping scheduler...")
    #     scheduler.stop()
    
    print("\n[SUCCESS] Scheduler test complete!")
