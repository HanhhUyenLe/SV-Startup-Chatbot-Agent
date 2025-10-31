"""
Scraper Configuration
"""
import os
from dotenv import load_dotenv

load_dotenv()

# Scraper Settings
SCRAPER_ENABLED = os.getenv('SCRAPER_ENABLED', 'true').lower() == 'true'
SCRAPER_INTERVAL_HOURS = int(os.getenv('SCRAPER_INTERVAL_HOURS', '6'))
SCRAPER_MAX_PAGES = int(os.getenv('SCRAPER_MAX_PAGES', '2'))
SCRAPER_DELAY_SECONDS = int(os.getenv('SCRAPER_DELAY_SECONDS', '2'))

# Google Maps API
GOOGLE_MAPS_API_KEY = os.getenv('GOOGLE_MAPS_API_KEY', '')

# Alert Settings
ALERT_EMAIL = os.getenv('ALERT_EMAIL', 'admin@ntt.edu.vn')

# Database
DB_HOST = os.getenv('DB_HOST', 'localhost')
DB_USER = os.getenv('DB_USER', 'root')
DB_PASSWORD = os.getenv('DB_PASSWORD', '')
DB_NAME = os.getenv('DB_NAME', 'ntt_support')

# Logging
LOG_LEVEL = os.getenv('LOG_LEVEL', 'INFO')
LOG_DIR = 'logs/scraper'

# Priority Districts (gần 4 cơ sở NTT)
PRIORITY_DISTRICTS = [
    'Quận 4',              # Cơ sở chính - 300A Nguyễn Tất Thành
    'Quận 1',              # Gần cơ sở chính
    'Quận 12',             # Cơ sở An Phú Đông - 331 QL1A
    'Quận 7',              # Cơ sở Nguyễn Hữu Thọ - 458/3F
    'Thành Phố Thủ Đức',   # Cơ sở KCN Cao - Đường D2
    'Quận Bình Thạnh',     # Gần nhiều cơ sở
]

# Valid Districts in HCM
VALID_DISTRICTS = [
    'Quận 1', 'Quận 2', 'Quận 3', 'Quận 4', 'Quận 5',
    'Quận 6', 'Quận 7', 'Quận 8', 'Quận 9', 'Quận 10',
    'Quận 11', 'Quận 12', 'Quận Bình Thạnh', 'Quận Tân Bình',
    'Quận Tân Phú', 'Quận Phú Nhuận', 'Quận Gò Vấp',
    'Quận Bình Tân', 'Thành Phố Thủ Đức',
    'Huyện Bình Chánh', 'Huyện Hóc Môn', 'Huyện Củ Chi',
    'Huyện Nhà Bè', 'Huyện Cần Giờ'
]

# HCM Coordinate Bounds (for validation)
HCM_LAT_MIN = 10.3
HCM_LAT_MAX = 11.2
HCM_LNG_MIN = 106.3
HCM_LNG_MAX = 107.0

# User Agent
USER_AGENT = 'NTT-Student-Support-Bot/1.0 (Educational Purpose)'
