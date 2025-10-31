"""
Address Parser - Extract đường, phường, quận từ title và description

Được sử dụng để parse full address từ Chotot API listings
"""
import re
import logging
from typing import Dict, Optional

logger = logging.getLogger(__name__)


class AddressParser:
    """
    Parse full address từ title và description của listing
    
    Input: Title + Description (Vietnamese text)
    Output: Dict với street, ward, district
    
    Examples:
        "Phòng trọ 123 Nguyễn Tất Thành, P.13, Q.4"
        → {"street": "Nguyễn Tất Thành", "ward": "Phường 13", "district": "Quận 4"}
        
        "Cho thuê đường Tô Ký, gần Đại học NTT"
        → {"street": "Tô Ký", "ward": None, "district": None}
    """
    
    def __init__(self):
        """Initialize address parser với patterns"""
        self.logger = logging.getLogger(__name__)
        
        # District patterns (ordered: two-digit first, then named, then one-digit)
        self.districts = [
            # Two-digit districts FIRST (để tránh "Quận 1" match trong "Quận 12")
            'Quận 10', 'Quận 11', 'Quận 12',
            
            # Named districts
            'Quận Bình Thạnh', 'Quận Tân Bình', 'Quận Tân Phú', 
            'Quận Phú Nhuận', 'Quận Gò Vấp', 'Quận Bình Tán',
            'Thành Phố Thủ Đức', 'Thủ Đức',
            'Huyện Nhà Bè', 'Huyện Bình Chánh', 'Huyện Củ Chi',
            
            # Single-digit districts LAST
            'Quận 1', 'Quận 2', 'Quận 3', 'Quận 4', 'Quận 5',
            'Quận 6', 'Quận 7', 'Quận 8', 'Quận 9',
        ]
        
        # Known street-district mappings for validation (NEW!)
        # Format: {street_name: correct_district}
        self.street_district_map = {
            # Gò Vấp
            'Nguyễn Oanh': 'Quận Gò Vấp',
            'Quang Trung': 'Quận Gò Vấp',
            'Phan Văn Trị': 'Quận Gò Vấp',
            
            # Quận 7
            'Nguyễn Thị Thập': 'Quận 7',
            'Huỳnh Tấn Phát': 'Quận 7',
            'Nguyễn Hữu Thọ': 'Quận 7',
            
            # Quận 12
            'Tô Ký': 'Quận 12',
            'Lê Thị Riêng': 'Quận 12',
            
            # Quận 4
            'Nguyễn Tất Thành': 'Quận 4',
            'Bến Vân Đồn': 'Quận 4',
            
            # Bình Thạnh
            'Điện Biên Phủ': 'Quận Bình Thạnh',
            'Xô Viết Nghệ Tĩnh': 'Quận Bình Thạnh',
            
            # Thủ Đức
            'Võ Văn Ngân': 'Thủ Đức',
            'Kha Vạn Cân': 'Thủ Đức',
        }
    
    def parse(self, title: str, description: str = '', api_district: str = '', api_ward: str = '') -> Dict[str, Optional[str]]:
        """
        Parse full address từ title và description
        
        Args:
            title: Tiêu đề listing (required)
            description: Mô tả chi tiết (optional)
            api_district: District từ API (fallback)
            api_ward: Ward từ API (fallback)
            
        Returns:
            Dict với keys:
                - street: Tên đường (VD: "Nguyễn Tất Thành")
                - ward: Tên phường (VD: "Phường 13")
                - district: Tên quận (VD: "Quận 4")
                - full_address: Địa chỉ đầy đủ (VD: "123 Nguyễn Tất Thành, Phường 13, Quận 4")
        """
        result = {
            'street': None,
            'ward': None,
            'district': None,
            'full_address': None
        }
        
        # Combine title + description để tăng cơ hội parse
        combined_text = f"{title} {description}"
        
        # 1. Extract street
        street = self._extract_street(combined_text)
        if street:
            # VALIDATE: Check if street matches known district
            expected_district = self.street_district_map.get(street)
            
            if expected_district:
                # Street is in our known list - validate district
                result['street'] = street
                result['district'] = expected_district  # Use correct district
                self.logger.debug(f"✓ Extracted street: {street} → District: {expected_district} (validated)")
                
                # If API district conflicts, log warning
                if api_district and api_district != expected_district:
                    self.logger.warning(
                        f"⚠ District mismatch! Street '{street}' belongs to '{expected_district}', "
                        f"but API says '{api_district}'. Using validated district."
                    )
            else:
                # Street not in known list - accept but mark as unvalidated
                result['street'] = street
                self.logger.debug(f"✓ Extracted street: {street} (unvalidated - not in known list)")
        
        # 2. Extract ward
        ward = self._extract_ward(combined_text)
        if ward:
            result['ward'] = ward
            self.logger.debug(f"✓ Extracted ward: {ward}")
        elif api_ward:
            result['ward'] = api_ward
            self.logger.debug(f"✓ Using API ward: {api_ward}")
        
        # 3. Extract district (only if not already set by street validation)
        if not result['district']:
            district = self._extract_district(combined_text)
            if district:
                result['district'] = district
                self.logger.debug(f"✓ Extracted district: {district}")
            elif api_district:
                result['district'] = api_district
                self.logger.debug(f"✓ Using API district: {api_district}")
        
        # 4. Build full address
        full_address_parts = []
        if result['street']:
            full_address_parts.append(result['street'])
        if result['ward']:
            full_address_parts.append(result['ward'])
        if result['district']:
            full_address_parts.append(result['district'])
        
        if full_address_parts:
            result['full_address'] = ', '.join(full_address_parts)
        
        return result
    
    def _extract_street(self, text: str) -> Optional[str]:
        """
        Extract tên đường từ text
        
        Patterns:
            - "đường Nguyễn Tất Thành"
            - "123 Nguyễn Thị Thập"
            - "Tô Ký gần trường"
            - "gần đường Huỳnh Tấn Phát"
            
        Args:
            text: Text cần parse
            
        Returns:
            Tên đường hoặc None
        """
        if not text:
            return None
        
        text = text.strip()
        
        # Patterns để extract street (ordered by priority)
        patterns = [
            # Pattern 1: "đường <street_name>" (explicit keyword)
            # Stop at: quận, phường, có, từ, đến, gần, comma
            r'đường\s+([a-zA-ZÀ-ỹ\s]+?)(?:\s+quận|\s+phường|\s+có|\s+từ|\s+đến|\s+gần|,|$)',
            
            # Pattern 2: "<number> <street_name>" (address format)
            # VD: "123 Nguyễn Tất Thành", "45A Huỳnh Tấn Phát"
            # Stop at: comma, phường, quận, cho thuê, gần, etc.
            r'\b\d{1,4}[A-Za-z]?\s+([A-ZÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ][a-zA-ZÀ-ỹ\s]+?)(?:\s*[,]|\s+phường|\s+quận|\s+cho\s+thuê|\s+gần|$)',
            
            # Pattern 3: "gần đường <street_name>"
            r'gần\s+đường\s+([a-zA-ZÀ-ỹ\s]+?)(?:\s+quận|\s+phường|,|$)',
            
            # Pattern 4: Known Vietnamese street patterns
            # VD: "Nguyễn ...", "Lê ...", "Trần ...", etc.
            # CASE INSENSITIVE + stop words
            r'(?i)\b((?:Nguyễn|Lê|Trần|Phan|Võ|Phạm|Hoàng|Đặng|Bùi|Đỗ|Hồ|Ngo|Dương|Lý|Vũ)\s+[A-ZÀ-ỹ][a-zA-ZÀ-ỹ\s]{2,30}?)(?:\s+[,-]|\s+phường|\s+quận|\s+gần|\s+giá|\s+cho|\s+full|\s+t\d+|$)',
            
            # Pattern 5: "đường <number>" (numbered streets)
            # VD: "đường số 1", "đường 3/2"
            r'đường\s+(số\s+\d+|[0-9/]+)(?:\s|,|$)',
        ]
        
        for pattern in patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                street = match.group(1).strip()
                
                # Clean up street name
                street = self._clean_street_name(street)
                
                # Validate: street should be at least 3 chars
                if len(street) >= 3:
                    return street
        
        return None
    
    def _clean_street_name(self, street: str) -> str:
        """
        Clean up extracted street name
        
        Remove:
            - Trailing words like "có", "từ", "đến", "gần"
            - Extra whitespace
            - Numbers at the end (unless it's part of street name)
            
        Args:
            street: Raw street name
            
        Returns:
            Cleaned street name
        """
        if not street:
            return street
        
        # Remove trailing stop words (case insensitive)
        stop_words = [
            'có', 'từ', 'đến', 'gần', 'phường', 'quận', 'khu', 'vực',
            'cho thuê', 'cho thue', 'cần thơ',
            'giá rẻ', 'giá', 'full', 'nội thất', 't11', 't12', 't10',  # NEW
            'cho', 'thuê', 'rẻ', 'đẹp', 'mới', 'xây'
        ]
        for word in stop_words:
            # Remove from end (case insensitive)
            if street.lower().endswith(word.lower()):
                street = street[:-(len(word))].strip()
        
        # Remove trailing single letters or numbers
        street = re.sub(r'\s+[a-zA-Z0-9]$', '', street).strip()
        
        # Trim multiple spaces
        street = re.sub(r'\s+', ' ', street).strip()
        
        # Capitalize first letter of each word (proper case)
        street = ' '.join(word.capitalize() for word in street.split())
        
        return street
    
    def _extract_ward(self, text: str) -> Optional[str]:
        """
        Extract phường từ text
        
        Patterns:
            - "Phường 13"
            - "P.13"
            - "P13"
            - "Phường An Phú Đông"
            
        Args:
            text: Text cần parse
            
        Returns:
            Tên phường hoặc None
        """
        if not text:
            return None
        
        # Patterns để extract ward
        patterns = [
            # Pattern 1: "Phường <name/number>"
            r'phường\s+([0-9A-ZÀ-ỹ][^,]+?)(?:\s*[,-]|\s+quận|$)',
            
            # Pattern 2: "P.<number>" or "P<number>"
            r'p\.?\s*(\d+)(?:\s*[,-]|\s+quận|$)',
        ]
        
        for pattern in patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                ward_value = match.group(1).strip()
                
                # Normalize ward name
                if ward_value.isdigit():
                    return f'Phường {ward_value}'
                else:
                    # Already has "Phường" prefix? Return as-is
                    if not ward_value.lower().startswith('phường'):
                        return f'Phường {ward_value}'
                    return ward_value
        
        return None
    
    def _extract_district(self, text: str) -> Optional[str]:
        """
        Extract quận từ text
        
        Patterns:
            - "Quận 4"
            - "Q.4"
            - "Q4"
            - "Quận Bình Thạnh"
            
        Args:
            text: Text cần parse
            
        Returns:
            Tên quận hoặc None
        """
        if not text:
            return None
        
        text_lower = text.lower()
        
        # Check each district with word boundary (để tránh "Quận 1" match trong "Quận 12")
        for district in self.districts:
            district_pattern = r'\b' + re.escape(district.lower()) + r'\b'
            
            if re.search(district_pattern, text_lower):
                return district
        
        # Fallback: Q.4, Q4 format
        match = re.search(r'q\.?\s*(\d{1,2})', text_lower)
        if match:
            district_num = match.group(1)
            return f'Quận {district_num}'
        
        return None


# Usage example (for testing)
if __name__ == '__main__':
    logging.basicConfig(level=logging.DEBUG)
    
    parser = AddressParser()
    
    # Test cases
    test_cases = [
        {
            'title': 'Phòng trọ 123 Nguyễn Tất Thành, P.13, Q.4',
            'description': 'Gần trường NTT, có wifi, điều hòa',
            'expected': {
                'street': 'Nguyễn Tất Thành',
                'ward': 'Phường 13',
                'district': 'Quận 4'
            }
        },
        {
            'title': 'Cho thuê đường Tô Ký, Quận 12',
            'description': 'Gần Đại học NTT An Phú Đông',
            'expected': {
                'street': 'Tô Ký',
                'district': 'Quận 12'
            }
        },
        {
            'title': 'Phòng trọ gần đường Nguyễn Thị Thập',
            'description': 'Quận 7, Phường Tân Hưng, có điện thoại',
            'expected': {
                'street': 'Nguyễn Thị Thập',
                'ward': 'Phường Tân Hưng',
                'district': 'Quận 7'
            }
        },
        {
            'title': '45A Huỳnh Tấn Phát cho thuê',
            'description': 'Phường Tân Thuận Đông, Quận 7, sát RMIT',
            'expected': {
                'street': 'Huỳnh Tấn Phát',
                'ward': 'Phường Tân Thuận Đông',
                'district': 'Quận 7'
            }
        },
    ]
    
    print("\n" + "=" * 80)
    print("ADDRESS PARSER TEST SUITE")
    print("=" * 80 + "\n")
    
    passed = 0
    failed = 0
    
    for i, test in enumerate(test_cases, 1):
        print(f"\n--- Test {i} ---")
        print(f"Title: {test['title']}")
        print(f"Description: {test['description']}")
        
        result = parser.parse(test['title'], test['description'])
        
        print(f"\nResult:")
        print(f"  Street: {result['street']}")
        print(f"  Ward: {result['ward']}")
        print(f"  District: {result['district']}")
        print(f"  Full Address: {result['full_address']}")
        
        print(f"\nExpected:")
        for key, value in test['expected'].items():
            print(f"  {key}: {value}")
        
        # Validation
        test_passed = True
        for key, expected_value in test['expected'].items():
            if result.get(key) != expected_value:
                print(f"\n❌ FAIL: {key} mismatch!")
                print(f"   Expected: {expected_value}")
                print(f"   Got: {result.get(key)}")
                test_passed = False
        
        if test_passed:
            print("\n✅ PASS")
            passed += 1
        else:
            failed += 1
    
    print("\n" + "=" * 80)
    print(f"RESULTS: {passed} passed, {failed} failed out of {len(test_cases)} tests")
    print("=" * 80 + "\n")
