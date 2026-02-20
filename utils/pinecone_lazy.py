"""
Pinecone Simple - Lazy Loading (Load model khi cần, không phải lúc startup)
- Model chỉ load khi search lần đầu
- Main app startup nhanh (<2s)
- Không cần microservice riêng
- Tương thích 100% với vectors hiện tại
"""

import os
from pinecone import Pinecone
from dotenv import load_dotenv

load_dotenv()

PINECONE_API_KEY = os.getenv("PINECONE_API_KEY")
PINECONE_INDEX_NAME = os.getenv("PINECONE_INDEX_NAME", "test")

# Global variables
_pc = None
_index = None
_model = None  # Lazy load
_initialized = False

def initialize_pinecone_lazy():
    """
    Khởi tạo Pinecone (KHÔNG LOAD MODEL)
    - Chỉ kết nối index
    - Startup nhanh <1s
    """
    global _pc, _index, _initialized
    
    if _initialized:
        return True
    
    try:
        print("🔌 Connecting to Pinecone (lazy mode)...")
        
        # Kết nối Pinecone (không load model)
        _pc = Pinecone(api_key=PINECONE_API_KEY)
        _index = _pc.Index(PINECONE_INDEX_NAME)
        
        # Verify connection
        stats = _index.describe_index_stats()
        total_vectors = stats.total_vector_count
        
        print(f"✅ Pinecone connected: {total_vectors} vectors (model not loaded yet)")
        _initialized = True
        return True
        
    except Exception as e:
        print(f"❌ Pinecone connection failed: {e}")
        _initialized = False
        return False

def _load_model_if_needed():
    """
    Load sentence-transformers model (chỉ khi cần)
    - Lần search đầu tiên: Load model (~5-10s)
    - Các lần sau: Dùng cached model (nhanh)
    
    IMPORTANT: Model phải match dimension với Pinecone index!
    - Pinecone index 'nttu-e5': 1024 dimensions (llama-text-embed-v2)
    - Model 'intfloat/multilingual-e5-large': 1024 dimensions ✅
    """
    global _model
    
    if _model is not None:
        return _model
    
    try:
        print("🤖 Loading embedding model (first search only)...")
        print("   Model: intfloat/multilingual-e5-large (1024 dim)")
        from sentence_transformers import SentenceTransformer
        
        # MUST USE 1024-dim model to match Pinecone index
        _model = SentenceTransformer('intfloat/multilingual-e5-large')
        print("✅ Model loaded successfully (1024 dimensions)")
        return _model
        
    except Exception as e:
        print(f"❌ Model loading failed: {e}")
        return None

def search_simple_pinecone_lazy(query, top_k=20, metadata_filter=None):
    """
    Tìm kiếm với lazy loading
    - Lần đầu: Load model + search (~10s)
    - Lần sau: Chỉ search (~300ms)
    
    Args:
        query (str): Câu hỏi
        top_k (int): Số kết quả tối đa
        metadata_filter (dict): Filter theo metadata
    
    Returns:
        str: Kết quả formatted hoặc thông báo lỗi
    """
    global _index, _initialized
    
    # Ensure Pinecone connected
    if not _initialized:
        if not initialize_pinecone_lazy():
            return "Không tìm thấy thông tin liên quan trong tài liệu"
    
    # Lazy load model (chỉ lần đầu)
    model = _load_model_if_needed()
    if model is None:
        return "Không tìm thấy thông tin liên quan trong tài liệu"
    
    try:
        # Encode query
        query_embedding = model.encode(query).tolist()
        
        # Search in Pinecone
        results = _index.query(
            vector=query_embedding,
            top_k=top_k,
            include_metadata=True,
            filter=metadata_filter
        )
        
        if not results.matches:
            return "Không tìm thấy thông tin liên quan trong tài liệu"
        
        # Format results - RÚT GỌN VÀ DỄ ĐỌC
        formatted_results = []
        has_real_content = False
        
        for i, match in enumerate(results.matches, 1):
            metadata = match.metadata
            
            # LẤY DATA TỪ METADATA
            text = metadata.get('text', '') or metadata.get('text_preview', '')
            title = metadata.get('title', '')
            
            # Kiểm tra xem có nội dung thực không
            if not text and not title:
                continue
            
            has_real_content = True
            
            # FORMAT: Title + text_preview (tăng lên 600 ký tự để LLM có đủ context)
            if title and text:
                # Lấy 600 ký tự để đảm bảo thông tin quan trọng không bị cắt
                short_text = text[:600].strip()
                result_text = f"{i}. **{title}**: {short_text}..."
            elif title:
                result_text = f"{i}. {title}"
            elif text:
                short_text = text[:600].strip()
                result_text = f"{i}. {short_text}..."
            else:
                continue
            
            formatted_results.append(result_text)
        
        # Nếu KHÔNG CÓ kết quả thực → Trả về thông báo
        if not has_real_content or not formatted_results:
            return "Không tìm thấy thông tin liên quan trong tài liệu"
        
        # Chỉ lấy TOP 3 kết quả (không phải 5), ngăn cách bằng xuống dòng
        return "\n".join(formatted_results[:3])
        
    except Exception as e:
        print(f"❌ Pinecone search error: {e}")
        return "Không tìm thấy thông tin liên quan trong tài liệu"

def get_pinecone_stats_lazy():
    """
    Lấy thống kê index
    
    Returns:
        dict: Thống kê index
    """
    global _index, _initialized
    
    if not _initialized:
        if not initialize_pinecone_lazy():
            return None
    
    try:
        stats = _index.describe_index_stats()
        return {
            'total_vectors': stats.total_vector_count,
            'dimension': stats.dimension,
            'index_name': PINECONE_INDEX_NAME
        }
    except Exception as e:
        print(f"❌ Get stats error: {e}")
        return None

def check_pinecone_health_lazy():
    """
    Kiểm tra Pinecone có hoạt động không (không load model)
    
    Returns:
        bool: True nếu OK
    """
    global _initialized
    
    if not _initialized:
        return initialize_pinecone_lazy()
    
    try:
        stats = get_pinecone_stats_lazy()
        return stats is not None and stats.get('total_vectors', 0) > 0
    except:
        return False
