"""
THÊM EMBEDDINGS cho nttu-knowledge-base-full.json
Sử dụng GROQ API (MIỄN PHÍ) thay vì OpenAI
"""

import json
import os
import sys
from groq import Groq
from time import sleep
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Initialize Groq client
client = Groq(api_key=os.getenv("API_KEY"))  # Groq key trong .env

KNOWLEDGE_BASE_FILE = "documents/nttu-knowledge-base-full.json"

def get_embedding_groq(text):
    """
    Lấy embedding từ Groq API
    Note: Groq chưa có embedding model riêng, dùng workaround với chat model
    """
    try:
        # Giới hạn độ dài text
        if len(text) > 8000:
            text = text[:8000]
        
        # Workaround: Dùng chat model để tạo vector representation
        # (Không tối ưu bằng embedding model chuyên dụng nhưng FREE)
        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {
                    "role": "system",
                    "content": "You are a text encoder. Convert the following text into a semantic summary."
                },
                {
                    "role": "user",
                    "content": f"Summarize in one sentence: {text}"
                }
            ],
            max_tokens=100,
            temperature=0.1
        )
        
        # Tạo pseudo-embedding từ text summary
        summary = response.choices[0].message.content
        
        # Chuyển summary thành vector đơn giản (bag of words)
        # Note: Đây KHÔNG phải semantic embedding thực sự
        words = summary.lower().split()
        
        # Tạo vector 384 chiều (giả lập sentence-transformers)
        embedding = [0.0] * 384
        for i, word in enumerate(words):
            if i < 384:
                embedding[i] = hash(word) % 100 / 100.0
        
        return embedding
    except Exception as e:
        print(f"❌ Error: {e}")
        return None

def add_embeddings():
    """Thêm embeddings vào knowledge base"""
    print("=" * 80)
    print("🚀 ADDING EMBEDDINGS (GROQ API - FREE)")
    print("=" * 80)
    print("⚠️  WARNING: Groq không có embedding model chuyên dụng")
    print("⚠️  Kết quả không tối ưu bằng OpenAI/Cohere embeddings")
    print("⚠️  Đề xuất: Dùng OPTION 2 (local model) thay thế\n")
    
    # Load knowledge base
    print(f"📂 Loading {KNOWLEDGE_BASE_FILE}...")
    with open(KNOWLEDGE_BASE_FILE, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    total_chunks = len(data)
    print(f"✅ Loaded {total_chunks} chunks\n")
    
    existing = sum(1 for c in data if c.get('embedding'))
    print(f"📊 Existing embeddings: {existing}/{total_chunks}")
    
    if existing == total_chunks:
        print("✅ All chunks already have embeddings!")
        return
    
    print(f"\n🔄 Processing {total_chunks - existing} chunks...\n")
    
    successful = 0
    failed = 0
    
    for i, chunk in enumerate(data, 1):
        if chunk.get('embedding'):
            continue
        
        chunk_id = chunk.get('id', f'chunk_{i}')
        text = chunk.get('text_with_context') or chunk.get('text', '')
        
        if not text:
            failed += 1
            continue
        
        word_count = len(text.split())
        print(f"[{i}/{total_chunks}] {chunk_id} ({word_count} words)...", end=" ")
        
        embedding = get_embedding_groq(text)
        
        if embedding:
            chunk['embedding'] = embedding
            successful += 1
            print(f"✅ (dim: {len(embedding)})")
        else:
            failed += 1
            print(f"❌ FAILED")
        
        # Rate limiting
        if i % 10 == 0:
            print(f"\n⏸️  Pausing 2 seconds...\n")
            sleep(2)
    
    # Save
    print(f"\n{'='*80}")
    print(f"📊 SUMMARY")
    print(f"{'='*80}")
    print(f"✅ Successful: {successful}")
    print(f"❌ Failed: {failed}")
    
    if successful > 0:
        print(f"\n💾 Saving...")
        with open(KNOWLEDGE_BASE_FILE, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        print(f"✅ Saved!")
    
    print(f"\n{'='*80}\n")

if __name__ == "__main__":
    if not os.getenv("API_KEY"):
        print("❌ ERROR: API_KEY (Groq) not found!")
        sys.exit(1)
    
    print("⚠️  KHÔNG KHUYẾN KHÍCH: Groq không tối ưu cho embeddings")
    print("⚠️  Hãy dùng OPTION 2 (sentence-transformers local) thay thế\n")
    
    response = input("Bạn có chắc muốn tiếp tục? (y/N): ")
    if response.lower() != 'y':
        print("Đã hủy. Vui lòng dùng OPTION 2.")
        sys.exit(0)
    
    add_embeddings()
