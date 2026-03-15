#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
MASTER AI AGENT - Orchestrator
Quản lý và điều phối 2 AI Agent con: AgentTrọ và AgentBus
"""

import uuid
import json
import logging
import asyncio
from datetime import datetime
from typing import Dict, List, Optional, Tuple
from enum import Enum

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Import AgentTro
try:
    from agents.agent_tro import AgentTro
    AGENT_TRO_AVAILABLE = True
except ImportError:
    try:
        from agent_tro import AgentTro
        AGENT_TRO_AVAILABLE = True
    except ImportError:
        AGENT_TRO_AVAILABLE = False
        logger.warning("AgentTro not available")


class IntentType(Enum):
    """Loại intent người dùng"""
    RENTAL_SEARCH = "rental_search"
    BUS_ROUTE = "bus_route"
    GENERAL_CHAT = "general_chat"


class TaskStatus(Enum):
    """Trạng thái task"""
    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"


class Task:
    """Đại diện cho một task"""
    
    def __init__(self, task_type: IntentType, params: Dict):
        self.id = str(uuid.uuid4())
        self.type = task_type
        self.status = TaskStatus.PENDING
        self.params = params
        self.result = None
        self.error_message = None
        self.created_at = datetime.now()
        self.started_at = None
        self.completed_at = None
        self.retry_count = 0
    
    def to_dict(self) -> Dict:
        """Convert task to dictionary"""
        return {
            "id": self.id,
            "type": self.type.value,
            "status": self.status.value,
            "params": self.params,
            "result": self.result,
            "error_message": self.error_message,
            "created_at": self.created_at.isoformat(),
            "started_at": self.started_at.isoformat() if self.started_at else None,
            "completed_at": self.completed_at.isoformat() if self.completed_at else None,
            "retry_count": self.retry_count
        }


class IntentClassifier:
    """Phân loại intent từ user input"""
    
    def __init__(self):
        # Keywords cho rental search
        self.rental_keywords = [
            'phòng trọ', 'phong tro', 'nhà trọ', 'nha tro',
            'cho thuê', 'cho thue', 'thuê phòng', 'thue phong',
            'tìm phòng', 'tim phong', 'tìm trọ', 'tim tro',
            'rental', 'room for rent', 'chỗ ở', 'cho o'
        ]
        
        # Keywords cho bus route
        self.bus_keywords = [
            'xe bus', 'xe buýt', 'xe buyt', 'tuyến xe',
            'đi xe', 'di xe', 'làm sao đi', 'lam sao di',
            'đường đi', 'duong di', 'cách đi', 'cach di',
            'bus route', 'how to go', 'đi từ', 'di tu',
            'đến', 'den', 'tới', 'toi'
        ]
    
    def classify(self, user_input: str) -> IntentType:
        """
        Phân loại intent
        
        Args:
            user_input: Câu hỏi của user
            
        Returns:
            IntentType: rental_search, bus_route, hoặc general_chat
        """
        user_input_lower = user_input.lower()
        
        # Check rental keywords
        if any(keyword in user_input_lower for keyword in self.rental_keywords):
            logger.info(f"Classified as RENTAL_SEARCH: {user_input[:50]}...")
            return IntentType.RENTAL_SEARCH
        
        # Check bus keywords
        if any(keyword in user_input_lower for keyword in self.bus_keywords):
            logger.info(f"Classified as BUS_ROUTE: {user_input[:50]}...")
            return IntentType.BUS_ROUTE
        
        # Default to general chat
        logger.info(f"Classified as GENERAL_CHAT: {user_input[:50]}...")
        return IntentType.GENERAL_CHAT
    
    def extract_rental_params(self, user_input: str) -> Dict:
        """
        Trích xuất parameters cho rental search
        
        Returns:
            Dict với các keys: district, min_price, max_price, min_area, max_area
        """
        import re
        
        params = {}
        user_input_lower = user_input.lower()
        
        # Extract district
        district_patterns = [
            r'quận\s*(\d+|[a-záàảãạăắằẳẵặâấầẩẫậéèẻẽẹêếềểễệíìỉĩịóòỏõọôốồổỗộơớờởỡợúùủũụưứừửữựýỳỷỹỵđ\s]+)',
            r'q\.?\s*(\d+)',
            r'huyện\s*([a-záàảãạăắằẳẵặâấầẩẫậéèẻẽẹêếềểễệíìỉĩịóòỏõọôốồổỗộơớờởỡợúùủũụưứừửữựýỳỷỹỵđ\s]+)',
        ]
        
        for pattern in district_patterns:
            match = re.search(pattern, user_input_lower)
            if match:
                district_value = match.group(1).strip()
                # Normalize
                if district_value.isdigit():
                    params['district'] = f'Quận {district_value}'
                else:
                    params['district'] = district_value.title()
                break
        
        # Extract price (max)
        price_patterns = [
            r'dưới\s*(\d+(?:\.\d+)?)\s*(triệu|tr|củ|k)',
            r'(?:giá\s*)?(?:max|tối đa|không quá)\s*(\d+(?:\.\d+)?)\s*(triệu|tr|củ|k)',
            r'(\d+(?:\.\d+)?)\s*(triệu|tr|củ|k)\s*(?:trở xuống|trở lại|trở về)',
            r'giá\s*(\d+(?:\.\d+)?)\s*(triệu|tr|củ|k)',  # NEW: "giá 3 triệu"
            r'khoảng\s*(\d+(?:\.\d+)?)\s*(triệu|tr|củ|k)',  # NEW: "khoảng 3 triệu"
        ]
        
        for pattern in price_patterns:
            match = re.search(pattern, user_input_lower)
            if match:
                price_value = float(match.group(1))
                unit = match.group(2)
                
                # Convert to VND
                if unit in ['triệu', 'tr']:
                    params['max_price'] = int(price_value * 1_000_000)
                elif unit == 'củ':
                    params['max_price'] = int(price_value * 100_000)
                elif unit == 'k':
                    params['max_price'] = int(price_value * 1000)
                break
        
        # Extract price range (from X to Y)
        range_pattern = r'từ\s*(\d+(?:\.\d+)?)\s*(?:đến|tới|-)\s*(\d+(?:\.\d+)?)\s*(triệu|tr)'
        match = re.search(range_pattern, user_input_lower)
        if match:
            min_price = float(match.group(1))
            max_price = float(match.group(2))
            unit = match.group(3)
            
            if unit in ['triệu', 'tr']:
                params['min_price'] = int(min_price * 1_000_000)
                params['max_price'] = int(max_price * 1_000_000)
        
        # Extract area
        area_patterns = [
            r'trên\s*(\d+)\s*m2',
            r'(?:diện tích|dt)\s*(?:từ\s*)?(\d+)\s*m2',
            r'(\d+)\s*m2\s*(?:trở lên)',
        ]
        
        for pattern in area_patterns:
            match = re.search(pattern, user_input_lower)
            if match:
                params['min_area'] = int(match.group(1))
                break
        
        # Default limit
        params['limit'] = 20
        
        logger.info(f"Extracted rental params: {params}")
        return params
    
    def extract_bus_params(self, user_input: str) -> Dict:
        """
        Trích xuất parameters cho bus route
        
        Returns:
            Dict với các keys: from_location, to_location
        """
        import re
        
        params = {}
        
        # Pattern: "đi từ X đến Y"
        pattern1 = r'(?:đi\s*)?từ\s*(.+?)\s*(?:đến|tới|về)\s*(.+?)(?:\?|$|\.)'
        match = re.search(pattern1, user_input, re.IGNORECASE)
        
        if match:
            params['from_location'] = match.group(1).strip()
            params['to_location'] = match.group(2).strip()
        else:
            # Pattern: "làm sao đi X Y"
            pattern2 = r'(?:làm\s*sao|cách|thế\s*nào)\s*(?:đi|đến)\s*(.+?)\s*(?:đến|tới)\s*(.+?)(?:\?|$|\.)'
            match = re.search(pattern2, user_input, re.IGNORECASE)
            
            if match:
                params['from_location'] = match.group(1).strip()
                params['to_location'] = match.group(2).strip()
        
        # Nếu không tìm thấy pattern, thử split bằng "đến"
        if not params:
            parts = re.split(r'\s+(?:đến|tới)\s+', user_input, flags=re.IGNORECASE)
            if len(parts) == 2:
                params['from_location'] = parts[0].strip()
                params['to_location'] = parts[1].replace('?', '').strip()
        
        logger.info(f"Extracted bus params: {params}")
        return params


class MasterAgent:
    """
    Master AI Agent - Orchestrator chính
    Quản lý và điều phối AgentTrọ và AgentBus
    """
    
    def __init__(self, db_config: Optional[Dict] = None):
        """
        Initialize Master Agent
        
        Args:
            db_config: MySQL config dict
        """
        self.classifier = IntentClassifier()
        self.db_config = db_config or {
            'host': 'localhost',
            'database': 'ntt_student_support',
            'user': 'root',
            'password': '',
            'charset': 'utf8mb4'
        }
        
        # Task storage (in-memory for now, will use DB later)
        self.tasks: Dict[str, Task] = {}
        
        # Rate limiting: track last request time per session
        self.last_request_time: Dict[str, float] = {}
        self.min_request_interval = 1.5  # Tối thiểu 1.5 giây giữa các request
        
        # Initialize AgentTro if available
        if AGENT_TRO_AVAILABLE:
            self.agent_tro = AgentTro()
            logger.info("✅ AgentTro initialized")
        else:
            self.agent_tro = None
            logger.warning("⚠️ AgentTro not available")
        
        # AgentBus (will be initialized later)
        self.agent_bus = None
        
        logger.info("MasterAgent initialized")
    
    def process_user_input(self, user_input: str, session_id: Optional[str] = None) -> Dict:
        """
        Xử lý input từ user
        
        Args:
            user_input: Câu hỏi của user
            session_id: Session ID (optional)
            
        Returns:
            Dict chứa response
        """
        import time
        
        logger.info(f"Processing user input: {user_input[:100]}...")
        
        # Rate limiting check
        if session_id:
            current_time = time.time()
            last_time = self.last_request_time.get(session_id, 0)
            time_since_last = current_time - last_time
            
            if time_since_last < self.min_request_interval:
                wait_time = self.min_request_interval - time_since_last
                logger.warning(f"⏳ Rate limiting: session {session_id[:8]} needs to wait {wait_time:.1f}s")
                time.sleep(wait_time)
            
            self.last_request_time[session_id] = time.time()
        
        # Classify intent
        intent = self.classifier.classify(user_input)
        
        # Route to appropriate handler
        if intent == IntentType.RENTAL_SEARCH:
            return self.handle_rental_search(user_input, session_id)
        
        elif intent == IntentType.BUS_ROUTE:
            return self.handle_bus_route(user_input, session_id)
        
        else:
            return self.handle_general_chat(user_input, session_id)
    
    def handle_rental_search(self, user_input: str, session_id: Optional[str] = None) -> Dict:
        """
        Xử lý tìm kiếm phòng trọ
        
        Returns:
            Dict: {
                "success": bool,
                "intent": "rental_search",
                "task_id": str,
                "message": str,
                "data": {...}
            }
        """
        logger.info("Handling rental search")
        
        # Extract parameters
        params = self.classifier.extract_rental_params(user_input)
        logger.info(f"Extracted rental params: {params}")
        
        # Validate params
        if not params.get('district') and not params.get('max_price'):
            logger.warning("Validation failed: no district or max_price")
            return {
                "success": False,
                "intent": "rental_search",
                "message": "Bạn cần cung cấp ít nhất quận/huyện hoặc mức giá để tìm kiếm phòng trọ.",
                "suggestion": "Ví dụ: 'Tìm phòng trọ Quận 12 dưới 3 triệu'"
            }
        
        # Create task
        task = Task(IntentType.RENTAL_SEARCH, params)
        self.tasks[task.id] = task
        
        # Call AgentTro if available
        if self.agent_tro is None:
            logger.error("AgentTro not initialized")
            return {
                "success": False,
                "intent": "rental_search",
                "message": "Chức năng tìm phòng trọ tạm thời không khả dụng.",
                "error": "AgentTro not available"
            }
        
        try:
            # Run async scraping in event loop
            loop = asyncio.new_event_loop()
            asyncio.set_event_loop(loop)
            
            # Call search_rentals with extracted params (NO user_query parameter!)
            result = loop.run_until_complete(
                self.agent_tro.search_rentals(
                    district=params.get('district'),
                    min_price=params.get('min_price'),
                    max_price=params.get('max_price'),
                    min_area=params.get('min_area'),
                    max_area=params.get('max_area'),
                    limit=params.get('limit', 20)
                )
            )
            
            loop.close()
            
            # Extract rentals from result dict
            logger.info(f"AgentTro result: {result}")
            logger.info(f"Result type: {type(result)}, Success: {result.get('success') if isinstance(result, dict) else 'N/A'}")
            
            if isinstance(result, dict) and result.get('success'):
                rentals = result.get('data', {}).get('rentals', [])
                logger.info(f"Extracted rentals: {len(rentals)} items")
            else:
                rentals = []
                logger.warning("Result is not successful or not a dict")
            
            logger.info(f"AgentTro returned {len(rentals)} rentals")
            
            # Update task status
            task.status = TaskStatus.COMPLETED
            task.result = rentals
            task.completed_at = datetime.now()
            
            # Format response message
            if rentals:
                message = f"🏡 Tìm thấy {len(rentals)} phòng trọ phù hợp"
                if params.get('district'):
                    message += f" tại {params['district']}"
                if params.get('max_price'):
                    message += f" dưới {params['max_price']:,} VND"
            else:
                message = "Không tìm thấy phòng trọ phù hợp với yêu cầu."
            
            return {
                "success": True,
                "intent": "rental_search",
                "task_id": task.id,
                "message": message,
                "params": params,
                "rentals": [
                    {
                        "title": r.get('title') if isinstance(r, dict) else r.title,
                        "price": r.get('price') if isinstance(r, dict) else r.price,
                        "area": r.get('area') if isinstance(r, dict) else r.area,
                        "district": r.get('district') if isinstance(r, dict) else r.district,
                        "address": r.get('address') if isinstance(r, dict) else r.address,
                        "phone": r.get('phone') if isinstance(r, dict) else r.phone,
                        "description": r.get('description') if isinstance(r, dict) else r.description,
                        "listing_url": r.get('listing_url') if isinstance(r, dict) else r.listing_url,
                        "photo_url": r.get('photo_url') if isinstance(r, dict) else r.photo_url,
                        "source": r.get('source') if isinstance(r, dict) else r.source
                    }
                    for r in rentals
                ],
                "count": len(rentals),
                "status": "completed"
            }
            
        except Exception as e:
            logger.error(f"Error calling AgentTro: {e}")
            import traceback
            traceback.print_exc()
            
            task.status = TaskStatus.FAILED
            task.error_message = str(e)
            task.completed_at = datetime.now()
            
            return {
                "success": False,
                "intent": "rental_search",
                "task_id": task.id,
                "message": "Có lỗi xảy ra khi tìm kiếm phòng trọ.",
                "error": str(e),
                "status": "failed"
            }
    
    def handle_bus_route(self, user_input: str, session_id: Optional[str] = None) -> Dict:
        """
        Xử lý tìm tuyến xe bus
        
        Returns:
            Dict: {
                "success": bool,
                "intent": "bus_route",
                "task_id": str,
                "message": str,
                "data": {...}
            }
        """
        logger.info("Handling bus route search")
        
        # Extract parameters
        params = self.classifier.extract_bus_params(user_input)
        
        # Validate params
        if not params.get('from_location') or not params.get('to_location'):
            return {
                "success": False,
                "intent": "bus_route",
                "message": "Bạn cần cung cấp điểm đi và điểm đến để tìm tuyến xe bus.",
                "suggestion": "Ví dụ: 'Làm sao đi từ ĐH Nguyễn Tất Thành đến Ký túc xá Khu B'"
            }
        
        # Create task
        task = Task(IntentType.BUS_ROUTE, params)
        self.tasks[task.id] = task
        
        # TODO: Dispatch to AgentBus (will implement later)
        logger.info(f"Created bus route task: {task.id}")
        
        return {
            "success": True,
            "intent": "bus_route",
            "task_id": task.id,
            "message": f"Đang tìm tuyến xe bus từ {params['from_location']} đến {params['to_location']}...",
            "params": params,
            "status": "pending",
            "note": "AgentBus chưa được tích hợp. Sẽ triển khai trong bước tiếp theo."
        }
    
    def handle_general_chat(self, user_input: str, session_id: Optional[str] = None) -> Dict:
        """
        Xử lý chat thông thường (không phải tìm trọ/bus)
        
        Returns:
            Dict: Trả về None để chatbot hiện tại xử lý
        """
        logger.info("Handling general chat - passing to existing chatbot")
        
        return {
            "success": True,
            "intent": "general_chat",
            "message": "Chuyển sang chatbot chính để xử lý",
            "pass_to_chatbot": True
        }
    
    def get_task_status(self, task_id: str) -> Optional[Dict]:
        """
        Lấy trạng thái của task
        
        Args:
            task_id: Task ID
            
        Returns:
            Dict chứa thông tin task hoặc None
        """
        task = self.tasks.get(task_id)
        
        if not task:
            return None
        
        return task.to_dict()
    
    def get_all_tasks(self, intent_type: Optional[IntentType] = None) -> List[Dict]:
        """
        Lấy danh sách tất cả tasks
        
        Args:
            intent_type: Filter theo intent type (optional)
            
        Returns:
            List of task dicts
        """
        if intent_type:
            filtered = [t for t in self.tasks.values() if t.type == intent_type]
        else:
            filtered = list(self.tasks.values())
        
        return [t.to_dict() for t in filtered]


# ============================================================================
# TESTING & DEMO
# ============================================================================

def demo_master_agent():
    """Demo Master Agent"""
    print("=" * 80)
    print("DEMO MASTER AI AGENT")
    print("=" * 80)
    
    # Initialize
    agent = MasterAgent()
    
    # Test cases
    test_inputs = [
        "Tìm  Quận 12 dưới 3 triệu",
        " Quận 7 từ 2 đến 4 triệu",
        "Làm sao đi từ ĐH Nguyễn Tất Thành đến Ký túc xá Khu B",
        "Đi xe bus từ Bến Thành đến Suối Tiên",
        "Học phí ngành CNTT là bao nhiêu?",  # General chat
    ]
    
    for i, user_input in enumerate(test_inputs, 1):
        print(f"\n{'=' * 80}")
        print(f"TEST {i}/{len(test_inputs)}")
        print(f"Input: {user_input}")
        print("-" * 80)
        
        # Process
        result = agent.process_user_input(user_input)
        
        # Print result
        print(json.dumps(result, indent=2, ensure_ascii=False))
    
    # Show all tasks
    print(f"\n{'=' * 80}")
    print(f"ALL TASKS ({len(agent.tasks)} total)")
    print("=" * 80)
    
    for task_id, task in agent.tasks.items():
        print(f"\nTask ID: {task_id}")
        print(f"Type: {task.type.value}")
        print(f"Status: {task.status.value}")
        print(f"Params: {task.params}")
    
    print("\n" + "=" * 80)
    print("DEMO COMPLETED")
    print("=" * 80)


if __name__ == '__main__':
    demo_master_agent()
