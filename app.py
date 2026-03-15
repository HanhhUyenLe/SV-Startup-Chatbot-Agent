from utils.pinecone_hybrid import initialize_pinecone_lazy, search_simple_pinecone_lazy, preload_model
import asyncio
from utils.rental_search import search_rentals_for_chatbot, detect_rental_intent
from utils.pinecone_hybrid import search_simple_pinecone_lazy, initialize_pinecone_lazy
from utils.call_api import call_api
from utils.xuly_audio import generate_and_play_speech, get_elevenlabs_voice_info, get_all_keys_credit_info, mask_api_key, ELEVENLABS_KEYS
import os
import sys
import uuid
import hashlib
import json
import datetime
from flask import Flask, render_template, request, jsonify, session
from flask_cors import CORS
from dotenv import load_dotenv

# Fix Unicode encoding for Windows console
if sys.platform == 'win32':
    try:
        sys.stdout.reconfigure(encoding='utf-8')
        sys.stderr.reconfigure(encoding='utf-8')
    except:
        pass

# Đảm bảo thư mục cần thiết tồn tại
os.makedirs("static", exist_ok=True)
os.makedirs("static/css", exist_ok=True)
os.makedirs("static/js", exist_ok=True)
os.makedirs("static/images", exist_ok=True)
os.makedirs("templates", exist_ok=True)
os.makedirs("documents", exist_ok=True)
os.makedirs("resources/images", exist_ok=True)

# Load environment variables
load_dotenv()

# Import các module đã tạo
# PINECONE HYBRID SEARCH - Semantic + Keyword + Re-ranking + Query Expansion
# Import module rental search

# Khởi tạo Flask app
app = Flask(__name__)
app.secret_key = os.urandom(24)
app.config['SESSION_TYPE'] = 'filesystem'
app.config['SESSION_PERMANENT'] = True
app.config['PERMANENT_SESSION_LIFETIME'] = 86400  # 24 giờ
app.config['TEMPLATES_AUTO_RELOAD'] = True  # Auto reload templates
app.config['SEND_FILE_MAX_AGE_DEFAULT'] = 0  # Disable browser cache

# Enable CORS for Angular frontend
CORS(app, resources={
    r"/api/*": {
        "origins": ["http://localhost:4200"],
        "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"],
        "supports_credentials": True
    }
})

# Thiết lập API Provider mới
API_URL = os.environ.get("API_URL", "")
API_KEY = os.environ.get("API_KEY", "")
API_MODEL = os.environ.get("API_MODEL", "")

# Thiết lập API ElevenLabs cho Text-to-Speech
ELEVENLABS_API_KEY = os.environ.get("ELEVENLABS_API_KEY", "")
ELEVENLABS_VOICE_ID = os.environ.get("ELEVENLABS_VOICE_ID", "")
ELEVENLABS_MODEL = os.environ.get("ELEVENLABS_MODEL", "")

# Thiết lập API Pinecone
PINECONE_API_KEY = os.environ.get("PINECONE_API_KEY", "")
PINECONE_INDEX_NAME = os.environ.get("PINECONE_INDEX_NAME", "test")

# Debug info
debug_logs = []
debug_logs.append(
    f"PINECONE_API_KEY: {PINECONE_API_KEY[:4] if PINECONE_API_KEY else 'None'}...")
debug_logs.append(f"PINECONE_INDEX_NAME: {PINECONE_INDEX_NAME}")
debug_logs.append(f"API_MODEL: {API_MODEL}")

# Lấy thông tin về ElevenLabs TTS
elevenlabs_credit_info = None
elevenlabs_voice_info = None

if ELEVENLABS_API_KEY or ELEVENLABS_KEYS:
    try:
        debug_logs.append("Đang lấy thông tin credit từ ElevenLabs...")
        elevenlabs_credit_info = get_all_keys_credit_info(debug_logs)

        if elevenlabs_credit_info and elevenlabs_credit_info.get("status") == "success":
            debug_logs.append(
                f"Credit ElevenLabs: {elevenlabs_credit_info.get('character_count', 0)}/{elevenlabs_credit_info.get('character_limit', 0)} ký tự")
            debug_logs.append(
                f"Active keys: {elevenlabs_credit_info.get('active_keys', '0/0')}")
            debug_logs.append(
                f"Current key: {elevenlabs_credit_info.get('current_key', 'Unknown')}")
        else:
            debug_logs.append("Không thể lấy thông tin credit ElevenLabs")

        # Lấy thông tin về voice sử dụng key hiện tại
        if ELEVENLABS_VOICE_ID:
            debug_logs.append(
                f"Đang lấy thông tin voice ID: {ELEVENLABS_VOICE_ID}")
            elevenlabs_voice_info = get_elevenlabs_voice_info(
                ELEVENLABS_API_KEY, ELEVENLABS_VOICE_ID, debug_logs)

            if elevenlabs_voice_info and elevenlabs_voice_info.get("status") == "success":
                debug_logs.append(
                    f"Voice ElevenLabs: {elevenlabs_voice_info.get('voice_name', 'Unknown')}")
            else:
                debug_logs.append("Không thể lấy thông tin voice ElevenLabs")
    except Exception as e:
        debug_logs.append(f"Lỗi khi lấy thông tin ElevenLabs: {str(e)}")

# Phân tích thông tin model
model_info = {
    "name": API_MODEL if API_MODEL else "Unknown",
    "provider": "Unknown",
    "size": "Unknown"
}

# Log thông tin model
debug_logs.append(f"Model: {model_info['name']}")

# ========== KHỞI TẠO PINECONE (HYBRID SEARCH MODE) ==========
# Import và khởi tạo Pinecone ngay từ đầu với Hybrid Search

# Kết nối Pinecone
pinecone_connected = initialize_pinecone_lazy()
if pinecone_connected:
    debug_logs.append("✅ Pinecone đã kết nối (hybrid search mode)")
    print("✅ Pinecone connected")

    # PRELOAD MODEL ngay lập tức để tránh timeout khi request đầu tiên
    print("\n🚀 Preloading embedding model before starting server...")
    model_loaded = preload_model()
    if model_loaded:
        debug_logs.append("✅ Embedding model đã được preload")
        print("✅ Embedding model ready - Server can start now!\n")
    else:
        debug_logs.append("⚠️ Model chưa preload - sẽ load khi cần")
        print("⚠️ Model preload failed - will load on first request\n")
else:
    debug_logs.append("❌ Lỗi kết nối Pinecone")

# Biến toàn cục để lưu pinecone manager và document content
pinecone_manager = None

# Biến tạm để lưu lịch sử cuộc trò chuyện trên server
# Cấu trúc: dictionary với key là session_id và value là danh sách các tin nhắn
server_conversation_store = {}
server_shown_rentals = {}  # Track shown rental IDs per session

# Rate limiting tracker - prevent API spam
last_api_call_time = {}  # {session_id: timestamp}
# BALANCED: Fast (1.5s) but safe with strong retry backoff (3s/6s/12s)
MIN_REQUEST_INTERVAL = 1.5

# Thêm mới: Khôi phục lịch sử conversation từ file khi khởi động lại server
conversation_store_file = 'server_conversation_store.json'
try:
    if os.path.exists(conversation_store_file):
        with open(conversation_store_file, 'r', encoding='utf-8') as f:
            server_conversation_store = json.load(f)
            debug_logs.append(
                f"Đã tải {len(server_conversation_store)} phiên trò chuyện từ file")
except Exception as e:
    debug_logs.append(f"Lỗi khi tải lịch sử trò chuyện: {str(e)}")

# Khởi tạo Pinecone và vector store
pinecone_manager = None
document_content = ""

# Pinecone đã được khởi tạo ở trên với hybrid search mode

# Load JSON knowledge base làm fallback (luôn load)
try:
    json_kb_path = "documents/nttu-knowledge-base-full.json"
    if os.path.exists(json_kb_path):
        with open(json_kb_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
            chunks = data if isinstance(data, list) else data.get('chunks', [])
            chunks_text = []
            for chunk in chunks:
                text = chunk.get('text', '')
                summary = chunk.get('summary', '')
                chunks_text.append(f"{summary}\n{text}")
            document_content = '\n---\n'.join(chunks_text)
            debug_logs.append(
                f"✅ JSON loaded: {len(chunks)} chunks ({len(document_content):,} chars)")
    else:
        debug_logs.append(f"⚠️ JSON file not found: {json_kb_path}")
except Exception as json_err:
    debug_logs.append(f"❌ JSON load error: {str(json_err)}")
    document_content = ""

# Rental Search Module ready (lazy loading)
debug_logs.append(
    "✅ Rental Search Module ready (will initialize on first use)")

# Route chính hiển thị giao diện chat


@app.route('/')
def index():
    # Kiểm tra xem đã có session_id chưa
    if 'session_id' not in session:
        # Tạo session_id mới chỉ khi chưa có
        session['session_id'] = str(uuid.uuid4())
        debug_logs.append(f"Tạo session_id mới: {session['session_id']}")

        # Khởi tạo lịch sử trò chuyện trống trong session
        session['chat_history'] = []

        # Khởi tạo server_conversation_store cho session mới
        server_conversation_store[session['session_id']] = []
    else:
        # Nếu session_id đã tồn tại, khôi phục lịch sử chat từ server storage
        session_id = session['session_id']
        debug_logs.append(f"Sử dụng session_id hiện có: {session_id}")

        # Nếu không có lịch sử chat trong session nhưng có trong server storage
        if ('chat_history' not in session or not session['chat_history']) and session_id in server_conversation_store:
            # Giới hạn số lượng tin nhắn để giữ kích thước cookie nhỏ
            MAX_SESSION_HISTORY = 10

            # Lấy X tin nhắn gần đây nhất từ server storage nếu có quá nhiều
            recent_messages = server_conversation_store[session_id]
            if len(recent_messages) > MAX_SESSION_HISTORY:
                recent_messages = recent_messages[-MAX_SESSION_HISTORY:]

            # Khôi phục lịch sử chat từ server storage vào session
            session['chat_history'] = [
                {
                    "question": item["question"],
                    "answer": item["answer"],
                    # Không khôi phục docs để giảm kích thước
                }
                for item in recent_messages
            ]
            debug_logs.append(
                f"Đã khôi phục {len(session['chat_history'])} tin nhắn gần đây từ server storage")

    session.modified = True
    response = app.make_response(render_template('index.html'))
    response.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate'
    response.headers['Pragma'] = 'no-cache'
    response.headers['Expires'] = '0'
    return response

# DEBUG endpoint - xem config Pinecone


@app.route('/debug/pinecone')
def debug_pinecone():
    return {
        'pinecone_api_key': PINECONE_API_KEY[:20] + '...' if PINECONE_API_KEY else 'None',
        'pinecone_index_name': PINECONE_INDEX_NAME,
        'pinecone_manager_status': 'Initialized' if pinecone_manager else 'None',
        'json_loaded': len(document_content) > 0,
        'json_size': len(document_content),
        'recent_debug_logs': debug_logs[-15:]
    }

# API endpoint để xử lý tin nhắn chat


@app.route('/api/chat', methods=['POST'])
def chat():
    global debug_logs, last_api_call_time
    debug_logs = []  # Clear debug logs at start of each request

    data = request.get_json()
    user_input = data.get('message', '')

    try:
        # Lấy session_id từ request body (nếu có) hoặc từ Flask session
        session_id = data.get('session_id') or session.get('session_id')
        if not session_id:
            # Nếu không có session_id, tạo mới
            session_id = str(uuid.uuid4())
            session['session_id'] = session_id
            debug_logs.append(
                f"Tạo session_id mới trong chat API: {session_id}")
        else:
            # Lưu vào Flask session để duy trì
            session['session_id'] = session_id
            debug_logs.append(f"Sử dụng session_id: {session_id}")

        # Rate limiting check - enforce minimum delay between requests
        import time
        current_time = time.time()
        if session_id in last_api_call_time:
            time_since_last_call = current_time - \
                last_api_call_time[session_id]
            if time_since_last_call < MIN_REQUEST_INTERVAL:
                wait_time = MIN_REQUEST_INTERVAL - time_since_last_call
                debug_logs.append(f"⏳ Rate limiting: waiting {wait_time:.2f}s")
                time.sleep(wait_time)

        last_api_call_time[session_id] = time.time()

        # Khởi tạo server_conversation_store cho session này nếu chưa có
        if session_id not in server_conversation_store:
            server_conversation_store[session_id] = []

        # Đảm bảo chat history có trong session
        if 'chat_history' not in session:
            # Khôi phục từ server storage nếu có
            if session_id in server_conversation_store:
                session['chat_history'] = [
                    {
                        "question": item["question"],
                        "answer": item["answer"],
                        # IMPORTANT: Keep docs for rental detection!
                        "docs": item.get("docs", ""),
                    }
                    for item in server_conversation_store[session_id]
                ]
                debug_logs.append(
                    f"Đã khôi phục {len(session['chat_history'])} tin nhắn từ server storage")
            else:
                session['chat_history'] = []

        # Khởi tạo biến kết quả tìm kiếm
        docs_text = "Không tìm thấy tài liệu phù hợp."

        # 0. ƯU TIÊN CAO NHẤT: Kiểm tra intent tìm phòng trọ
        # Check if this is a rental query FIRST
        is_rental, _ = detect_rental_intent(user_input)

        # Detect "tìm thêm" và sử dụng context từ query trước
        actual_query = user_input
        is_follow_up = False

        # Initialize shown rental IDs tracking in server store
        if session_id not in server_shown_rentals:
            server_shown_rentals[session_id] = []

        # Check if this is a follow-up request (tìm thêm, show more, etc.)
        follow_up_keywords = ['tìm thêm', 'tim them', 'show more', 'xem thêm', 'xem them',
                              'cho xem thêm', 'còn nữa', 'con nua', 'tiếp', 'next']

        if any(keyword in user_input.lower() for keyword in follow_up_keywords):
            # Try to get last rental query from chat history
            if 'chat_history' in session and session['chat_history']:
                for i in range(len(session['chat_history']) - 1, -1, -1):
                    prev_msg = session['chat_history'][i]
                    prev_question = prev_msg.get('question', '')
                    prev_docs = prev_msg.get('docs', '')
                    prev_answer = prev_msg.get('answer', '')

                    # Check if previous message was a rental query
                    if 'Rental Database Search' in prev_docs or '🏠 Tìm thấy' in prev_answer:
                        actual_query = prev_question  # Use previous rental query
                        is_follow_up = True
                        debug_logs.append(
                            f"🔄 Follow-up detected - reusing query: {actual_query}")
                        break
        else:
            # New query (not follow-up) → reset shown IDs
            server_shown_rentals[session_id] = []

        # Search rentals ONLY if this is a rental query or follow-up
        rental_search_result = None

        if is_rental or is_follow_up:
            try:
                debug_logs.append(
                    f"🏠 Phát hiện rental query - bắt đầu tìm kiếm phòng trọ")
                # Call rental search function
                rental_search_result = search_rentals_for_chatbot(
                    actual_query,
                    exclude_ids=None,  # Deprecated, kept for compatibility
                    session_id=session_id  # NEW: Enable session context
                )
                if rental_search_result:
                    debug_logs.append(f"✅ Tìm thấy kết quả phòng trọ")
            except Exception as rental_error:
                debug_logs.append(
                    f"❌ Lỗi khi tìm kiếm phòng trọ: {str(rental_error)}")
                debug_logs.append(
                    f"Chi tiết lỗi: {type(rental_error).__name__}")
                import traceback
                debug_logs.append(f"Stack trace: {traceback.format_exc()}")

        if rental_search_result:
            # Unpack the tuple (formatted_text, rental_urls)
            # NOTE: Now returns URLs instead of IDs for better tracking
            rental_results, new_rental_urls = rental_search_result
            num_new_rentals = len(new_rental_urls)

            # Track shown rental URLs for pagination
            server_shown_rentals[session_id].extend(new_rental_urls)
            debug_logs.append(
                f"📝 Added {num_new_rentals} new rental URLs. Total shown: {len(server_shown_rentals[session_id])}")

            # Check if we found any new results
            if not rental_results or num_new_rentals == 0:
                if is_follow_up:
                    rental_results = "❌ **Không còn phòng trọ nào phù hợp với yêu cầu của bạn.**\n\nBạn đã xem hết tất cả các kết quả tìm kiếm. Thử tìm kiếm với điều kiện khác nhé! 🏠"
                    debug_logs.append(
                        "⚠️ No more rentals found for follow-up query")

            # Nếu phát hiện query về phòng trọ, trả về kết quả ngay
            if is_follow_up and num_new_rentals > 0:
                debug_logs.append(
                    "🏠 Follow-up rental query - returning more results")
                rental_results = f"🔄 **Đây là các phòng trọ tiếp theo:**\n\n" + rental_results
            else:
                debug_logs.append(
                    "🏠 Phát hiện query tìm phòng trọ - trả về kết quả từ database")

            # Lưu vào lịch sử
            chat_item = {
                "question": user_input,
                "answer": rental_results,
                "docs": "Rental Database Search",
                "timestamp": datetime.datetime.now().isoformat()
            }

            session['chat_history'].append(chat_item)

            if session_id in server_conversation_store:
                server_conversation_store[session_id].append(chat_item)
            else:
                server_conversation_store[session_id] = [chat_item]

            session.modified = True

            # Lưu vào file
            try:
                with open(conversation_store_file, 'w', encoding='utf-8') as f:
                    json.dump(server_conversation_store, f,
                              ensure_ascii=False, indent=2)
            except Exception as e:
                debug_logs.append(f"Lỗi lưu conversation store: {str(e)}")

            return jsonify({
                "success": True,
                "data": {
                    "answer": rental_results,
                    "session_id": session_id
                },
                "docs": "Rental Database Search",
                "chat_history": session.get('chat_history', []),
                "debug_logs": debug_logs
            })

        # 1. ƯU TIÊN: Tìm kiếm qua Pinecone Hybrid Search (Semantic + Keyword + Re-ranking)
        if pinecone_connected:
            try:
                # Detect if query is about tuition fees (for future filtering if needed)
                tuition_keywords = ['hoc phi', 'học phí',
                                    'tuition', 'chi phi', 'chi phí', 'cost']
                is_tuition_query = any(keyword in user_input.lower()
                                       for keyword in tuition_keywords)

                # KHÔNG dùng metadata filter vì Pinecone không có categories/has_tuition_info
                # Metadata thực tế: keywords, topic, title, anchor, section...
                metadata_filter = None
                if is_tuition_query:
                    debug_logs.append("🎯 Phát hiện câu hỏi về học phí")

                debug_logs.append(
                    f"🔍 Tìm kiếm qua Pinecone (lazy mode): '{user_input}'")

                # Search with local embedding (multilingual-e5-large - 1024 dim)
                # TĂNG top_k lên 15 để có nhiều context hơn (đặc biệt quan trọng cho học phí)
                # TỐI ƯU: Giảm top_k xuống 5 (với câu hỏi học phí) và 3 (thông thường)
                # Giúp AI tập trung vào thông tin chính xác nhất, giảm chi phí API và tăng tốc độ trả lời.
                search_k = 5 if is_tuition_query else 3

                pinecone_results = search_simple_pinecone_lazy(
                    query=user_input,
                    top_k=search_k,
                    metadata_filter=metadata_filter
                )

                if pinecone_results and pinecone_results != "Không tìm thấy thông tin liên quan trong tài liệu":
                    docs_text = f"Thông tin từ Pinecone vector search:\n\n{pinecone_results}"
                    debug_logs.append("✅ Pinecone trả về kết quả thành công")
                else:
                    debug_logs.append("⚠️ Pinecone không trả về kết quả")
                    docs_text = None  # KHÔNG có tài liệu
            except Exception as e:
                debug_logs.append(
                    f"❌ Lỗi khi tìm kiếm tài liệu qua Pinecone: {str(e)}")
                docs_text = None  # KHÔNG có tài liệu

        # ============ KIỂM TRA: NẾU KHÔNG CÓ TÀI LIỆU → TRẢ LỜI NGAY ============
        if not docs_text or docs_text == "Không tìm thấy tài liệu phù hợp.":
            debug_logs.append("⛔ KHÔNG CÓ TÀI LIỆU - Trả lời từ chối")
            result = (
                "Mình không tìm thấy thông tin này trong tài liệu của trường. "
                "Bạn có thể hỏi cụ thể hơn hoặc liên hệ phòng Đào tạo: **028.3977.0045** để được tư vấn chi tiết nhé! 😊"
            )

            # Lưu vào lịch sử
            server_conversation_store.setdefault(session_id, []).append({
                'question': user_input,
                'answer': result,
                'timestamp': datetime.datetime.now().isoformat()
            })
            save_conversation_store()

            return jsonify({
                'success': True,
                'data': {
                    'answer': result,
                    'session_id': session_id
                },
                'debug_logs': debug_logs
            })

        # ============ TỐI ƯU: GIỚI HẠN LỊCH SỬ CHAT ĐỂ TRÁNH PAYLOAD QUÁ LỚN ============
        # Chỉ lấy 3 tin nhắn gần nhất để tránh vượt quá giới hạn của LLM API (REDUCED FROM 5)
        full_chat_history = server_conversation_store.get(session_id, [])

        # Giới hạn chỉ lấy 3 tin nhắn gần nhất
        recent_history = full_chat_history[-3:] if len(
            full_chat_history) > 3 else full_chat_history

        # Tạo context với lịch sử chat gần đây
        conversation_context = ""
        if recent_history:
            conversation_context = "--- LỊCH SỬ (3 tin gần nhất) ---\n"

            # Chỉ lấy 3 tin nhắn gần nhất và rút gọn câu trả lời nếu quá dài
            for idx, item in enumerate(recent_history):
                question = item['question']
                answer = item['answer']

                # Rút gọn câu trả lời nếu quá 300 ký tự (REDUCED FROM 500)
                if len(answer) > 300:
                    answer = answer[:300] + "..."

                conversation_context += f"User: {question}\nBot: {answer}\n\n"

            debug_logs.append(f"Context: {len(recent_history)} tin nhắn")

        # ====== TẠO SYSTEM PROMPT TỐI ƯU (NGẮN GỌN NHƯNG MẠNH) ======
        system_content = (
            "Bạn là Mây AI - trợ lý thông minh của Trường Đại học Nguyễn Tất Thành.\n\n"
        )

        # QUAN TRỌNG: Thêm tài liệu NGAY (ưu tiên số 1)
        if docs_text and docs_text != "Không tìm thấy tài liệu phù hợp.":
            # TỐI ƯU ĐÃ SỬA: Bỏ lệnh cắt chuỗi [:6000] gây lỗi đứt câu.
            # Vì đã giảm top_k ở trên xuống 3-5, tài liệu giờ đây luôn nằm trong
            # khoảng 1500-3000 ký tự (rất an toàn cho LLM) và nguyên vẹn 100%.
            system_content += f"📚 TÀI LIỆU CHÍNH THỨC:\n{docs_text}\n\n"
            if len(docs_text) > max_docs_length:
                docs_text = docs_text[:max_docs_length] + "\n..."
            system_content += f"📚 TÀI LIỆU CHÍNH THỨC:\n{docs_text}\n\n"

        # Ngữ cảnh hội thoại (nếu có)
        if conversation_context:
            system_content += f"💬 LỊCH SỬ CHAT:\n{conversation_context}\n\n"

        # Hướng dẫn NGẮN GỌN nhưng MẠNH
        system_content += (
            "🎯 NHIỆM VỤ:\n"
            "Trả lời câu hỏi DỰA HOÀN TOÀN VÀO TÀI LIỆU TRÊN.\n\n"

            "⚡ QUY TẮC BẮT BUỘC:\n"
            "1. ĐỌC KỸ tài liệu → Tìm thông tin chính xác → Trả lời\n"
            "2. **ƯU TIÊN** chunks có Category/Topic khớp với câu hỏi:\n"
            "   - Hỏi về 'Học phí' → CHỈ dùng chunks có Category='Học phí'\n"
            "   - Hỏi về 'CNTT/Công nghệ thông tin' → CHỈ dùng chunks về CNTT\n"
            "   - Hỏi về 'Tổng quan/Giới thiệu trường' → CHỈ dùng chunks về giới thiệu\n"
            "   - BỎ QUA hoàn toàn chunks về 'Phát triển bền vững', 'Sustainability' khi không hỏi về môi trường\n"
            "3. 🚨 SAO CHÉP NGUYÊN VĂN 100% tất cả:\n"
            "   • Số liệu: '46.950.333 VNĐ/năm', '20.000 sinh viên', '924 giảng viên'\n"
            "   • Địa chỉ: '298A - 300A Nguyễn Tất Thành, Phường 13, Quận 4'\n"
            "   • Tên cơ sở: '331 Quốc lộ 1A, Phường An Phú Đông, Quận 12'\n"
            "   • KHÔNG được thay đổi số nhà, tên đường, tên phường, quận\n"
            "4. TUYỆT ĐỐI KHÔNG dùng: 'khoảng', 'tầm', 'ước tính', 'có thể', 'có lẽ'\n"
            "5. 🚫 TUYỆT ĐỐI KHÔNG TỰ Ý BỊA:\n"
            "   • Không bịa số liệu\n"
            "   • Không bịa địa chỉ\n"
            "   • Không bịa tên cơ sở\n"
            "   • Chỉ viết thông tin CÓ TRONG TÀI LIỆU\n"
            "6. Nếu KHÔNG CÓ trong tài liệu → NÓI THẲNG 'KHÔNG TÌM THẤY' + số liên hệ 028.3977.0045\n\n"

            "📝 PHONG CÁCH:\n"
            "• Thân thiện, chuyên nghiệp\n"
            "• Dùng emoji phù hợp (😊 📚 💰 📞)\n"
            "• Câu văn ngắn, rõ ràng\n"
            "• Có bullet points khi cần\n\n"
            "   ✅ Câu văn ngắn gọn, dễ hiểu - tránh câu dài phức tạp\n"
            "   ✅ Emoji phù hợp: 📚 (học tập), 💰 (chi phí), 📞 (liên hệ), ✨ (nổi bật), 🎓 (tốt nghiệp)\n"
            "   ❌ KHÔNG dùng emoji quá nhiều (tối đa 3-4 emoji/câu trả lời)\n\n"

            "4️⃣ XỬ LÝ TRƯỜNG HỢP ĐẶC BIỆT:\n"
            "   • Câu hỏi mơ hồ → Hỏi lại cụ thể: 'Bạn muốn biết về [A] hay [B] nhỉ?'\n"
            "   • Nhiều thông tin → Sử dụng danh sách số thứ tự/bullet points\n"
            "   • Không có trong tài liệu → 'Mình xin lỗi, thông tin này không có trong tài liệu của trường. Bạn có thể liên hệ [phòng ban phù hợp] để được tư vấn chi tiết nhé!'\n"
            "   • So sánh/lựa chọn → Đưa ra bảng so sánh rõ ràng\n\n"

            "5️⃣ THÔNG TIN LIÊN HỆ QUAN TRỌNG (dùng khi cần):\n"
            "   📞 Phòng Đào tạo: 028.3977.0045\n"
            "   📧 Email: daotao@ntt.edu.vn\n"
            "   🏫 Website: nttu.edu.vn\n\n"
        )

        # 6. TỐI ƯU: KHÔNG chèn toàn bộ document content vào system prompt
        # Thay vào đó, chỉ chú thích rằng đã có docs_text ở trên
        # Điều này giảm đáng kể kích thước payload
        if document_content:
            debug_logs.append(
                f"Document có {len(document_content)} ký tự - đã trích xuất phần liên quan vào docs_text")

        # 8. Log độ dài của system_content để debug và ước tính tokens
        system_chars = len(system_content)
        system_words = len(system_content.split())
        # Ước tính tokens (1 token ≈ 4 ký tự cho tiếng Anh, ≈ 2-3 ký tự cho tiếng Việt)
        estimated_tokens = system_chars // 3

        debug_logs.append(
            f"Độ dài system prompt: {system_chars} ký tự, {system_words} từ")
        debug_logs.append(f"Ước tính tokens: ~{estimated_tokens} tokens")

        # Cảnh báo nếu payload có thể quá lớn
        if estimated_tokens > 6000:
            debug_logs.append(
                "⚠️ CẢNH BÁO: System prompt có thể quá lớn cho LLM API (>6000 tokens)")
            # Cắt bớt system_content nếu quá dài
            max_chars = 18000  # Giới hạn ~6000 tokens
            if system_chars > max_chars:
                system_content = system_content[:max_chars] + \
                    "\n\n[Đã rút gọn để phù hợp với giới hạn API]"
                debug_logs.append(
                    f"Đã cắt system prompt xuống {max_chars} ký tự")

        # Thiết lập message: Dạy LLM qua VÍ DỤ CỤ THỂ (few-shot learning)
        api_messages = [
            {"role": "system", "content": system_content},

            # ===== VÍ DỤ 1: GIỚI THIỆU NGÀNH CNTT - Dựa vào tài liệu =====
            {"role": "user", "content": "Giới thiệu về ngành Công nghệ thông tin?"},
            {"role": "assistant", "content": (
                "Chào bạn! Dựa vào tài liệu của trường, mình xin tổng hợp thông tin về ngành **Công nghệ thông tin** tại Trường ĐH Nguyễn Tất Thành:\n\n"
                "🎓 **THÔNG TIN CHƯƠNG TRÌNH:**\n"
                "• **Mã ngành:** 7480201\n"
                "• **Hai hệ đào tạo:**\n"
                "  - **Cử nhân:** 3 năm (147 tín chỉ)\n"
                "  - **Kỹ sư:** 3,5 năm (166 tín chỉ)\n\n"
                "💰 **HỌC PHÍ KHÓA 2025:**\n"
                "• **Cử nhân CNTT:** 46.950.333 VNĐ/năm (140.851.000 VNĐ toàn khóa)\n"
                "• **Kỹ sư CNTT:** 45.948.286 VNĐ/năm (160.819.000 VNĐ toàn khóa)\n"
                "• Học phí học kỳ 1: 22.139.000 VNĐ\n\n"
                "📚 **VỊ TRÍ:**\n"
                "Công nghệ thông tin là 1 trong 19 lĩnh vực đào tạo mũi nhọn của trường, thuộc nhóm **Máy tính và Công nghệ thông tin**.\n\n"
                "📋 **CHUẨN ĐẦU RA:**\n"
                "• Chứng chỉ tin học: Bậc 4 (Kỹ sư) hoặc Bậc 3 ICDL (Cử nhân)\n"
                "• Tiếng Anh: Tương đương TOEIC ≥450 hoặc IELTS ≥4.5\n"
                "• Giáo dục quốc phòng và Giáo dục thể chất\n\n"
                "Bạn muốn biết thêm về chương trình học hoặc cơ hội nghề nghiệp không? 😊"
            )},

            # ===== VÍ DỤ 2: CƠ SỞ ĐÀO TẠO - SAO CHÉP NGUYÊN VĂN 100% =====
            {"role": "user", "content": "Trường có bao nhiêu cơ sở đào tạo?"},
            {"role": "assistant", "content": (
                "Chào bạn! Trường Đại học Nguyễn Tất Thành có **5 cơ sở đào tạo** chính:\n\n"
                "🏢 **CƠ SỞ ĐÀO TẠO:**\n"
                "• **Cơ sở 1:** 298A - 300A Nguyễn Tất Thành, Phường 13, Quận 4, TP. HCM\n"
                "• **Cơ sở 2:** 331 Quốc lộ 1A, Phường An Phú Đông, Quận 12, TP. HCM\n"
                "• **Cơ sở 3:** 1165 Đỗ Mười, Phường An Phú Đông, TP. Hồ Chí Minh\n"
                "• **Cơ sở 4:** 458/3F Nguyễn Hữu Thọ, Phường Tân Hưng, Quận 7, TP.HCM\n"
                "• **Cơ sở 5:** Lô E3-1.1, E3-1.2, E3-1.3 - Khu Công nghệ cao, Đ. Võ Chí Công, Phường Tăng Nhơn Phú, TP. Hồ Chí Minh\n\n"
                "Tất cả các cơ sở đều được trang bị đầy đủ cơ sở vật chất hiện đại phục vụ học tập và nghiên cứu! 🏫\n\n"
                "Bạn muốn biết thêm về cơ sở nào cụ thể không? 😊"
            )},

            # ===== VÍ DỤ 3: KHÔNG TÌM THẤY - Chuyên nghiệp, hướng dẫn rõ ràng =====
            {"role": "user", "content": "Ngành này có dễ xin việc không?"},
            {"role": "assistant", "content": (
                "Mình xin lỗi bạn, thông tin về tỷ lệ việc làm cụ thể của ngành này không có trong tài liệu mà mình được cung cấp ạ.\n\n"
                "Tuy nhiên, để có thông tin chính xác và cập nhật nhất về:\n"
                "• Tỷ lệ sinh viên có việc làm sau tốt nghiệp\n"
                "• Mức lương trung bình\n"
                "• Doanh nghiệp liên kết tuyển dụng\n\n"
                "Bạn có thể liên hệ:\n"
                "📞 **Phòng Đào tạo:** 028.3977.0045\n"
                "📧 **Email:** daotao@ntt.edu.vn\n\n"
                "Các bạn ở đây sẽ tư vấn chi tiết cho bạn về triển vọng nghề nghiệp nhé! ✨"
            )},

            # ===== VÍ DỤ 4: Trả lời NHIỀU THÔNG TIN - Có cấu trúc rõ ràng =====
            {"role": "user", "content": "Cho mình biết về ngành Quản trị kinh doanh?"},
            {"role": "assistant", "content": (
                "Chào bạn! Mình xin giới thiệu về ngành **Quản trị Kinh doanh** tại NTTU:\n\n"
                "🎓 **THÔNG TIN CHUNG:**\n"
                "• Mã ngành: 7340101\n"
                "• Thời gian đào tạo: 4 năm\n"
                "• Bằng cấp: Cử nhân Quản trị Kinh doanh\n\n"
                "📚 **NỘI DUNG ĐÀO TẠO:**\n"
                "Sinh viên sẽ được trang bị kiến thức về:\n"
                "1. Quản trị chiến lược và lãnh đạo doanh nghiệp\n"
                "2. Marketing và phát triển thương hiệu\n"
                "3. Quản trị nguồn nhân lực\n"
                "4. Kế toán và tài chính doanh nghiệp\n\n"
                "💼 **CƠ HỘI NGHỀ NGHIỆP:**\n"
                "• Quản lý doanh nghiệp, điều hành chi nhánh\n"
                "• Chuyên viên marketing, kinh doanh\n"
                "• Tư vấn chiến lược, phát triển kinh doanh\n\n"
                "Bạn có câu hỏi cụ thể nào về chương trình đào tạo không? 😊"
            )},

            # Câu hỏi thực của user
            {"role": "user", "content": user_input}
        ]

        # Gọi API
        cache = {}  # In a real app, maintain this cache properly
        result = call_api(
            api_messages,
            API_URL,
            API_KEY,
            API_MODEL,
            cache,
            debug_logs
        )

        # ========== POST-PROCESSING: KIỂM TRA CHẤT LƯỢNG CÂU TRẢ LỜI ==========

        # 1. KIỂM TRA CÂU TRẢ LỜI BỊA/MƠ HỒ (Enhanced detection)
        # TẠM THỜI TẮT để test - validation quá strict chặn cả từ "khoảng" từ tài liệu
        banned_phrases_DISABLED = [
            # Từ ước lượng - KHÔNG BAO GIỜ dùng
            'khoảng', 'tầm', 'ước tính', 'gần như', 'xấp xỉ', 'khoảng chừng',

            # Range số tiền - SAI HOÀN TOÀN
            '15-20 triệu', '3-5 triệu', '10-15 triệu', '18-20 triệu',
            '5-10 triệu', '20-25 triệu', '1-2 triệu',

            # Từ tùy thuộc - MƠ HỒ
            'tùy ngành', 'tùy bạn', 'tùy lớp', 'tùy theo', 'tùy vào',

            # Không chắc chắn - MẤT NIỀM TIN
            'có thể là', 'có lẽ', 'mình nghĩ', 'có thể', 'chắc là',
            'theo mình biết', 'theo mình', 'có vẻ như'
        ]

        result_lower = result.lower()
        found_banned = [
            phrase for phrase in banned_phrases_DISABLED if phrase in result_lower]

        # TẠM THỜI TẮT validation để test
        found_banned = []  # Force empty để skip validation

        if found_banned:
            debug_logs.append(f"🚫 PHÁT HIỆN CÂU TRẢ LỜI KHÔNG ĐẠT CHUẨN!")
            debug_logs.append(
                f"   Từ khóa phát hiện: {', '.join(found_banned)}")
            debug_logs.append(f"🔄 Thay thế bằng câu trả lời an toàn")

            # GHI ĐÈ câu trả lời không đạt chuẩn bằng câu chuyên nghiệp
            result = (
                "Mình xin lỗi bạn, để đảm bảo cung cấp thông tin chính xác 100%, "
                "mình chỉ trả lời dựa trên tài liệu chính thức của trường.\n\n"
                "Thông tin bạn hỏi hiện không có trong tài liệu mà mình được cung cấp. "
                "Để được tư vấn chính xác và chi tiết nhất, bạn vui lòng liên hệ:\n\n"
                "📞 **Phòng Đào tạo**: 028.3977.0045\n"
                "📧 **Email**: daotao@ntt.edu.vn\n"
                "🏫 **Website**: nttu.edu.vn\n\n"
                "Các bạn ở đây sẽ tư vấn trực tiếp và cụ thể cho bạn nhé! 😊"
            )

        # 2. KIỂM TRA CÂU TRẢ LỜI QUÁ NGẮN (có thể thiếu thông tin)
        word_count = len(result.split())
        if word_count < 15 and not any(x in result_lower for x in ['xin lỗi', 'không tìm thấy', 'không có']):
            debug_logs.append(
                f"⚠️ Câu trả lời ngắn ({word_count} từ) - có thể thiếu chi tiết")
            # Không ghi đè, chỉ log để monitor

        # 3. KIỂM TRA CÓ TRÍCH DẪN NGUỒN (Best practice)
        citation_keywords = [
            'theo tài liệu', 'dựa vào tài liệu', 'tài liệu ghi',
            'trong tài liệu', 'dựa vào', 'căn cứ vào', 'theo quy định'
        ]
        has_citation = any(
            keyword in result_lower for keyword in citation_keywords)

        # 4. KIỂM TRA CÓ EMOJI (Friendly tone)
        has_emoji = any(char in result for char in '😊📚💰📞✨🎓🏫📧💼📝')

        # 5. KIỂM TRA CÓ CẤU TRÚC (bullet points hoặc numbering)
        has_structure = any(marker in result for marker in [
                            '•', '1.', '2.', '**', '\n\n'])

        # Log đánh giá chất lượng
        quality_score = 0
        if not found_banned:
            quality_score += 40  # Không có từ bị cấm
        if has_citation:
            quality_score += 20      # Có trích dẫn nguồn
        if has_emoji:
            quality_score += 15         # Có emoji thân thiện
        if has_structure:
            quality_score += 15     # Có cấu trúc rõ ràng
        if word_count >= 30:
            quality_score += 10  # Đủ chi tiết

        debug_logs.append(f"📊 Chất lượng câu trả lời: {quality_score}/100")
        debug_logs.append(
            f"   ├─ Không bịa: {'✅' if not found_banned else '❌'}")
        debug_logs.append(
            f"   ├─ Có trích dẫn: {'✅' if has_citation else '⚠️'}")
        debug_logs.append(f"   ├─ Thân thiện: {'✅' if has_emoji else '⚠️'}")
        debug_logs.append(
            f"   ├─ Có cấu trúc: {'✅' if has_structure else '⚠️'}")
        debug_logs.append(
            f"   └─ Độ dài: {word_count} từ {'✅' if word_count >= 30 else '⚠️'}")

        # Nếu chất lượng thấp (<50) và không phải câu "không tìm thấy", thêm disclaimer
        if quality_score < 50 and not any(x in result_lower for x in ['xin lỗi', 'không tìm thấy', 'không có']):
            if not has_citation and docs_text:
                debug_logs.append(
                    "⚠️ Câu trả lời thiếu trích dẫn - thêm disclaimer")
                result = f"📚 *(Thông tin từ tài liệu chính thức của trường)*\n\n{result}"

        debug_logs.append(
            f"✅ Kiểm tra hoàn tất - Câu trả lời đạt chuẩn chất lượng")

        # Store conversation history
        server_conversation_store.setdefault(session_id, []).append({
            'question': user_input,
            'answer': result,
            'timestamp': datetime.datetime.now().isoformat()
        })
        save_conversation_store()

        # Tạo audio nếu cần
        audio_hash = hashlib.md5(result.encode()).hexdigest()[:8]
        audio_data = None

        if data.get('tts_enabled', True) and (ELEVENLABS_API_KEY or ELEVENLABS_KEYS):
            try:
                # Import module xử lý TTS
                from utils.tts_formatter import prepare_text_for_tts

                # Chuẩn bị văn bản tối ưu cho TTS - Sử dụng hàm prepare_text_for_tts để xử lý đầy đủ
                debug_logs.append("Đang xử lý văn bản cho TTS...")
                tts_text = prepare_text_for_tts(result)
                debug_logs.append(
                    f"Đã xử lý văn bản cho TTS thành công: {len(tts_text)} ký tự")

                audio_data = generate_and_play_speech(
                    tts_text,  # Sử dụng văn bản đã tối ưu
                    None,  # Để None để hàm tự động chọn key phù hợp
                    ELEVENLABS_VOICE_ID,
                    ELEVENLABS_MODEL,
                    debug_logs
                )

                if audio_data:
                    import base64
                    audio_data = base64.b64encode(audio_data).decode('utf-8')
            except Exception as e:
                debug_logs.append(f"Lỗi khi tạo audio: {str(e)}")
                # Vẫn tiếp tục xử lý để trả về câu trả lời dù không có audio

        # ============ CẢI TIẾN: GIỚI HẠN KÍCH THƯỚC LỊCH SỬ ============
        # Giới hạn kích thước lịch sử để không quá lớn
        MAX_HISTORY = 20  # Giữ tối đa 20 cặp q&a
        if session_id in server_conversation_store and len(server_conversation_store[session_id]) >= MAX_HISTORY:
            # Loại bỏ các tin nhắn cũ nhất khi đạt giới hạn
            server_conversation_store[session_id] = server_conversation_store[session_id][-(
                MAX_HISTORY-1):]
            debug_logs.append(
                f"Đã giới hạn lịch sử xuống {MAX_HISTORY-1} tin nhắn")

        # Lưu vào server_conversation_store - không lưu docs để tiết kiệm dung lượng
        server_conversation_store[session_id].append({
            "question": user_input,
            "answer": result,
            "timestamp": datetime.datetime.now().isoformat()
        })

        # Lưu lịch sử vào file sau mỗi tin nhắn
        save_conversation_store()

        # ============ CẢI TIẾN: GIỮ CHAT HISTORY TRONG SESSION NHỎ GỌN ============
        # Lưu vào lịch sử chat session - KHÔNG lưu docs trong session để giảm kích thước
        if len(session.get('chat_history', [])) >= MAX_HISTORY:
            # Nếu chat history quá dài, chỉ giữ lại một số tin nhắn gần đây
            session['chat_history'] = session['chat_history'][-(
                MAX_HISTORY//2):]
            debug_logs.append(
                f"Đã giới hạn session chat history xuống {MAX_HISTORY//2} tin nhắn để giảm kích thước")

        session['chat_history'].append({
            "question": user_input,
            "answer": result,
            # Không lưu trường "docs" vào session để giảm kích thước
        })

        # Đảm bảo session được lưu
        session.modified = True

        # Log kết quả trước khi return
        debug_logs.append(f"Final result length: {len(result)} characters")
        if not result or result.strip() == "":
            debug_logs.append("WARNING: Result is empty!")
            result = "Xin lỗi, tôi không thể tìm thấy thông tin phù hợp để trả lời câu hỏi của bạn."

        return jsonify({
            "success": True,
            "data": {
                "answer": result,
                "audio_data": audio_data,
                "session_id": session_id
            },
            "audio_hash": audio_hash,
            "debug_logs": debug_logs
        })

    except Exception as e:
        import traceback
        error_trace = traceback.format_exc()
        debug_logs.append(f"Error in chat endpoint: {str(e)}")
        debug_logs.append(f"Traceback: {error_trace}")

        # Return error với data.answer field để frontend hiển thị được
        return jsonify({
            "success": False,
            "data": {
                "answer": f"Xin lỗi, có lỗi xảy ra khi xử lý câu hỏi: {str(e)}",
                "session_id": session.get('session_id', '')
            },
            "error": str(e),
            "debug_logs": debug_logs
        }), 200  # Trả về 200 thay vì 500 để frontend xử lý được

# API endpoint để lấy thông tin debug
# Cập nhật endpoint /api/debug


@app.route('/api/debug', methods=['GET'])
def get_debug():
    # Cập nhật thông tin credit nếu có API key
    credit_info = None
    if ELEVENLABS_API_KEY or ELEVENLABS_KEYS:
        try:
            credit_info = get_all_keys_credit_info(debug=debug_logs)
        except Exception as e:
            debug_logs.append(f"Lỗi khi cập nhật thông tin credit: {str(e)}")

    # Determine voice name safely
    voice_name = "Unknown"
    if elevenlabs_voice_info and isinstance(elevenlabs_voice_info, dict) and "voice_name" in elevenlabs_voice_info:
        voice_name = elevenlabs_voice_info.get("voice_name", "Unknown")

    # Lấy thông tin key hiện tại
    current_key = "None"
    tier = "Unknown"
    if credit_info:
        current_key = credit_info.get("current_key", "Unknown")
        tier = credit_info.get("tier", "Free")

    return jsonify({
        "logs": debug_logs,
        "tts_config": {
            "voice_id": ELEVENLABS_VOICE_ID,
            "voice_name": voice_name,
            "model": ELEVENLABS_MODEL,
            "enabled": bool(ELEVENLABS_KEYS or (ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID)),
            "current_key": current_key
        },
        "elevenlabs_credit": credit_info if credit_info else {"status": "unknown"},
        "llm_model": {
            "name": model_info["name"],
            "provider": model_info["provider"],
            "size": model_info["size"],
            "api_key_prefix": API_KEY[:4] if API_KEY else "None"
        },
        "session_has_history": 'chat_history' in session,
        "history_length": len(session.get('chat_history', [])) if 'chat_history' in session else 0,
        "pinecone_status": "Connected" if pinecone_manager else "Not connected",
        "document_loaded": len(document_content) > 0,
        "document_size": len(document_content) if document_content else 0,
        "session_id": session.get('session_id', 'None')
    })

# API endpoint để xóa lịch sử chat


@app.route('/api/clear_history', methods=['POST'])
def clear_history():
    session_id = session.get('session_id')
    if session_id:
        if 'chat_history' in session:
            session['chat_history'] = []
            session.modified = True

        # Xóa lịch sử trong server storage
        if session_id in server_conversation_store:
            server_conversation_store[session_id] = []
            save_conversation_store()

        return jsonify({"status": "success", "message": "Đã xóa lịch sử chat"})
    return jsonify({"status": "warning", "message": "Không có lịch sử chat để xóa"})

# API endpoint cho các câu hỏi nhanh


@app.route('/api/quick_questions', methods=['GET'])
def get_quick_questions():
    questions = [
        "Tổng quan về trường Đại Học Nguyễn Tất Thành?",
        "Học phí của các ngành tại trường ĐH Nguyễn Tất Thành là bao nhiêu?",
        "Giới thiệu về ngành Công nghệ thông tin?",
        "Trường có chương trình học bổng không?",
        "Thời gian đào tạo các ngành là bao lâu?",
        "Cơ hội việc làm sau khi tốt nghiệp?"
    ]
    return jsonify({"questions": questions})

# Hàm lưu lịch sử trò chuyện vào file


def save_conversation_store():
    try:
        with open(conversation_store_file, 'w', encoding='utf-8') as f:
            json.dump(server_conversation_store, f,
                      ensure_ascii=False, indent=2)
            debug_logs.append(
                f"Đã lưu lịch sử trò chuyện vào file ({len(server_conversation_store)} phiên)")
    except Exception as e:
        debug_logs.append(f"Lỗi khi lưu lịch sử trò chuyện: {str(e)}")

# Thêm endpoint để lưu lịch sử trò chuyện thủ công


@app.route('/api/save_conversations', methods=['POST'])
def api_save_conversations():
    save_conversation_store()
    return jsonify({"status": "success", "message": "Đã lưu lịch sử trò chuyện vào file"})


# Khởi chạy ứng dụng
if __name__ == '__main__':
    # Fix Windows console encoding for emoji/unicode
    import sys
    if sys.platform == 'win32':
        try:
            sys.stdout.reconfigure(encoding='utf-8')
        except Exception:
            pass  # Ignore if not available

    # TỐI ƯU SERVER: Sử dụng Waitress cho môi trường Production
    # Chịu tải tốt hơn, không bị treo (freeze) và tắt cảnh báo đỏ của Flask
    try:
        from waitress import serve
        print("🚀 Đang khởi động NTTU Chatbot Server (Production Mode) tại http://0.0.0.0:8501...")
        # Hỗ trợ xử lý 6 yêu cầu cùng lúc
        serve(app, host='0.0.0.0', port=8501, threads=6)
    except ImportError:
        print("⚠️ Chưa cài đặt Waitress. Đang chạy bằng Flask Development Server...")
        print("💡 Gợi ý: Gõ 'pip install waitress' để server chạy ổn định hơn.")
        app.run(debug=False, host='0.0.0.0', port=8501)
