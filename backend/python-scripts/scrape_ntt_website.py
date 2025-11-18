"""
Web Scraper cho website NTT (ntt.edu.vn)
Thu thập dữ liệu tự động: tuyển sinh, điểm chuẩn, lãnh đạo, cơ sở vật chất, đối tác
"""

import requests
from bs4 import BeautifulSoup
import json
import re
import time
from datetime import datetime
from urllib.parse import urljoin
import mysql.connector
from typing import Dict, List, Optional
import logging

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('scraper.log'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)


class NTTWebScraper:
    """Web scraper cho website Đại học Nguyễn Tất Thành"""
    
    def __init__(self, base_url: str = "https://ntt.edu.vn"):
        self.base_url = base_url
        self.session = requests.Session()
        self.session.headers.update({
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'vi-VN,vi;q=0.9,en-US;q=0.8,en;q=0.7'
        })
        
    def fetch_page(self, url: str, retries: int = 3) -> Optional[BeautifulSoup]:
        """Fetch và parse HTML page với retry logic"""
        for attempt in range(retries):
            try:
                response = self.session.get(url, timeout=15)
                response.raise_for_status()
                response.encoding = 'utf-8'
                
                logger.info(f"✅ Fetched: {url}")
                return BeautifulSoup(response.content, 'html.parser')
                
            except requests.RequestException as e:
                logger.warning(f"⚠️ Attempt {attempt + 1}/{retries} failed for {url}: {e}")
                if attempt < retries - 1:
                    time.sleep(2 ** attempt)  # Exponential backoff
                else:
                    logger.error(f"❌ Failed to fetch {url} after {retries} attempts")
                    return None
    
    def scrape_admission_methods(self) -> List[Dict]:
        """Thu thập phương thức tuyển sinh"""
        logger.info("🔍 Scraping admission methods...")
        url = urljoin(self.base_url, "/tuyen-sinh/phuong-thuc-tuyen-sinh")
        soup = self.fetch_page(url)
        
        if not soup:
            return []
        
        methods = []
        
        # Tìm sections chứa phương thức
        sections = soup.find_all(['div', 'section'], class_=re.compile(r'method|phuong-thuc|admission'))
        
        for idx, section in enumerate(sections[:5], 1):  # Giới hạn 5 phương thức
            title_elem = section.find(['h2', 'h3', 'h4'])
            desc_elem = section.find(['p', 'div'], class_=re.compile(r'desc|content|text'))
            
            if title_elem:
                method = {
                    'method_name': self.clean_text(title_elem.get_text()),
                    'icon': self._get_icon_for_method(idx),
                    'description': self.clean_text(desc_elem.get_text()) if desc_elem else '',
                    'requirements': self._extract_requirements(section),
                    'display_order': idx,
                    'status': 'active'
                }
                methods.append(method)
                logger.info(f"  ✓ Found: {method['method_name']}")
        
        # Fallback: Nếu không tìm thấy, dùng text search
        if not methods:
            methods = self._fallback_admission_methods(soup)
        
        return methods
    
    def scrape_admission_timeline(self) -> List[Dict]:
        """Thu thập lịch trình tuyển sinh"""
        logger.info("🔍 Scraping admission timeline...")
        url = urljoin(self.base_url, "/tuyen-sinh/lich-trinh-tuyen-sinh")
        soup = self.fetch_page(url)
        
        if not soup:
            return []
        
        timeline = []
        current_year = datetime.now().year
        
        # Tìm table hoặc list chứa lịch trình
        tables = soup.find_all('table')
        lists = soup.find_all(['ul', 'ol'], class_=re.compile(r'timeline|schedule|lich-trinh'))
        
        # Parse từ table
        for table in tables:
            rows = table.find_all('tr')[1:]  # Skip header
            for row in rows:
                cols = row.find_all(['td', 'th'])
                if len(cols) >= 3:
                    event = {
                        'year': current_year,
                        'month': self._extract_month(cols[0].get_text()),
                        'event_name': self.clean_text(cols[1].get_text()),
                        'description': self.clean_text(cols[2].get_text()) if len(cols) > 2 else '',
                        'status': 'upcoming',
                        'display_order': len(timeline) + 1
                    }
                    timeline.append(event)
        
        # Parse từ list
        for ul in lists:
            items = ul.find_all('li')
            for item in items:
                text = self.clean_text(item.get_text())
                if self._is_timeline_event(text):
                    event = {
                        'year': current_year,
                        'month': self._extract_month(text),
                        'event_name': text[:100],
                        'description': text,
                        'status': 'upcoming',
                        'display_order': len(timeline) + 1
                    }
                    timeline.append(event)
        
        if timeline:
            logger.info(f"  ✓ Found {len(timeline)} timeline events")
        
        return timeline
    
    def scrape_admission_scores(self) -> List[Dict]:
        """Thu thập điểm chuẩn"""
        logger.info("🔍 Scraping admission scores...")
        scores = []
        
        # Thu thập 3 năm gần nhất
        current_year = datetime.now().year
        years = [current_year - 1, current_year - 2, current_year - 3]
        
        for year in years:
            url = urljoin(self.base_url, f"/tuyen-sinh/diem-chuan-{year}")
            soup = self.fetch_page(url)
            
            if not soup:
                continue
            
            # Tìm tables chứa điểm chuẩn
            tables = soup.find_all('table')
            
            for table in tables:
                rows = table.find_all('tr')[1:]  # Skip header
                for row in rows:
                    cols = row.find_all(['td', 'th'])
                    if len(cols) >= 3:
                        score_data = {
                            'major_name': self.clean_text(cols[0].get_text()),
                            'major_code': self._extract_major_code(cols[0].get_text()),
                            'year': year,
                            'combination': self.clean_text(cols[1].get_text()) if len(cols) > 1 else 'A00',
                            'score': self._extract_score(cols[2].get_text() if len(cols) > 2 else ''),
                            'notes': self.clean_text(cols[3].get_text()) if len(cols) > 3 else None
                        }
                        
                        if score_data['score'] and score_data['score'] > 0:
                            scores.append(score_data)
            
            logger.info(f"  ✓ Found {len([s for s in scores if s['year'] == year])} scores for {year}")
        
        return scores
    
    def scrape_leaders(self) -> List[Dict]:
        """Thu thập thông tin lãnh đạo"""
        logger.info("🔍 Scraping leaders...")
        url = urljoin(self.base_url, "/gioi-thieu/lanh-dao")
        soup = self.fetch_page(url)
        
        if not soup:
            return []
        
        leaders = []
        
        # Tìm sections chứa thông tin lãnh đạo
        leader_sections = soup.find_all(['div', 'section'], class_=re.compile(r'leader|lanh-dao|profile'))
        
        for idx, section in enumerate(leader_sections[:10], 1):
            name_elem = section.find(['h2', 'h3', 'h4', 'strong'])
            position_elem = section.find(['p', 'span'], class_=re.compile(r'position|title|chuc-vu'))
            bio_elem = section.find(['p', 'div'], class_=re.compile(r'bio|content|desc'))
            img_elem = section.find('img')
            
            if name_elem:
                leader = {
                    'full_name': self.clean_text(name_elem.get_text()),
                    'position_title': self.clean_text(position_elem.get_text()) if position_elem else 'Lãnh đạo',
                    'bio': self.clean_text(bio_elem.get_text()[:500]) if bio_elem else None,
                    'photo_url': urljoin(self.base_url, img_elem['src']) if img_elem and img_elem.get('src') else None,
                    'display_order': idx
                }
                leaders.append(leader)
                logger.info(f"  ✓ Found: {leader['full_name']} - {leader['position_title']}")
        
        return leaders
    
    def scrape_facilities(self) -> List[Dict]:
        """Thu thập cơ sở vật chất"""
        logger.info("🔍 Scraping facilities...")
        url = urljoin(self.base_url, "/gioi-thieu/co-so-vat-chat")
        soup = self.fetch_page(url)
        
        if not soup:
            return []
        
        facilities = []
        
        # Tìm sections chứa cơ sở vật chất
        sections = soup.find_all(['div', 'section'], class_=re.compile(r'facility|co-so|infrastructure'))
        
        for idx, section in enumerate(sections[:10], 1):
            title_elem = section.find(['h2', 'h3', 'h4'])
            desc_elem = section.find(['p', 'div'], class_=re.compile(r'desc|content'))
            img_elem = section.find('img')
            
            if title_elem:
                facility = {
                    'facility_name': self.clean_text(title_elem.get_text()),
                    'icon': self._get_icon_for_facility(title_elem.get_text()),
                    'description': self.clean_text(desc_elem.get_text()[:300]) if desc_elem else '',
                    'photo_url': urljoin(self.base_url, img_elem['src']) if img_elem and img_elem.get('src') else None,
                    'display_order': idx
                }
                facilities.append(facility)
                logger.info(f"  ✓ Found: {facility['facility_name']}")
        
        return facilities
    
    def scrape_partners(self) -> List[Dict]:
        """Thu thập đối tác"""
        logger.info("🔍 Scraping partners...")
        url = urljoin(self.base_url, "/hop-tac/doi-tac")
        soup = self.fetch_page(url)
        
        if not soup:
            return []
        
        partners = []
        
        # Tìm logos hoặc danh sách đối tác
        partner_sections = soup.find_all(['div', 'section'], class_=re.compile(r'partner|doi-tac|logo'))
        
        for idx, section in enumerate(partner_sections[:20], 1):
            name_elem = section.find(['h3', 'h4', 'p', 'span'])
            img_elem = section.find('img')
            link_elem = section.find('a')
            
            if name_elem or img_elem:
                partner = {
                    'partner_name': self.clean_text(name_elem.get_text()) if name_elem else f'Partner {idx}',
                    'partner_type': self._guess_partner_type(section.get_text()),
                    'website': link_elem['href'] if link_elem and link_elem.get('href') else None,
                    'logo_url': urljoin(self.base_url, img_elem['src']) if img_elem and img_elem.get('src') else None,
                    'display_order': idx,
                    'status': 'active'
                }
                partners.append(partner)
                logger.info(f"  ✓ Found: {partner['partner_name']}")
        
        return partners
    
    def scrape_contact_info(self) -> Dict:
        """Thu thập thông tin liên hệ"""
        logger.info("🔍 Scraping contact info...")
        url = urljoin(self.base_url, "/lien-he")
        soup = self.fetch_page(url)
        
        if not soup:
            return {}
        
        contact_info = {
            'address': self._extract_address(soup),
            'phone': self._extract_phone(soup),
            'hotline': self._extract_hotline(soup),
            'email': self._extract_email(soup),
            'fax': self._extract_fax(soup),
            'website': self.base_url,
            'office_hours': self._extract_office_hours(soup),
            'facebook_url': self._extract_social(soup, 'facebook'),
            'youtube_url': self._extract_social(soup, 'youtube'),
            'google_maps_url': self._extract_google_maps(soup)
        }
        
        logger.info(f"  ✓ Contact info collected")
        return contact_info
    
    def scrape_faqs(self) -> List[Dict]:
        """Thu thập FAQs"""
        logger.info("🔍 Scraping FAQs...")
        url = urljoin(self.base_url, "/tuyen-sinh/cau-hoi-thuong-gap")
        soup = self.fetch_page(url)
        
        if not soup:
            return []
        
        faqs = []
        
        # Tìm accordion hoặc list FAQs
        faq_sections = soup.find_all(['div', 'section'], class_=re.compile(r'faq|accordion|question'))
        
        for idx, section in enumerate(faq_sections[:20], 1):
            question_elem = section.find(['h3', 'h4', 'strong'], class_=re.compile(r'question|q'))
            answer_elem = section.find(['p', 'div'], class_=re.compile(r'answer|a|content'))
            
            if question_elem and answer_elem:
                faq = {
                    'category': 'Tuyển sinh',
                    'question': self.clean_text(question_elem.get_text()),
                    'answer': self.clean_text(answer_elem.get_text()),
                    'display_order': idx
                }
                faqs.append(faq)
                logger.info(f"  ✓ Found FAQ: {faq['question'][:50]}...")
        
        return faqs
    
    # ===================== HELPER METHODS =====================
    
    def clean_text(self, text: str) -> str:
        """Làm sạch text"""
        if not text:
            return ''
        text = re.sub(r'\s+', ' ', text)
        text = text.strip()
        return text
    
    def _get_icon_for_method(self, index: int) -> str:
        """Map icon cho phương thức tuyển sinh"""
        icons = ['school', 'assignment', 'psychology', 'emoji_events', 'workspace_premium']
        return icons[index - 1] if index <= len(icons) else 'description'
    
    def _get_icon_for_facility(self, name: str) -> str:
        """Map icon cho cơ sở vật chất"""
        name_lower = name.lower()
        if 'thư viện' in name_lower or 'library' in name_lower:
            return 'library_books'
        elif 'phòng máy' in name_lower or 'lab' in name_lower:
            return 'computer'
        elif 'phòng thí nghiệm' in name_lower:
            return 'science'
        elif 'căn tin' in name_lower or 'canteen' in name_lower:
            return 'restaurant'
        elif 'thể thao' in name_lower or 'sport' in name_lower:
            return 'sports_soccer'
        elif 'ký túc' in name_lower or 'dorm' in name_lower:
            return 'hotel'
        else:
            return 'domain'
    
    def _extract_requirements(self, section) -> Optional[str]:
        """Trích xuất yêu cầu từ section"""
        req_elem = section.find(['ul', 'ol', 'div'], class_=re.compile(r'requirement|yeu-cau'))
        if req_elem:
            items = req_elem.find_all('li')
            if items:
                reqs = [self.clean_text(item.get_text()) for item in items]
                return json.dumps({'requirements': reqs}, ensure_ascii=False)
        return None
    
    def _extract_month(self, text: str) -> int:
        """Trích xuất tháng từ text"""
        months = {
            'tháng 1': 1, 'tháng 2': 2, 'tháng 3': 3, 'tháng 4': 4,
            'tháng 5': 5, 'tháng 6': 6, 'tháng 7': 7, 'tháng 8': 8,
            'tháng 9': 9, 'tháng 10': 10, 'tháng 11': 11, 'tháng 12': 12,
            'january': 1, 'february': 2, 'march': 3, 'april': 4,
            'may': 5, 'june': 6, 'july': 7, 'august': 8,
            'september': 9, 'october': 10, 'november': 11, 'december': 12
        }
        
        text_lower = text.lower()
        for month_str, month_num in months.items():
            if month_str in text_lower:
                return month_num
        
        # Fallback: search số tháng
        match = re.search(r'(\d{1,2})/\d{4}', text)
        if match:
            return int(match.group(1))
        
        return datetime.now().month
    
    def _is_timeline_event(self, text: str) -> bool:
        """Kiểm tra xem text có phải timeline event không"""
        keywords = ['nhận', 'công bố', 'xét', 'tuyển', 'đăng ký', 'khai giảng', 'bắt đầu']
        return any(keyword in text.lower() for keyword in keywords)
    
    def _extract_major_code(self, text: str) -> Optional[str]:
        """Trích xuất mã ngành (7 chữ số)"""
        match = re.search(r'\b(\d{7})\b', text)
        return match.group(1) if match else None
    
    def _extract_score(self, text: str) -> Optional[float]:
        """Trích xuất điểm số"""
        text = text.replace(',', '.')
        match = re.search(r'\b(\d{1,2}\.?\d{0,2})\b', text)
        if match:
            try:
                score = float(match.group(1))
                return score if 0 <= score <= 30 else None
            except:
                return None
        return None
    
    def _extract_address(self, soup) -> Optional[str]:
        """Trích xuất địa chỉ"""
        keywords = ['địa chỉ', 'address', 'cơ sở']
        for keyword in keywords:
            elem = soup.find(text=re.compile(keyword, re.I))
            if elem and elem.parent:
                text = elem.parent.get_text()
                # Lấy dòng tiếp theo
                next_elem = elem.parent.find_next(['p', 'div', 'span'])
                if next_elem:
                    return self.clean_text(next_elem.get_text())
        return None
    
    def _extract_phone(self, soup) -> Optional[str]:
        """Trích xuất số điện thoại"""
        phone_pattern = r'(\+84|0)\d{9,10}'
        matches = re.findall(phone_pattern, soup.get_text())
        return matches[0] if matches else None
    
    def _extract_hotline(self, soup) -> Optional[str]:
        """Trích xuất hotline"""
        hotline_elem = soup.find(text=re.compile(r'hotline', re.I))
        if hotline_elem:
            text = hotline_elem.parent.get_text()
            match = re.search(r'1900\s?\d{4}', text)
            return match.group(0).replace(' ', '') if match else None
        return None
    
    def _extract_email(self, soup) -> Optional[str]:
        """Trích xuất email"""
        email_pattern = r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}'
        matches = re.findall(email_pattern, soup.get_text())
        return matches[0] if matches else None
    
    def _extract_fax(self, soup) -> Optional[str]:
        """Trích xuất số fax"""
        fax_elem = soup.find(text=re.compile(r'fax', re.I))
        if fax_elem:
            text = fax_elem.parent.get_text()
            match = re.search(r'\d{2,3}[-\s]?\d{7,8}', text)
            return match.group(0) if match else None
        return None
    
    def _extract_office_hours(self, soup) -> Optional[str]:
        """Trích xuất giờ làm việc"""
        hours_elem = soup.find(text=re.compile(r'giờ làm việc|office hours', re.I))
        if hours_elem:
            return self.clean_text(hours_elem.parent.get_text())
        return 'Thứ 2 - Thứ 6: 7:30 - 17:00, Thứ 7: 7:30 - 11:30'
    
    def _extract_social(self, soup, platform: str) -> Optional[str]:
        """Trích xuất social media URL"""
        link = soup.find('a', href=re.compile(platform, re.I))
        return link['href'] if link else None
    
    def _extract_google_maps(self, soup) -> Optional[str]:
        """Trích xuất Google Maps URL"""
        iframe = soup.find('iframe', src=re.compile(r'google.com/maps'))
        if iframe:
            return iframe['src']
        link = soup.find('a', href=re.compile(r'google.com/maps'))
        return link['href'] if link else None
    
    def _guess_partner_type(self, text: str) -> str:
        """Đoán loại đối tác từ context"""
        text_lower = text.lower()
        if 'doanh nghiệp' in text_lower or 'công ty' in text_lower:
            return 'Doanh nghiệp'
        elif 'đại học' in text_lower or 'university' in text_lower:
            return 'Trường đại học'
        elif 'viện' in text_lower or 'institute' in text_lower:
            return 'Viện nghiên cứu'
        else:
            return 'Đối tác chiến lược'
    
    def _fallback_admission_methods(self, soup) -> List[Dict]:
        """Fallback: tạo phương thức mặc định nếu không scrape được"""
        logger.warning("  ⚠️ Using fallback admission methods")
        return [
            {
                'method_name': 'Xét tuyển kết quả thi THPT Quốc gia',
                'icon': 'school',
                'description': 'Xét tuyển dựa trên điểm thi THPT Quốc gia',
                'requirements': None,
                'display_order': 1,
                'status': 'active'
            },
            {
                'method_name': 'Xét tuyển học bạ THPT',
                'icon': 'assignment',
                'description': 'Xét tuyển dựa trên điểm trung bình học bạ 3 năm THPT',
                'requirements': None,
                'display_order': 2,
                'status': 'active'
            }
        ]


def main():
    """Main function - demo scraping"""
    scraper = NTTWebScraper()
    
    print("=" * 70)
    print("🚀 NTT WEBSITE SCRAPER")
    print("=" * 70)
    
    # Test các chức năng
    results = {
        'admission_methods': scraper.scrape_admission_methods(),
        'admission_timeline': scraper.scrape_admission_timeline(),
        'admission_scores': scraper.scrape_admission_scores(),
        'leaders': scraper.scrape_leaders(),
        'facilities': scraper.scrape_facilities(),
        'partners': scraper.scrape_partners(),
        'contact_info': scraper.scrape_contact_info(),
        'faqs': scraper.scrape_faqs()
    }
    
    # Summary
    print("\n" + "=" * 70)
    print("📊 SCRAPING SUMMARY")
    print("=" * 70)
    for key, value in results.items():
        count = len(value) if isinstance(value, list) else 1 if value else 0
        print(f"  {key}: {count} items")
    
    # Save to JSON
    output_file = 'ntt_scraped_data.json'
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(results, f, ensure_ascii=False, indent=2)
    
    print(f"\n✅ Saved to {output_file}")
    print("\n💡 Next: Run import_to_database.py to import to MySQL")


if __name__ == '__main__':
    main()
