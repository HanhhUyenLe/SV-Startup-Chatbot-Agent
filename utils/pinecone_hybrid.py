"""
Pinecone Hybrid Search - Kết hợp Semantic + Keyword + Re-ranking
- Semantic search: Vector similarity (embedding)
- Keyword matching: BM25-like scoring trên metadata
- Re-ranking: Boost results có keyword match cao
- Query expansion: Tự động mở rộng câu hỏi ngắn
"""

import os
import sys
import re
from typing import List, Dict, Any, Optional
from pinecone import Pinecone
from dotenv import load_dotenv

# Fix Unicode encoding for Windows console
if sys.platform == 'win32':
    try:
        sys.stdout.reconfigure(encoding='utf-8')
        sys.stderr.reconfigure(encoding='utf-8')
    except:
        pass

load_dotenv()

PINECONE_API_KEY = os.getenv("PINECONE_API_KEY")
PINECONE_INDEX_NAME = os.getenv("PINECONE_INDEX_NAME", "nttu-e5")

# Global variables
_pc = None
_index = None
_model = None
_initialized = False

def initialize_pinecone_lazy():
    """Khởi tạo Pinecone (KHÔNG LOAD MODEL)"""
    global _pc, _index, _initialized
    
    if _initialized:
        return True
    
    try:
        print("🔌 Connecting to Pinecone (lazy mode)...")
        _pc = Pinecone(api_key=PINECONE_API_KEY)
        _index = _pc.Index(PINECONE_INDEX_NAME)
        
        stats = _index.describe_index_stats()
        total_vectors = stats.total_vector_count
        
        print(f"✅ Pinecone connected: {total_vectors} vectors (model not loaded yet)")
        _initialized = True
        return True
        
    except Exception as e:
        print(f"❌ Pinecone connection failed: {e}")
        _initialized = False
        return False

def preload_model():
    """Preload embedding model khi khởi động server"""
    global _model
    
    if _model is not None:
        print("✅ Model already loaded")
        return True
    
    try:
        print("🤖 Preloading embedding model (intfloat/multilingual-e5-large)...")
        print("   ⏳ This may take 15-30 seconds on first load...")
        
        from sentence_transformers import SentenceTransformer
        import warnings
        warnings.filterwarnings('ignore')
        
        # Load model với local_files_only=False để tự động download nếu cần
        _model = SentenceTransformer('intfloat/multilingual-e5-large', device='cpu')
        
        print("✅ Model preloaded successfully (1024 dimensions)")
        print("   Ready to serve requests!\n")
        return True
        
    except KeyboardInterrupt:
        print("\n⚠️ Model loading interrupted by user")
        return False
    except Exception as e:
        print(f"❌ Model preloading failed: {e}")
        print("   Server will attempt to load model on first request")
        return False

def _load_model_if_needed():
    """Load embedding model khi cần (fallback nếu chưa preload)"""
    global _model
    
    if _model is not None:
        return _model
    
    try:
        print("🤖 Loading embedding model (first search only)...")
        print("   Model: intfloat/multilingual-e5-large (1024 dim)")
        from sentence_transformers import SentenceTransformer
        
        _model = SentenceTransformer('intfloat/multilingual-e5-large')
        print("✅ Model loaded successfully (1024 dimensions)")
        return _model
        
    except Exception as e:
        print(f"❌ Model loading failed: {e}")
        return None

def expand_query(query: str) -> str:
    """
    Mở rộng câu hỏi ngắn thành câu hỏi đầy đủ context
    VD: "có bao nhiêu sinh viên?" → "Trường Đại học Nguyễn Tất Thành có bao nhiêu sinh viên?"
    """
    query_lower = query.lower()
    
    # Nếu đã có tên trường, không cần expand
    if 'nguyễn tất thành' in query_lower or 'nttu' in query_lower:
        # Nhưng nếu hỏi về CNTT/QTKD, thêm mã ngành
        if 'công nghệ thông tin' in query_lower or 'cntt' in query_lower or 'it' in query_lower.split():
            if 'mã ngành' not in query_lower and '7480201' not in query_lower:
                return query + " mã ngành 7480201 cử nhân kỹ sư"
        elif 'quản trị' in query_lower or 'qtkd' in query_lower or 'business' in query_lower:
            if 'mã ngành' not in query_lower and '7340101' not in query_lower:
                return query + " mã ngành 7340101"
        # Nếu hỏi về học phí, thêm từ khóa quan trọng
        elif 'học phí' in query_lower:
            if 'công nghệ thông tin' in query_lower or 'cntt' in query_lower:
                return query + " mã ngành 7480201 chi phí đào tạo"
            elif 'quản trị' in query_lower or 'qtkd' in query_lower:
                return query + " mã ngành 7340101 chi phí đào tạo"
            else:
                return query + " chi phí đào tạo bảng học phí"
        return query
    
    # Patterns cần expand
    school_related_keywords = [
        'trường', 'sinh viên', 'học viên', 'giảng viên', 'giáo viên',
        'học phí', 'tuyển sinh', 'đào tạo', 'chương trình', 'ngành',
        'địa chỉ', 'email', 'điện thoại', 'hotline', 'liên hệ',
        'cơ sở', 'campus', 'thư viện', 'ký túc xá', 'ktx'
    ]
    
    if any(keyword in query_lower for keyword in school_related_keywords):
        # Thêm tên trường vào đầu câu
        expanded = f"Trường Đại học Nguyễn Tất Thành {query}"
        
        # Thêm mã ngành nếu hỏi về CNTT/QTKD
        if 'công nghệ thông tin' in query_lower or 'cntt' in query_lower or ('it' in query_lower.split() and 'ngành' in query_lower):
            expanded += " mã ngành 7480201 cử nhân kỹ sư"
        elif 'quản trị' in query_lower or 'qtkd' in query_lower or 'business' in query_lower:
            expanded += " mã ngành 7340101"
        
        # Thêm từ khóa đặc biệt cho học phí
        if 'học phí' in query_lower:
            if 'công nghệ thông tin' in query_lower or 'cntt' in query_lower or 'it' in query_lower:
                expanded += " mã ngành 7480201"
            elif 'quản trị' in query_lower or 'qtkd' in query_lower:
                expanded += " mã ngành 7340101"
        
        return expanded
    
    return query

def extract_keywords(text: str) -> List[str]:
    """Trích xuất keywords từ query"""
    # Remove special chars, lowercase
    text = re.sub(r'[^\w\s]', ' ', text.lower())
    words = text.split()
    
    # Remove stopwords
    stopwords = {
        'và', 'của', 'là', 'có', 'các', 'được', 'trong', 'cho', 'với', 'về',
        'này', 'đó', 'để', 'một', 'từ', 'theo', 'như', 'hay', 'hoặc', 'khi',
        'đã', 'sẽ', 'bởi', 'vì', 'nếu', 'thì', 'nhưng', 'mà', 'nên', 'đến',
        'năm', 'ngày', 'tháng', 'giờ', 'phút'
    }
    
    keywords = [w for w in words if len(w) >= 3 and w not in stopwords and not w.isdigit()]
    return keywords

def keyword_match_score(query_keywords: List[str], result_metadata: Dict) -> float:
    """
    Tính điểm keyword matching với boost CỰC MẠNH cho học phí và penalty cho sustainability
    - Matching trong category: +1.5 (cho học phí), +0.5 (khác)
    - Matching trong title: +0.5
    - Matching trong keywords: +0.4
    - Matching trong questions: +0.2
    - Matching trong text_preview: +0.15
    - Bonus cho học phí: +2.5 (SUPER BOOST)
    - Bonus cho mã ngành: +1.5
    - PENALTY cho sustainability: -3.0
    """
    score = 0.0
    
    # Metadata fields to search
    title = result_metadata.get('title', '').lower()
    keywords_str = result_metadata.get('keywords', '').lower()
    questions = result_metadata.get('questions', '').lower()
    text_preview = result_metadata.get('text_preview', '').lower()
    category = result_metadata.get('category', '').lower()
    
    # Detect sustainability chunks
    sustainability_keywords = ['bền vững', 'sustainability', 'sustainable', 'môi trường', 'sdg']
    is_sustainability = any(kw in category or kw in title for kw in sustainability_keywords)
    query_about_sustainability = any(kw in ' '.join(query_keywords) for kw in sustainability_keywords)
    
    # Check if this is tuition-related chunk
    is_tuition = 'học phí' in category or 'học phí' in title or 'chi phí' in category
    has_program_code = any(code in text_preview for code in ['7480201', '7340101', '7480102', '7480103'])
    
    # CATEGORY MATCH - với boost CỰC MẠNH cho học phí
    category_bonus = 0.0
    if 'học phí' in category or 'chi phí' in category or 'tuition' in category:
        category_bonus = 1.5  # SUPER BOOST
    elif any(kw in category for kw in query_keywords):
        category_bonus = 0.5
    
    score += category_bonus
    
    # Other field matching
    for keyword in query_keywords:
        if keyword in title:
            score += 0.5  # Tăng từ 0.3 → 0.5
        if keyword in keywords_str:
            score += 0.4  # Tăng từ 0.25 → 0.4
        if keyword in questions:
            score += 0.2
        if keyword in text_preview:
            score += 0.15
    
    # SUPER BONUS cho học phí chunks
    if is_tuition and any(kw in query_keywords for kw in ['học', 'phí', 'chi', 'cost', 'tuition']):
        score += 2.5  # MASSIVE boost từ 1.0 → 2.5
    
    # BONUS cho mã ngành
    if has_program_code:
        for code in ['7480201', '7340101', '7480102', '7480103']:
            if code in text_preview and code in ' '.join(query_keywords):
                score += 1.5  # Tăng từ 0.8 → 1.5
                break
    
    # MASSIVE PENALTY cho sustainability khi KHÔNG hỏi về sustainability
    if is_sustainability and not query_about_sustainability:
        score -= 3.0
    
    return max(score, 0.0)  # Ensure non-negative

def rerank_results(query: str, results: List[Dict]) -> List[Dict]:
    """
    Re-rank kết quả dựa trên keyword matching
    - Semantic score (từ Pinecone): 0.0-1.0
    - Keyword score: 0.0-3.0+ (với bonus)
    - Final score: weighted combination (40% semantic + 60% keyword)
    """
    query_keywords = extract_keywords(query)
    query_lower = query.lower()
    
    # Check if this is a tuition query
    is_tuition_query = 'học phí' in query_lower or 'chi phí' in query_lower
    
    reranked = []
    for result in results:
        semantic_score = result.get('score', 0.0)
        keyword_score = keyword_match_score(query_keywords, result.get('metadata', {}))
        
        # Adjust weights based on query type
        if is_tuition_query:
            # For tuition queries: 30% semantic, 70% keyword (rely more on exact matches)
            final_score = (0.3 * semantic_score) + (0.7 * keyword_score)
        else:
            # For general queries: 40% semantic, 60% keyword
            final_score = (0.4 * semantic_score) + (0.6 * keyword_score)
        
        result['keyword_score'] = keyword_score
        result['final_score'] = final_score
        reranked.append(result)
    
    # Sort by final score
    reranked.sort(key=lambda x: x['final_score'], reverse=True)
    return reranked

def search_simple_pinecone_lazy(
    query: str,
    top_k: int = 3,
    metadata_filter: Optional[Dict] = None,
    use_query_expansion: bool = True,
    use_reranking: bool = True
) -> str:
    """
    Hybrid search với query expansion + re-ranking
    
    Args:
        query: Câu hỏi người dùng
        top_k: Số lượng kết quả trả về
        metadata_filter: Filter theo metadata (optional)
        use_query_expansion: Có mở rộng query không
        use_reranking: Có re-rank kết quả không
    
    Returns:
        Formatted string với top_k kết quả
    """
    if not _initialized:
        return "❌ Pinecone chưa được khởi tạo"
    
    try:
        # 1. Query expansion (nếu cần)
        expanded_query = expand_query(query) if use_query_expansion else query
        if expanded_query != query:
            print(f"🔍 Query expanded: '{query}' → '{expanded_query}'")
        
        # 2. Load model (lazy)
        model = _load_model_if_needed()
        if model is None:
            return "❌ Không thể load embedding model"
        
        # 3. Create embedding
        query_text = f"query: {expanded_query}"
        query_embedding = model.encode(query_text, normalize_embeddings=True).tolist()
        
        # 4. Semantic search từ Pinecone (lấy nhiều hơn top_k để re-rank)
        search_k = top_k * 3 if use_reranking else top_k
        
        search_args = {
            'vector': query_embedding,
            'top_k': search_k,
            'include_metadata': True
        }
        
        if metadata_filter:
            search_args['filter'] = metadata_filter
        
        results = _index.query(**search_args)
        
        if not results.matches:
            return "❌ Không tìm thấy kết quả nào"
        
        # 5. Convert results to dict format
        result_dicts = []
        for match in results.matches:
            result_dicts.append({
                'id': match.id,
                'score': match.score,
                'metadata': match.metadata
            })
        
        # 6. Re-ranking (nếu cần)
        if use_reranking:
            result_dicts = rerank_results(expanded_query, result_dicts)
            # Lấy top_k sau khi re-rank
            result_dicts = result_dicts[:top_k]
        
        # 7. Format output
        formatted_results = []
        for i, result in enumerate(result_dicts, 1):
            metadata = result['metadata']
            title = metadata.get('title', 'Unknown')
            text = metadata.get('text_preview', '')
            
            # Truncate text nếu quá dài (tăng lên 5000 để bao gồm thông tin 5 cơ sở)
            short_text = text[:5000].strip()
            if len(text) > 5000:
                short_text += "..."
            
            # Debug info (optional)
            debug_info = ""
            if use_reranking and 'final_score' in result:
                semantic = result.get('score', 0)
                keyword = result.get('keyword_score', 0)
                final = result.get('final_score', 0)
                debug_info = f" [S:{semantic:.3f} K:{keyword:.3f} F:{final:.3f}]"
            
            result_text = f"{i}. **{title}**{debug_info}: {short_text}"
            formatted_results.append(result_text)
        
        return "\n\n".join(formatted_results)
        
    except Exception as e:
        print(f"❌ Search error: {e}")
        import traceback
        traceback.print_exc()
        return f"❌ Lỗi tìm kiếm: {str(e)}"

# Backward compatibility - không có re-ranking
def search_simple_pinecone_lazy_v1(query: str, top_k: int = 3, metadata_filter: Optional[Dict] = None) -> str:
    """Version cũ không có hybrid search"""
    return search_simple_pinecone_lazy(
        query=query,
        top_k=top_k,
        metadata_filter=metadata_filter,
        use_query_expansion=False,
        use_reranking=False
    )
