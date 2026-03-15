#!/usr/bin/env python
"""
MySQL Database Handler for Rentals
Implements DatabaseHandler interface for scheduler
"""

import logging
import json
from typing import Dict, List, Optional
from datetime import datetime
import mysql.connector
from mysql.connector import Error


class MySQLRentalHandler:
    """
    MySQL database handler for rental listings
    
    Features:
    - Insert/update rentals
    - Duplicate detection by source_url
    - Batch operations
    - Connection pooling
    """
    
    def __init__(self, host='localhost', database='ntt_student_support',
                 user='root', password='', pool_size=5):
        """
        Initialize database connection
        
        Args:
            host: MySQL host
            database: Database name
            user: MySQL user
            password: MySQL password
            pool_size: Connection pool size
        """
        self.logger = logging.getLogger('database.rental_handler')
        
        self.config = {
            'host': host,
            'database': database,
            'user': user,
            'password': password,
            'charset': 'utf8mb4',
            'collation': 'utf8mb4_unicode_ci',
            'pool_name': 'rental_pool',
            'pool_size': pool_size
        }
        
        try:
            # Create connection pool
            self.pool = mysql.connector.pooling.MySQLConnectionPool(**self.config)
            self.logger.info(f"[INIT] Database pool created ({pool_size} connections)")
        except Error as e:
            self.logger.error(f"[ERROR] Failed to create pool: {e}")
            raise
    
    def get_connection(self):
        """Get connection from pool"""
        try:
            return self.pool.get_connection()
        except Error as e:
            self.logger.error(f"[ERROR] Failed to get connection: {e}")
            raise
    
    def save_rental(self, rental: Dict) -> bool:
        """
        Save rental to database (insert or update)
        
        Args:
            rental: Rental dict from scraper
            
        Returns:
            True if saved successfully, False otherwise
        """
        try:
            # Check if rental exists (by source_url)
            existing = self.get_rental_by_url(rental['source_url'])
            
            if existing:
                # Update existing rental
                return self.update_rental(rental['source_url'], rental)
            else:
                # Insert new rental
                return self._insert_rental(rental)
                
        except Exception as e:
            self.logger.error(f"[ERROR] Failed to save rental: {e}")
            return False
    
    def _insert_rental(self, rental: Dict) -> bool:
        """Insert new rental"""
        connection = None
        cursor = None
        
        try:
            connection = self.get_connection()
            cursor = connection.cursor()
            
            # Prepare data
            amenities_json = json.dumps(rental.get('amenities', []), ensure_ascii=False)
            images_json = json.dumps(rental.get('images', []), ensure_ascii=False)
            
            query = """
                INSERT INTO rentals (
                    title, price, area,
                    address, district, ward,
                    latitude, longitude,
                    description, amenities, images,
                    phone, contact_url,
                    source_site, source_url, data_source, verified,
                    posted_date, scraped_at, is_active
                ) VALUES (
                    %s, %s, %s,
                    %s, %s, %s,
                    %s, %s,
                    %s, %s, %s,
                    %s, %s,
                    %s, %s, %s, %s,
                    %s, %s, %s
                )
            """
            
            values = (
                rental.get('title', ''),
                rental.get('price', 0),
                rental.get('area', 0),
                rental.get('address', ''),
                rental.get('district', ''),
                rental.get('ward', ''),
                rental.get('latitude'),
                rental.get('longitude'),
                rental.get('description', ''),
                amenities_json,
                images_json,
                rental.get('phone'),
                rental.get('contact_url', rental.get('source_url')),
                rental.get('source_site', 'chotot.com'),
                rental.get('source_url', ''),
                rental.get('data_source', 'scraped'),
                rental.get('verified', False),
                rental.get('posted_date'),
                datetime.now(),
                True
            )
            
            cursor.execute(query, values)
            connection.commit()
            
            self.logger.debug(f"[INSERT] Rental saved (ID: {cursor.lastrowid})")
            return True
            
        except Error as e:
            self.logger.error(f"[INSERT ERROR] {e}")
            if connection:
                connection.rollback()
            return False
            
        finally:
            if cursor:
                cursor.close()
            if connection:
                connection.close()
    
    def get_rental_by_url(self, source_url: str) -> Optional[Dict]:
        """
        Get rental by source_url (for duplicate detection)
        
        Args:
            source_url: Source URL
            
        Returns:
            Rental dict or None
        """
        connection = None
        cursor = None
        
        try:
            connection = self.get_connection()
            cursor = connection.cursor(dictionary=True)
            
            query = "SELECT * FROM rentals WHERE source_url = %s LIMIT 1"
            cursor.execute(query, (source_url,))
            
            result = cursor.fetchone()
            return result
            
        except Error as e:
            self.logger.error(f"[SELECT ERROR] {e}")
            return None
            
        finally:
            if cursor:
                cursor.close()
            if connection:
                connection.close()
    
    def update_rental(self, source_url: str, updates: Dict) -> bool:
        """
        Update existing rental
        
        Args:
            source_url: Source URL
            updates: Fields to update
            
        Returns:
            True if updated, False otherwise
        """
        connection = None
        cursor = None
        
        try:
            connection = self.get_connection()
            cursor = connection.cursor()
            
            # Prepare update fields
            amenities_json = json.dumps(updates.get('amenities', []), ensure_ascii=False)
            images_json = json.dumps(updates.get('images', []), ensure_ascii=False)
            
            query = """
                UPDATE rentals SET
                    title = %s,
                    price = %s,
                    area = %s,
                    address = %s,
                    district = %s,
                    ward = %s,
                    latitude = %s,
                    longitude = %s,
                    description = %s,
                    amenities = %s,
                    images = %s,
                    phone = %s,
                    contact_url = %s,
                    updated_at = %s
                WHERE source_url = %s
            """
            
            values = (
                updates.get('title', ''),
                updates.get('price', 0),
                updates.get('area', 0),
                updates.get('address', ''),
                updates.get('district', ''),
                updates.get('ward', ''),
                updates.get('latitude'),
                updates.get('longitude'),
                updates.get('description', ''),
                amenities_json,
                images_json,
                updates.get('phone'),
                updates.get('contact_url', updates.get('source_url')),
                datetime.now(),
                source_url
            )
            
            cursor.execute(query, values)
            connection.commit()
            
            self.logger.debug(f"[UPDATE] Rental updated ({cursor.rowcount} rows)")
            return cursor.rowcount > 0
            
        except Error as e:
            self.logger.error(f"[UPDATE ERROR] {e}")
            if connection:
                connection.rollback()
            return False
            
        finally:
            if cursor:
                cursor.close()
            if connection:
                connection.close()
    
    def save_batch(self, rentals: List[Dict]) -> Dict:
        """
        Save multiple rentals (batch operation)
        
        Args:
            rentals: List of rental dicts
            
        Returns:
            Stats dict {inserted, updated, failed}
        """
        stats = {
            'inserted': 0,
            'updated': 0,
            'failed': 0
        }
        
        for rental in rentals:
            try:
                existing = self.get_rental_by_url(rental['source_url'])
                
                if existing:
                    if self.update_rental(rental['source_url'], rental):
                        stats['updated'] += 1
                    else:
                        stats['failed'] += 1
                else:
                    if self._insert_rental(rental):
                        stats['inserted'] += 1
                    else:
                        stats['failed'] += 1
                        
            except Exception as e:
                self.logger.error(f"[BATCH ERROR] {e}")
                stats['failed'] += 1
        
        self.logger.info(f"[BATCH] Saved {stats['inserted']} new, updated {stats['updated']}, failed {stats['failed']}")
        return stats
    
    def get_all_rentals(self, limit=100, offset=0, district=None, 
                       verified_only=False, active_only=True) -> List[Dict]:
        """
        Get all rentals with filters
        
        Args:
            limit: Max results
            offset: Offset for pagination
            district: Filter by district
            verified_only: Only verified rentals
            active_only: Only active rentals
            
        Returns:
            List of rental dicts
        """
        connection = None
        cursor = None
        
        try:
            connection = self.get_connection()
            cursor = connection.cursor(dictionary=True)
            
            # Build query
            query = "SELECT * FROM rentals WHERE 1=1"
            params = []
            
            if district:
                query += " AND district = %s"
                params.append(district)
            
            if verified_only:
                query += " AND verified = TRUE"
            
            if active_only:
                query += " AND is_active = TRUE"
            
            # Order by verified first, then by scraped date
            query += " ORDER BY verified DESC, scraped_at DESC"
            query += " LIMIT %s OFFSET %s"
            params.extend([limit, offset])
            
            cursor.execute(query, params)
            results = cursor.fetchall()
            
            # Parse JSON fields
            for rental in results:
                if rental.get('amenities'):
                    rental['amenities'] = json.loads(rental['amenities'])
                if rental.get('images'):
                    rental['images'] = json.loads(rental['images'])
            
            return results
            
        except Error as e:
            self.logger.error(f"[SELECT ERROR] {e}")
            return []
            
        finally:
            if cursor:
                cursor.close()
            if connection:
                connection.close()
    
    def get_stats(self) -> Dict:
        """Get database statistics"""
        connection = None
        cursor = None
        
        try:
            connection = self.get_connection()
            cursor = connection.cursor(dictionary=True)
            
            stats = {}
            
            # Total rentals
            cursor.execute("SELECT COUNT(*) as total FROM rentals")
            stats['total'] = cursor.fetchone()['total']
            
            # Active rentals
            cursor.execute("SELECT COUNT(*) as active FROM rentals WHERE is_active = TRUE")
            stats['active'] = cursor.fetchone()['active']
            
            # Verified rentals
            cursor.execute("SELECT COUNT(*) as verified FROM rentals WHERE verified = TRUE")
            stats['verified'] = cursor.fetchone()['verified']
            
            # By district
            cursor.execute("""
                SELECT district, COUNT(*) as count 
                FROM rentals 
                WHERE is_active = TRUE 
                GROUP BY district 
                ORDER BY count DESC
            """)
            stats['by_district'] = cursor.fetchall()
            
            # By source
            cursor.execute("""
                SELECT data_source, COUNT(*) as count 
                FROM rentals 
                GROUP BY data_source
            """)
            stats['by_source'] = cursor.fetchall()
            
            return stats
            
        except Error as e:
            self.logger.error(f"[STATS ERROR] {e}")
            return {}
            
        finally:
            if cursor:
                cursor.close()
            if connection:
                connection.close()
    
    def close(self):
        """Close connection pool"""
        try:
            self.pool.close()
            self.logger.info("[CLOSE] Database pool closed")
        except Exception as e:
            self.logger.error(f"[CLOSE ERROR] {e}")


# Test code
if __name__ == '__main__':
    import sys
    
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s [%(levelname)s] %(name)s: %(message)s'
    )
    
    print("=" * 60)
    print("MYSQL RENTAL HANDLER TEST")
    print("=" * 60)
    
    # Create handler
    try:
        handler = MySQLRentalHandler(
            host='localhost',
            database='ntt_student_support',
            user='root',
            password=''  # Update with your password
        )
        
        print("\n[SUCCESS] Connected to database")
        
        # Get stats
        stats = handler.get_stats()
        print(f"\nDatabase stats:")
        print(f"  Total: {stats.get('total', 0)}")
        print(f"  Active: {stats.get('active', 0)}")
        print(f"  Verified: {stats.get('verified', 0)}")
        
        handler.close()
        
    except Exception as e:
        print(f"\n[ERROR] {e}")
        sys.exit(1)
