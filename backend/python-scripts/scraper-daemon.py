#!/usr/bin/env python
"""
Rental Scraper Daemon - Entry point for PM2 deployment
Runs scheduler continuously with database persistence
"""

import sys
import os
import time
import signal
import logging
from datetime import datetime

# Add src to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'src'))

from scrapers.scheduler import RentalScraperScheduler
from scrapers.database_handler import MySQLRentalHandler

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s [%(levelname)s] %(message)s',
    handlers=[
        logging.FileHandler('logs/scraper-daemon.log'),
        logging.StreamHandler()
    ]
)

logger = logging.getLogger(__name__)

# Global scheduler instance for signal handling
scheduler = None

def signal_handler(signum, frame):
    """Handle shutdown signals gracefully"""
    logger.info(f"Received signal {signum}, shutting down gracefully...")
    if scheduler:
        scheduler.stop()
    logger.info("Scheduler stopped. Exiting.")
    sys.exit(0)

def main():
    """Main entry point"""
    global scheduler
    
    logger.info("=" * 70)
    logger.info("RENTAL SCRAPER DAEMON - Starting")
    logger.info("=" * 70)
    
    # Register signal handlers
    signal.signal(signal.SIGINT, signal_handler)   # Ctrl+C
    signal.signal(signal.SIGTERM, signal_handler)  # PM2 stop
    
    try:
        # Initialize database handler
        logger.info("Initializing database handler...")
        db_handler = MySQLRentalHandler(
            host=os.getenv('DB_HOST', 'localhost'),
            database=os.getenv('DB_NAME', 'ntt_student_support'),
            user=os.getenv('DB_USER', 'root'),
            password=os.getenv('DB_PASSWORD', '')
        )
        logger.info("[SUCCESS] Database handler ready")
        
        # Get initial stats
        stats = db_handler.get_stats()
        logger.info(f"Current database: {stats.get('total', 0)} rentals")
        
        # Initialize scheduler
        logger.info("Initializing scheduler...")
        scheduler = RentalScraperScheduler(
            interval_hours=int(os.getenv('SCRAPE_INTERVAL_HOURS', 6)),
            max_pages_per_district=int(os.getenv('MAX_PAGES_PER_DISTRICT', 5)),
            database_handler=db_handler
        )
        logger.info("[SUCCESS] Scheduler created")
        
        # Configuration summary
        logger.info("\nConfiguration:")
        logger.info(f"  Interval: {os.getenv('SCRAPE_INTERVAL_HOURS', 6)} hours")
        logger.info(f"  Max pages: {os.getenv('MAX_PAGES_PER_DISTRICT', 5)} per district")
        logger.info(f"  Districts: {len(scheduler.priority_districts)}")
        logger.info(f"  Database: {os.getenv('DB_NAME', 'ntt_student_support')}")
        
        # Start scheduler
        logger.info("\nStarting scheduler...")
        scheduler.start()
        logger.info("[SUCCESS] Scheduler running!")
        logger.info("Press Ctrl+C to stop\n")
        
        # Keep alive
        while True:
            time.sleep(60)  # Check every minute
            
            # Log stats every hour
            if int(time.time()) % 3600 < 60:
                sched_stats = scheduler.get_stats()
                db_stats = db_handler.get_stats()
                
                logger.info("\n" + "=" * 70)
                logger.info("HOURLY STATUS UPDATE")
                logger.info("=" * 70)
                logger.info(f"Scheduler runs: {sched_stats.get('total_runs', 0)}")
                logger.info(f"Successful: {sched_stats.get('successful_runs', 0)}")
                logger.info(f"Failed: {sched_stats.get('failed_runs', 0)}")
                logger.info(f"Database rentals: {db_stats.get('total', 0)}")
                logger.info(f"Active rentals: {db_stats.get('active', 0)}")
                logger.info("=" * 70 + "\n")
    
    except KeyboardInterrupt:
        logger.info("\nKeyboard interrupt received")
        if scheduler:
            scheduler.stop()
        logger.info("Scheduler stopped. Exiting.")
    
    except Exception as e:
        logger.error(f"Fatal error: {e}")
        import traceback
        traceback.print_exc()
        if scheduler:
            scheduler.stop()
        sys.exit(1)

if __name__ == '__main__':
    main()
