"""
Utility functions for scrapers
"""
import logging
from urllib.robotparser import RobotFileParser
from urllib.parse import urlparse

logger = logging.getLogger('scraper.utils')


def check_robots_txt(url: str, user_agent: str = '*') -> bool:
    """
    Kiểm tra xem có được phép scrape URL không (theo robots.txt)
    
    Args:
        url: URL cần kiểm tra
        user_agent: User agent string (mặc định '*')
        
    Returns:
        True nếu được phép, False nếu bị cấm
    """
    try:
        # Parse base URL
        parsed = urlparse(url)
        base_url = f"{parsed.scheme}://{parsed.netloc}"
        robots_url = f"{base_url}/robots.txt"
        
        logger.info(f"Checking robots.txt: {robots_url}")
        
        # Create parser
        rp = RobotFileParser()
        rp.set_url(robots_url)
        rp.read()
        
        # Check if allowed
        can_fetch = rp.can_fetch(user_agent, url)
        
        if can_fetch:
            logger.info(f"✓ Allowed to scrape: {url}")
        else:
            logger.warning(f"✗ Disallowed by robots.txt: {url}")
        
        return can_fetch
        
    except Exception as e:
        logger.error(f"Error checking robots.txt: {e}")
        # Nếu không có robots.txt hoặc lỗi, coi như được phép
        # (nhưng nên kiểm tra manual trước)
        logger.warning("Assuming allowed (no robots.txt or error)")
        return True


def get_existing_source_urls(db_connection) -> set:
    """
    Lấy danh sách source_url đã có trong database (để detect duplicate)
    
    Args:
        db_connection: MySQL connection object
        
    Returns:
        Set của source_url strings
    """
    try:
        cursor = db_connection.cursor()
        cursor.execute("SELECT source_url FROM rental_listings WHERE source_url IS NOT NULL")
        
        urls = set()
        for row in cursor.fetchall():
            urls.add(row[0])
        
        cursor.close()
        logger.info(f"Loaded {len(urls)} existing source URLs from database")
        
        return urls
        
    except Exception as e:
        logger.error(f"Error loading existing URLs: {e}")
        return set()


def clean_text(text: str) -> str:
    """
    Clean text: remove extra whitespace, newlines, etc.
    
    Args:
        text: Raw text
        
    Returns:
        Cleaned text
    """
    if not text:
        return ''
    
    # Remove extra whitespace
    text = ' '.join(text.split())
    
    # Strip
    text = text.strip()
    
    return text


def truncate_text(text: str, max_length: int = 500) -> str:
    """
    Truncate text to max length
    
    Args:
        text: Text to truncate
        max_length: Maximum length (default 500)
        
    Returns:
        Truncated text
    """
    if not text:
        return ''
    
    if len(text) <= max_length:
        return text
    
    return text[:max_length] + '...'
