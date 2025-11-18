#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Script tự động tích hợp AgentBus vào Flask app
Chạy lệnh: python setup_bus_integration.py
"""

import os
import re
import shutil
from datetime import datetime

def backup_file(filepath):
    """Backup file trước khi sửa"""
    if os.path.exists(filepath):
        backup_path = f"{filepath}.backup_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
        shutil.copy2(filepath, backup_path)
        print(f"✅ Đã backup: {backup_path}")
        return backup_path
    return None

def check_file_exists(filepath):
    """Kiểm tra file tồn tại"""
    if not os.path.exists(filepath):
        print(f"❌ Lỗi: File không tồn tại: {filepath}")
        return False
    print(f"✅ File tồn tại: {filepath}")
    return True

def add_imports_to_app():
    """Thêm import AgentBus vào app.py"""
    app_file = "app.py"
    
    if not check_file_exists(app_file):
        return False
    
    # Đọc nội dung file
    with open(app_file, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Kiểm tra đã có import chưa
    if "from agents.agent_bus_simple import AgentBus" in content:
        print("⚠️  Import AgentBus đã tồn tại, bỏ qua")
        return True
    
    # Tìm dòng import rental_search
    pattern = r"from utils\.rental_search import.*\n"
    match = re.search(pattern, content)
    
    if match:
        # Thêm import ngay sau dòng rental_search
        insert_pos = match.end()
        new_imports = "# Import AgentBus cho tìm tuyến xe\nfrom agents.agent_bus_simple import AgentBus\nimport asyncio\n"
        
        content = content[:insert_pos] + new_imports + content[insert_pos:]
        
        # Backup và ghi file
        backup_file(app_file)
        with open(app_file, 'w', encoding='utf-8') as f:
            f.write(content)
        
        print("✅ Đã thêm import AgentBus vào app.py")
        return True
    else:
        print("❌ Không tìm thấy dòng import rental_search")
        return False

def add_bus_agent_init():
    """Thêm khởi tạo bus_agent"""
    app_file = "app.py"
    
    with open(app_file, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Kiểm tra đã có chưa
    if "bus_agent = AgentBus()" in content:
        print("⚠️  Khởi tạo bus_agent đã tồn tại, bỏ qua")
        return True
    
    # Tìm dòng initialize_rental_search
    pattern = r"(# Initialize rental search system.*?debug_logs\.append\(f\"❌ Failed to initialize rental search: \{str\(e\)\}\"\))"
    match = re.search(pattern, content, re.DOTALL)
    
    if match:
        insert_pos = match.end()
        
        init_code = """

# Initialize bus agent
try:
    bus_agent = AgentBus()
    debug_logs.append("✅ Bus agent initialized")
except Exception as e:
    debug_logs.append(f"❌ Failed to initialize bus agent: {str(e)}")
    bus_agent = None
"""
        
        content = content[:insert_pos] + init_code + content[insert_pos:]
        
        backup_file(app_file)
        with open(app_file, 'w', encoding='utf-8') as f:
            f.write(content)
        
        print("✅ Đã thêm khởi tạo bus_agent")
        return True
    else:
        print("❌ Không tìm thấy vị trí thích hợp để thêm khởi tạo")
        return False

def add_detect_bus_intent_function():
    """Thêm hàm detect_bus_route_intent"""
    app_file = "app.py"
    
    with open(app_file, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Kiểm tra đã có chưa
    if "def detect_bus_route_intent(" in content:
        print("⚠️  Hàm detect_bus_route_intent đã tồn tại, bỏ qua")
        return True
    
    # Tìm dòng conversation_store_file
    pattern = r'(conversation_store_file = "server_conversation_store\.json")'
    match = re.search(pattern, content)
    
    if match:
        insert_pos = match.end()
        
        function_code = """

def detect_bus_route_intent(user_message: str):
    \"\"\"
    Phát hiện xem user có muốn tìm tuyến xe bus không
    
    Returns:
        dict hoặc None
        - None: không phải intent tìm xe bus
        - dict: {"from": "điểm đi", "to": "điểm đến"}
    \"\"\"
    message_lower = user_message.lower()
    
    # Các từ khóa chỉ intent tìm xe bus
    bus_keywords = [
        'xe bus', 'xe buýt', 'xe buyt', 'tuyến xe', 'tuyến bus',
        'đi xe bus', 'bắt xe', 'lên xe', 'busmap'
    ]
    
    # Các từ khóa chỉ hành động "đi từ A đến B"
    route_patterns = [
        'đi từ', 'đi tu', 'từ', 'tu',
        'làm sao đi', 'lam sao di',
        'cách đi', 'cach di',
        'hướng dẫn đi', 'huong dan di'
    ]
    
    # Kiểm tra có từ khóa bus HOẶC từ khóa route
    has_bus_keyword = any(keyword in message_lower for keyword in bus_keywords)
    has_route_pattern = any(pattern in message_lower for pattern in route_patterns)
    
    if not (has_bus_keyword or has_route_pattern):
        return None  # Không phải intent tìm xe bus
    
    # Trích xuất điểm đi và điểm đến
    import re
    
    # Pattern 1: "từ A đến B"
    pattern1 = r'từ\\s+([^đ]+?)\\s+đến\\s+(.+?)(?:\\?|$|bằng|bằng xe)'
    pattern2 = r'tu\\s+([^đd]+?)\\s+den\\s+(.+?)(?:\\?|$|bang)'
    
    match = re.search(pattern1, message_lower) or re.search(pattern2, message_lower)
    
    if match:
        from_loc = match.group(1).strip()
        to_loc = match.group(2).strip()
        
        # Làm sạch các từ thừa
        from_loc = from_loc.replace('điểm', '').replace('diem', '').strip()
        to_loc = to_loc.replace('điểm', '').replace('diem', '').strip()
        
        return {
            "from": from_loc,
            "to": to_loc
        }
    
    # Pattern 2: "đi A B" (không có từ "từ...đến")
    if 'đi' in message_lower or 'di' in message_lower:
        # Loại bỏ các từ không cần thiết
        clean_msg = message_lower
        for word in ['làm sao', 'lam sao', 'cách', 'cach', 'đi', 'di', 'bằng xe bus', 'bang xe bus', 'xe bus', 'xe buyt', '?']:
            clean_msg = clean_msg.replace(word, ' ')
        
        # Tách thành các từ
        words = [w.strip() for w in clean_msg.split() if w.strip()]
        
        # Nếu còn ít nhất 4 từ, coi như có 2 địa điểm
        if len(words) >= 4:
            mid_point = len(words) // 2
            from_loc = ' '.join(words[:mid_point])
            to_loc = ' '.join(words[mid_point:])
            
            return {
                "from": from_loc,
                "to": to_loc
            }
    
    return None
"""
        
        content = content[:insert_pos] + function_code + content[insert_pos:]
        
        backup_file(app_file)
        with open(app_file, 'w', encoding='utf-8') as f:
            f.write(content)
        
        print("✅ Đã thêm hàm detect_bus_route_intent")
        return True
    else:
        print("❌ Không tìm thấy vị trí thích hợp để thêm hàm")
        return False

def add_bus_route_handler():
    """Thêm xử lý bus route trong hàm /api/chat"""
    app_file = "app.py"
    
    with open(app_file, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Kiểm tra đã có chưa
    if "detect_bus_route_intent(user_input)" in content:
        print("⚠️  Xử lý bus intent đã tồn tại, bỏ qua")
        return True
    
    # Tìm dòng "# 0. ƯU TIÊN CAO NHẤT: Kiểm tra intent tìm phòng trọ"
    pattern = r'(        # 0\. ƯU TIÊN CAO NHẤT: Kiểm tra intent tìm phòng trọ)'
    match = re.search(pattern, content)
    
    if match:
        insert_pos = match.start()
        
        handler_code = """        # -1. ƯU TIÊN CAO NHẤT NHẤT: Kiểm tra intent tìm tuyến xe bus
        bus_intent = detect_bus_route_intent(user_input)
        
        if bus_intent and bus_agent:
            debug_logs.append(f"🚌 Phát hiện intent tìm xe bus: {bus_intent['from']} → {bus_intent['to']}")
            
            try:
                # Gọi AgentBus để tìm tuyến
                loop = asyncio.new_event_loop()
                asyncio.set_event_loop(loop)
                bus_result = loop.run_until_complete(
                    bus_agent.search_route(bus_intent['from'], bus_intent['to'])
                )
                loop.close()
                
                if bus_result['success']:
                    # Format kết quả thành text đẹp
                    from agents.agent_bus_simple import BusRoute
                    
                    answer_lines = [
                        f"🚌 **Tìm tuyến xe bus: {bus_intent['from']} → {bus_intent['to']}**\\n",
                        f"✅ Tìm thấy {bus_result['total_routes']} tuyến đường:\\n"
                    ]
                    
                    for route_data in bus_result['routes']:
                        route = BusRoute()
                        route.option_id = route_data['option_id']
                        route.total_time_min = route_data['total_time_min']
                        route.total_distance_km = route_data['total_distance_km']
                        route.total_transfers = route_data['total_transfers']
                        route.total_cost_vnd = route_data['total_cost_vnd']
                        route.steps = route_data['steps']
                        
                        answer_lines.append(route.format_for_chatbot())
                        answer_lines.append("\\n" + "="*60 + "\\n")
                    
                    answer_lines.append("\\n⚠️ **Lưu ý:** Dữ liệu tuyến xe được tạo tự động. Vui lòng kiểm tra lại thông tin trước khi đi.\\n")
                    answer_lines.append("💡 Bạn có thể hỏi thêm: 'Có tuyến nào nhanh hơn không?' hoặc 'Tuyến nào rẻ nhất?'")
                    
                    bus_answer = "\\n".join(answer_lines)
                    
                    # Lưu vào lịch sử chat
                    chat_item = {
                        "question": user_input,
                        "answer": bus_answer,
                        "docs": f"Bus Route Search: {bus_intent['from']} → {bus_intent['to']}",
                        "timestamp": datetime.datetime.now().isoformat()
                    }
                    
                    session['chat_history'].append(chat_item)
                    
                    if session_id in server_conversation_store:
                        server_conversation_store[session_id].append(chat_item)
                    else:
                        server_conversation_store[session_id] = [chat_item]
                    
                    session.modified = True
                    
                    try:
                        with open(conversation_store_file, 'w', encoding='utf-8') as f:
                            json.dump(server_conversation_store, f, ensure_ascii=False, indent=2)
                    except Exception as e:
                        debug_logs.append(f"Lỗi lưu conversation store: {str(e)}")
                    
                    return jsonify({
                        "success": True,
                        "answer": bus_answer,
                        "docs": f"Bus Route Search: {bus_intent['from']} → {bus_intent['to']}",
                        "chat_history": session.get('chat_history', []),
                        "session_id": session_id,
                        "debug": debug_logs
                    })
            
            except Exception as e:
                debug_logs.append(f"❌ Lỗi khi tìm tuyến xe bus: {str(e)}")
                import traceback
                debug_logs.append(f"Stack trace: {traceback.format_exc()}")
        
"""
        
        content = content[:insert_pos] + handler_code + content[insert_pos:]
        
        backup_file(app_file)
        with open(app_file, 'w', encoding='utf-8') as f:
            f.write(content)
        
        print("✅ Đã thêm xử lý bus intent vào /api/chat")
        return True
    else:
        print("❌ Không tìm thấy vị trí thích hợp để thêm handler")
        return False

def main():
    """Chạy tất cả các bước tích hợp"""
    print("="*70)
    print("🚌 SCRIPT TỰ ĐỘNG TÍCH HỢP AGENTBUS VÀO FLASK")
    print("="*70)
    print()
    
    # Kiểm tra các file cần thiết
    print("📋 BƯỚC 1: Kiểm tra các file cần thiết...")
    print("-"*70)
    
    required_files = [
        "app.py",
        "agents/agent_bus_simple.py"
    ]
    
    all_exist = True
    for filepath in required_files:
        if not check_file_exists(filepath):
            all_exist = False
    
    if not all_exist:
        print("\n❌ Thiếu file cần thiết! Vui lòng tạo các file trước.")
        return False
    
    print()
    
    # Thực hiện các bước tích hợp
    print("🔧 BƯỚC 2: Tích hợp vào app.py...")
    print("-"*70)
    
    steps = [
        ("Thêm import", add_imports_to_app),
        ("Khởi tạo bus_agent", add_bus_agent_init),
        ("Thêm hàm detect intent", add_detect_bus_intent_function),
        ("Thêm xử lý bus route", add_bus_route_handler)
    ]
    
    success_count = 0
    for step_name, step_func in steps:
        print(f"\n▶ {step_name}...")
        try:
            if step_func():
                success_count += 1
        except Exception as e:
            print(f"❌ Lỗi: {str(e)}")
            import traceback
            traceback.print_exc()
    
    print()
    print("="*70)
    print(f"✅ Hoàn thành {success_count}/{len(steps)} bước")
    print("="*70)
    
    if success_count == len(steps):
        print()
        print("🎉 TÍCH HỢP THÀNH CÔNG!")
        print()
        print("📝 Các bước tiếp theo:")
        print("   1. Khởi động server: python app.py")
        print("   2. Mở trình duyệt: http://localhost:8501")
        print("   3. Test câu hỏi: 'Làm sao đi từ Đại học Nguyễn Tất Thành đến Ký túc xá Khu B?'")
        print()
        print("📄 Các file backup đã tạo (để phòng khi có lỗi):")
        for backup in [f for f in os.listdir('.') if f.startswith('app.py.backup_')]:
            print(f"   - {backup}")
    else:
        print()
        print("⚠️  Một số bước chưa hoàn thành.")
        print("Vui lòng kiểm tra lại các lỗi ở trên và sửa thủ công.")
        print()
        print("📖 Xem hướng dẫn chi tiết: HUONG_DAN_TICH_HOP_BUS.md")
    
    return success_count == len(steps)

if __name__ == "__main__":
    main()
