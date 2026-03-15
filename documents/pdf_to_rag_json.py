import pdfplumber
import re
import json
from tqdm import tqdm
from datetime import datetime
from math import ceil
from pathlib import Path
from typing import List, Dict, Tuple, Optional

PDF_PATH = "book.pdf"
OUTPUT_JSON = "book_rag.json"

# Tối ưu: Chunk size linh hoạt hơn
MIN_CHUNK_WORDS = 150  # Tối thiểu để đảm bảo ngữ cảnh
MAX_CHUNK_WORDS = 500  # Tối đa để không quá dài
OVERLAP_WORDS = 50     # Overlap giữa các chunks để giữ context

REMOVE_HEADER_FOOTER_PATTERNS = [
    r"Sổ tay sinh viên.*Trang\s*\d+",
    r"Trang\s*\d+",
    r"^\s*\d+\s*$"  # Số trang riêng lẻ
]

# Pattern nhận diện heading (1.1, 2.3.4, etc.)
HEADING_PATTERN = re.compile(r"^(?P<num>(\d+(\.\d+)*))\s+(?P<title>.+)$", re.MULTILINE)

# Keywords cho từng chủ đề (dùng để tag tự động)
TOPIC_KEYWORDS = {
    "nhập học": ["nhập học", "tân sinh viên", "hồ sơ", "giấy tờ", "đăng ký", "xác nhận nhập học"],
    "học phí": ["học phí", "thu phí", "miễn giảm", "học bổng", "thanh toán", "ngân hàng", "chuyển khoản"],
    "đào tạo": ["đào tạo", "chương trình", "tín chỉ", "học phần", "giảng viên", "thời khóa biểu"],
    "tốt nghiệp": ["tốt nghiệp", "bằng cấp", "khóa luận", "đồ án", "bảo vệ", "xét tốt nghiệp"],
    "thực tập": ["thực tập", "doanh nghiệp", "thực hành", "thực địa"],
    "kỳ thi": ["thi", "kiểm tra", "đánh giá", "điểm số", "phúc khảo", "chuyển lịch thi"],
    "sinh viên": ["sinh viên", "MSSV", "thẻ sinh viên", "quyền lợi", "nghĩa vụ"],
    "cơ sở vật chất": ["thư viện", "phòng thí nghiệm", "ký túc xá", "ktx", "cơ sở", "địa chỉ"],
    "hệ thống": ["cổng thông tin", "portal", "đăng nhập", "mật khẩu", "email", "zoom", "online"],
    "hành chính": ["giấy xác nhận", "bảng điểm", "hồ sơ", "đơn từ", "thủ tục", "quy trình"],
    "đoàn thể": ["đoàn", "hội", "câu lạc bộ", "hoạt động ngoại khóa", "tình nguyện"],
}

# Questions hints - Gợi ý các câu hỏi mà chunk này có thể trả lời
def generate_question_hints(text: str, section: Optional[str]) -> List[str]:
    """Tạo gợi ý câu hỏi dựa trên nội dung"""
    hints = []
    text_lower = text.lower()
    
    # Nhận diện patterns thường gặp
    if "thời gian" in text_lower or "ngày" in text_lower or "giờ" in text_lower:
        hints.append("Thời gian nào?")
    if "địa chỉ" in text_lower or "phòng" in text_lower or "tòa" in text_lower:
        hints.append("Ở đâu?")
    if "cách" in text_lower or "hướng dẫn" in text_lower:
        hints.append("Làm thế nào?")
    if "số điện thoại" in text_lower or "hotline" in text_lower or "liên hệ" in text_lower:
        hints.append("Liên hệ ai?")
    if "học phí" in text_lower or "tiền" in text_lower or "đóng" in text_lower:
        hints.append("Bao nhiêu tiền?")
    if "yêu cầu" in text_lower or "điều kiện" in text_lower:
        hints.append("Điều kiện gì?")
    if "hồ sơ" in text_lower or "giấy tờ" in text_lower:
        hints.append("Cần giấy tờ gì?")
    
    return hints

def clean_text(raw: str) -> str:
    """Làm sạch text từ PDF"""
    if not raw:
        return ""
    s = raw
    for p in REMOVE_HEADER_FOOTER_PATTERNS:
        s = re.sub(p, " ", s, flags=re.IGNORECASE)
    
    # Loại bỏ ký tự đặc biệt không cần thiết
    s = re.sub(r"[•\uf0b7\uf0d8\uf0a7]", "-", s)  # Bullet points
    s = re.sub(r"\s+", " ", s)  # Multiple spaces
    s = re.sub(r"\n+", " ", s)  # Multiple newlines
    
    return s.strip()

def auto_tag_text(text: str, section: Optional[str]) -> List[str]:
    """Tự động gắn tags dựa trên nội dung"""
    tags = set()
    text_lower = text.lower()
    
    # Kiểm tra keywords cho mỗi topic
    for topic, keywords in TOPIC_KEYWORDS.items():
        if any(kw in text_lower for kw in keywords):
            tags.add(topic)
    
    # Thêm section làm tag nếu có
    if section:
        # Lấy từ khóa chính từ section title
        section_words = re.findall(r'\b\w{4,}\b', section.lower())
        tags.update(section_words[:3])  # Lấy tối đa 3 từ quan trọng
    
    return sorted(list(tags))

def extract_key_info(text: str) -> Dict[str, any]:
    """Trích xuất thông tin quan trọng từ text"""
    info = {
        "has_contact": False,
        "has_address": False,
        "has_time": False,
        "has_requirement": False,
        "has_procedure": False,
    }
    
    text_lower = text.lower()
    
    # Kiểm tra có thông tin liên hệ
    if re.search(r"(điện thoại|hotline|email|fax|zalo)", text_lower):
        info["has_contact"] = True
    
    # Kiểm tra có địa chỉ
    if re.search(r"(địa chỉ|phòng|tòa|số|đường|quận)", text_lower):
        info["has_address"] = True
    
    # Kiểm tra có thời gian
    if re.search(r"(giờ|ngày|tháng|thời gian|đến|từ|trong)", text_lower):
        info["has_time"] = True
    
    # Kiểm tra có yêu cầu/điều kiện
    if re.search(r"(yêu cầu|điều kiện|cần|phải|bắt buộc)", text_lower):
        info["has_requirement"] = True
    
    # Kiểm tra có quy trình/thủ tục
    if re.search(r"(bước|thứ|quy trình|thủ tục|hướng dẫn|cách)", text_lower):
        info["has_procedure"] = True
    
    return info

def split_into_sections(text: str) -> List[Tuple[Optional[str], str]]:
    """Chia text thành các sections theo heading"""
    sections = []
    matches = list(HEADING_PATTERN.finditer(text))
    
    if not matches:
        # Không có heading, trả về toàn bộ text
        return [(None, text)]
    
    # Xử lý text trước heading đầu tiên (nếu có)
    if matches[0].start() > 0:
        intro = text[:matches[0].start()].strip()
        if intro:
            sections.append((None, intro))
    
    # Xử lý từng section
    for i, m in enumerate(matches):
        start = m.end()
        end = matches[i + 1].start() if i + 1 < len(matches) else len(text)
        heading = f"{m.group('num')} {m.group('title').strip()}"
        body = text[start:end].strip()
        if body:
            sections.append((heading, body))
    
    return sections

def smart_chunk_text(text: str, section_title: Optional[str] = None, 
                     min_words=MIN_CHUNK_WORDS, max_words=MAX_CHUNK_WORDS, 
                     overlap=OVERLAP_WORDS) -> List[Dict[str, any]]:
    """
    Chia text thành chunks thông minh với overlap và context
    """
    words = text.split()
    if not words:
        return []
    
    chunks = []
    i = 0
    chunk_idx = 0
    
    while i < len(words):
        # Xác định kích thước chunk
        chunk_end = min(i + max_words, len(words))
        
        # Tìm điểm ngắt tự nhiên (câu kết thúc) gần max_words
        if chunk_end < len(words):
            # Tìm dấu chấm gần nhất trong 50 từ cuối
            search_start = max(i + min_words, chunk_end - 50)
            for j in range(chunk_end - 1, search_start, -1):
                if words[j].endswith(('.', '!', '?', ':', ';')):
                    chunk_end = j + 1
                    break
        
        # Tạo chunk text
        chunk_words = words[i:chunk_end]
        chunk_text = " ".join(chunk_words)
        
        # Thêm context từ section title
        if section_title:
            chunk_with_context = f"[{section_title}] {chunk_text}"
        else:
            chunk_with_context = chunk_text
        
        # Tạo chunk metadata
        chunk_data = {
            "text": chunk_text,
            "text_with_context": chunk_with_context,
            "word_count": len(chunk_words),
            "chunk_index": chunk_idx,
        }
        
        chunks.append(chunk_data)
        
        # Di chuyển pointer với overlap
        if chunk_end >= len(words):
            break
        i = chunk_end - overlap
        chunk_idx += 1
    
    return chunks

def make_id(source, section, page, chunk_idx):
    """Tạo unique ID cho chunk"""
    slug = re.sub(r"[^a-zA-Z0-9]+", "_", section or "intro")[:50]
    return f"{Path(source).stem}::{slug}::p{page}_chunk{chunk_idx:04d}"

def create_summary(text: str, max_length: int = 150) -> str:
    """Tạo summary ngắn gọn cho chunk"""
    # Lấy câu đầu tiên hoặc 150 ký tự đầu
    sentences = re.split(r'[.!?]+', text)
    if sentences and sentences[0]:
        summary = sentences[0].strip()
        if len(summary) > max_length:
            summary = summary[:max_length] + "..."
        return summary
    return text[:max_length] + "..." if len(text) > max_length else text

def main():
    """Main function - Process PDF và tạo JSON tối ưu cho RAG"""
    print("🚀 Bắt đầu xử lý PDF với tối ưu hóa cho chatbot RAG...")
    print(f"📁 File: {PDF_PATH}")
    print(f"📊 Cấu hình:")
    print(f"   - Chunk size: {MIN_CHUNK_WORDS}-{MAX_CHUNK_WORDS} words")
    print(f"   - Overlap: {OVERLAP_WORDS} words")
    print(f"   - Topics: {len(TOPIC_KEYWORDS)} categories\n")
    
    docs = []
    total_pages = 0
    total_words = 0
    
    with pdfplumber.open(PDF_PATH) as pdf:
        total_pages = len(pdf.pages)
        
        for page_idx, page in enumerate(tqdm(pdf.pages, desc="📄 Processing pages"), start=1):
            text = page.extract_text()
            cleaned = clean_text(text)
            
            if not cleaned or len(cleaned) < 50:  # Skip pages với quá ít nội dung
                continue
            
            # Chia thành sections
            sections = split_into_sections(cleaned)
            
            for section_title, body in sections:
                # Chia thành smart chunks
                chunks = smart_chunk_text(body, section_title)
                
                for chunk_data in chunks:
                    chunk_text = chunk_data["text"]
                    total_words += chunk_data["word_count"]
                    
                    # Auto-tagging
                    tags = auto_tag_text(chunk_text, section_title)
                    
                    # Extract key info
                    key_info = extract_key_info(chunk_text)
                    
                    # Generate question hints
                    questions = generate_question_hints(chunk_text, section_title)
                    
                    # Create summary
                    summary = create_summary(chunk_text)
                    
                    # Tạo document
                    doc = {
                        "id": make_id(PDF_PATH, section_title, page_idx, chunk_data["chunk_index"]),
                        "source": PDF_PATH,
                        "section": section_title,
                        "page": page_idx,
                        "chunk_index": chunk_data["chunk_index"],
                        "text": chunk_text,
                        "text_with_context": chunk_data["text_with_context"],  # Text có context
                        "summary": summary,
                        "word_count": chunk_data["word_count"],
                        "tags": tags,
                        "key_info": key_info,
                        "question_hints": questions,
                        "created_at": datetime.now().isoformat(),
                        "embedding": None
                    }
                    docs.append(doc)
    
    # Lưu vào file JSON
    with open(OUTPUT_JSON, "w", encoding="utf-8") as f:
        json.dump(docs, f, ensure_ascii=False, indent=2)
    
    # Thống kê
    print(f"\n✅ Hoàn thành!")
    print(f"📊 Thống kê:")
    print(f"   - Tổng số trang: {total_pages}")
    print(f"   - Tổng số chunks: {len(docs)}")
    print(f"   - Tổng số từ: {total_words:,}")
    print(f"   - Trung bình: {total_words // len(docs) if docs else 0} từ/chunk")
    print(f"   - Output: {OUTPUT_JSON}")
    
    # Phân tích tags
    all_tags = {}
    for doc in docs:
        for tag in doc["tags"]:
            all_tags[tag] = all_tags.get(tag, 0) + 1
    
    print(f"\n🏷️  Top 10 tags:")
    sorted_tags = sorted(all_tags.items(), key=lambda x: x[1], reverse=True)[:10]
    for tag, count in sorted_tags:
        print(f"   - {tag}: {count} chunks")
    
    # Phân tích key_info
    info_stats = {
        "has_contact": 0,
        "has_address": 0,
        "has_time": 0,
        "has_requirement": 0,
        "has_procedure": 0,
    }
    for doc in docs:
        for key in info_stats:
            if doc["key_info"].get(key):
                info_stats[key] += 1
    
    print(f"\n📋 Thông tin có trong chunks:")
    for key, count in info_stats.items():
        print(f"   - {key}: {count} chunks")
    
    print(f"\n💾 File đã được lưu: {OUTPUT_JSON}")
    print(f"🎯 Chatbot giờ có thể trả lời tốt hơn với:")
    print(f"   ✓ Context trong mỗi chunk")
    print(f"   ✓ Auto-tags để filter chính xác")
    print(f"   ✓ Question hints để matching tốt hơn")
    print(f"   ✓ Key info để ưu tiên chunks quan trọng")
    print(f"   ✓ Summary để preview nhanh")

if __name__ == "__main__":
    main()
