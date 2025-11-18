"""
Import dữ liệu đã scrape vào MySQL database
Đọc từ ntt_scraped_data.json và import vào các bảng tương ứng
"""

import json
import mysql.connector
import logging
from datetime import datetime
from typing import Dict, List, Any

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('import.log'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)


class DatabaseImporter:
    """Import dữ liệu vào MySQL database"""
    
    def __init__(self, config: Dict[str, str]):
        """
        config = {
            'host': 'localhost',
            'user': 'root',
            'password': 'your_password',
            'database': 'ntt_student_support'
        }
        """
        self.config = config
        self.conn = None
        self.cursor = None
        
    def connect(self):
        """Kết nối database"""
        try:
            self.conn = mysql.connector.connect(**self.config)
            self.cursor = self.conn.cursor()
            logger.info("✅ Connected to MySQL database")
        except mysql.connector.Error as err:
            logger.error(f"❌ Database connection failed: {err}")
            raise
    
    def disconnect(self):
        """Đóng kết nối"""
        if self.cursor:
            self.cursor.close()
        if self.conn:
            self.conn.close()
        logger.info("✅ Disconnected from database")
    
    def import_all(self, data_file: str = 'ntt_scraped_data.json'):
        """Import tất cả dữ liệu từ JSON file"""
        try:
            # Load data
            with open(data_file, 'r', encoding='utf-8') as f:
                data = json.load(f)
            
            self.connect()
            
            print("\n" + "=" * 70)
            print("📥 IMPORTING DATA TO DATABASE")
            print("=" * 70)
            
            # Import theo thứ tự
            self.import_admission_methods(data.get('admission_methods', []))
            self.import_admission_timeline(data.get('admission_timeline', []))
            self.import_admission_scores(data.get('admission_scores', []))
            self.import_leaders(data.get('leaders', []))
            self.import_facilities(data.get('facilities', []))
            self.import_partners(data.get('partners', []))
            self.import_contact_info(data.get('contact_info', {}))
            self.import_faqs(data.get('faqs', []))
            
            self.conn.commit()
            
            print("\n" + "=" * 70)
            print("✅ IMPORT COMPLETED SUCCESSFULLY")
            print("=" * 70)
            
        except Exception as e:
            logger.error(f"❌ Import failed: {e}")
            if self.conn:
                self.conn.rollback()
            raise
        finally:
            self.disconnect()
    
    def import_admission_methods(self, methods: List[Dict]):
        """Import phương thức tuyển sinh"""
        if not methods:
            logger.warning("⚠️ No admission methods to import")
            return
        
        logger.info(f"📝 Importing {len(methods)} admission methods...")
        
        # Clear existing data
        self.cursor.execute("DELETE FROM admission_methods")
        
        sql = """
            INSERT INTO admission_methods 
            (method_name, icon, description, requirements, display_order, status)
            VALUES (%s, %s, %s, %s, %s, %s)
        """
        
        count = 0
        for method in methods:
            try:
                self.cursor.execute(sql, (
                    method.get('method_name'),
                    method.get('icon', 'description'),
                    method.get('description'),
                    method.get('requirements'),
                    method.get('display_order', count + 1),
                    method.get('status', 'active')
                ))
                count += 1
            except Exception as e:
                logger.error(f"  ❌ Failed to import method: {e}")
        
        logger.info(f"  ✅ Imported {count} admission methods")
    
    def import_admission_timeline(self, timeline: List[Dict]):
        """Import lịch trình tuyển sinh"""
        if not timeline:
            logger.warning("⚠️ No timeline events to import")
            return
        
        logger.info(f"📝 Importing {len(timeline)} timeline events...")
        
        # Clear existing data cho năm hiện tại
        current_year = datetime.now().year
        self.cursor.execute("DELETE FROM admission_timeline WHERE year = %s", (current_year,))
        
        sql = """
            INSERT INTO admission_timeline 
            (year, month, event_name, description, start_date, end_date, status, display_order)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
        """
        
        count = 0
        for event in timeline:
            try:
                self.cursor.execute(sql, (
                    event.get('year', current_year),
                    event.get('month'),
                    event.get('event_name'),
                    event.get('description'),
                    event.get('start_date'),
                    event.get('end_date'),
                    event.get('status', 'upcoming'),
                    event.get('display_order', count + 1)
                ))
                count += 1
            except Exception as e:
                logger.error(f"  ❌ Failed to import event: {e}")
        
        logger.info(f"  ✅ Imported {count} timeline events")
    
    def import_admission_scores(self, scores: List[Dict]):
        """Import điểm chuẩn"""
        if not scores:
            logger.warning("⚠️ No admission scores to import")
            return
        
        logger.info(f"📝 Importing {len(scores)} admission scores...")
        
        # Clear existing data
        self.cursor.execute("DELETE FROM admission_scores")
        
        sql = """
            INSERT INTO admission_scores 
            (major_name, major_code, year, combination, score, notes)
            VALUES (%s, %s, %s, %s, %s, %s)
        """
        
        count = 0
        for score in scores:
            try:
                self.cursor.execute(sql, (
                    score.get('major_name'),
                    score.get('major_code'),
                    score.get('year'),
                    score.get('combination'),
                    score.get('score'),
                    score.get('notes')
                ))
                count += 1
            except Exception as e:
                logger.error(f"  ❌ Failed to import score: {e}")
        
        logger.info(f"  ✅ Imported {count} admission scores")
    
    def import_leaders(self, leaders: List[Dict]):
        """Import lãnh đạo"""
        if not leaders:
            logger.warning("⚠️ No leaders to import")
            return
        
        logger.info(f"📝 Importing {len(leaders)} leaders...")
        
        # Clear existing data
        self.cursor.execute("DELETE FROM leaders")
        
        sql = """
            INSERT INTO leaders 
            (full_name, position_title, responsibilities, email, phone, bio, photo_url, display_order)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
        """
        
        count = 0
        for leader in leaders:
            try:
                self.cursor.execute(sql, (
                    leader.get('full_name'),
                    leader.get('position_title'),
                    leader.get('responsibilities'),
                    leader.get('email'),
                    leader.get('phone'),
                    leader.get('bio'),
                    leader.get('photo_url'),
                    leader.get('display_order', count + 1)
                ))
                count += 1
            except Exception as e:
                logger.error(f"  ❌ Failed to import leader: {e}")
        
        logger.info(f"  ✅ Imported {count} leaders")
    
    def import_facilities(self, facilities: List[Dict]):
        """Import cơ sở vật chất"""
        if not facilities:
            logger.warning("⚠️ No facilities to import")
            return
        
        logger.info(f"📝 Importing {len(facilities)} facilities...")
        
        # Clear existing data
        self.cursor.execute("DELETE FROM facilities")
        
        sql = """
            INSERT INTO facilities 
            (facility_name, icon, description, capacity, location, photo_url, display_order)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
        """
        
        count = 0
        for facility in facilities:
            try:
                self.cursor.execute(sql, (
                    facility.get('facility_name'),
                    facility.get('icon', 'domain'),
                    facility.get('description'),
                    facility.get('capacity'),
                    facility.get('location'),
                    facility.get('photo_url'),
                    facility.get('display_order', count + 1)
                ))
                count += 1
            except Exception as e:
                logger.error(f"  ❌ Failed to import facility: {e}")
        
        logger.info(f"  ✅ Imported {count} facilities")
    
    def import_partners(self, partners: List[Dict]):
        """Import đối tác"""
        if not partners:
            logger.warning("⚠️ No partners to import")
            return
        
        logger.info(f"📝 Importing {len(partners)} partners...")
        
        # Clear existing data
        self.cursor.execute("DELETE FROM partners")
        
        sql = """
            INSERT INTO partners 
            (partner_name, partner_type, cooperation_form, website, logo_url, 
             start_date, status, display_order)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
        """
        
        count = 0
        for partner in partners:
            try:
                self.cursor.execute(sql, (
                    partner.get('partner_name'),
                    partner.get('partner_type', 'Đối tác chiến lược'),
                    partner.get('cooperation_form'),
                    partner.get('website'),
                    partner.get('logo_url'),
                    partner.get('start_date'),
                    partner.get('status', 'active'),
                    partner.get('display_order', count + 1)
                ))
                count += 1
            except Exception as e:
                logger.error(f"  ❌ Failed to import partner: {e}")
        
        logger.info(f"  ✅ Imported {count} partners")
    
    def import_contact_info(self, contact_info: Dict):
        """Import thông tin liên hệ"""
        if not contact_info:
            logger.warning("⚠️ No contact info to import")
            return
        
        logger.info("📝 Importing contact info...")
        
        # Clear existing data
        self.cursor.execute("DELETE FROM contact_info")
        
        sql = """
            INSERT INTO contact_info 
            (department, address, phone, hotline, email, fax, website, 
             office_hours, facebook_url, youtube_url, google_maps_url, is_main)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        """
        
        try:
            self.cursor.execute(sql, (
                'Trường Đại học Nguyễn Tất Thành',
                contact_info.get('address'),
                contact_info.get('phone'),
                contact_info.get('hotline'),
                contact_info.get('email'),
                contact_info.get('fax'),
                contact_info.get('website'),
                contact_info.get('office_hours'),
                contact_info.get('facebook_url'),
                contact_info.get('youtube_url'),
                contact_info.get('google_maps_url'),
                1  # is_main = true
            ))
            logger.info("  ✅ Imported main contact info")
        except Exception as e:
            logger.error(f"  ❌ Failed to import contact info: {e}")
    
    def import_faqs(self, faqs: List[Dict]):
        """Import FAQs"""
        if not faqs:
            logger.warning("⚠️ No FAQs to import")
            return
        
        logger.info(f"📝 Importing {len(faqs)} FAQs...")
        
        # Clear existing data
        self.cursor.execute("DELETE FROM faqs")
        
        sql = """
            INSERT INTO faqs 
            (category, question, answer, display_order)
            VALUES (%s, %s, %s, %s)
        """
        
        count = 0
        for faq in faqs:
            try:
                self.cursor.execute(sql, (
                    faq.get('category', 'Chung'),
                    faq.get('question'),
                    faq.get('answer'),
                    faq.get('display_order', count + 1)
                ))
                count += 1
            except Exception as e:
                logger.error(f"  ❌ Failed to import FAQ: {e}")
        
        logger.info(f"  ✅ Imported {count} FAQs")
    
    def verify_import(self):
        """Kiểm tra dữ liệu đã import"""
        logger.info("\n📊 Verifying imported data...")
        
        tables = [
            'admission_methods',
            'admission_timeline',
            'admission_scores',
            'leaders',
            'facilities',
            'partners',
            'contact_info',
            'faqs'
        ]
        
        for table in tables:
            self.cursor.execute(f"SELECT COUNT(*) FROM {table}")
            count = self.cursor.fetchone()[0]
            print(f"  {table}: {count} rows")


def main():
    """Main function"""
    print("=" * 70)
    print("🚀 NTT DATA IMPORTER")
    print("=" * 70)
    
    # Database configuration
    config = {
        'host': 'localhost',
        'user': 'root',
        'password': '',  # ⚠️ CẬP NHẬT MẬT KHẨU CỦA BẠN
        'database': 'ntt_student_support'
    }
    
    # Kiểm tra file tồn tại
    import os
    data_file = 'ntt_scraped_data.json'
    
    if not os.path.exists(data_file):
        print(f"\n❌ File not found: {data_file}")
        print("💡 Run scrape_ntt_website.py first to collect data")
        return
    
    try:
        # Import data
        importer = DatabaseImporter(config)
        importer.import_all(data_file)
        
        # Verify
        importer.connect()
        importer.verify_import()
        importer.disconnect()
        
        print("\n✅ All data imported successfully!")
        print("💡 Restart backend server to see new data")
        
    except Exception as e:
        print(f"\n❌ Import failed: {e}")
        print("\n💡 Tips:")
        print("  1. Check MySQL password in config")
        print("  2. Ensure database 'ntt_student_support' exists")
        print("  3. Check tables exist (run schema.sql if needed)")


if __name__ == '__main__':
    main()
