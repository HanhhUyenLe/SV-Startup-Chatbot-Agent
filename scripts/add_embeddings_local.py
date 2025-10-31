"""
THÊM EMBEDDINGS cho nttu-knowledge-base-full.json
Sử dụng Sentence-Transformers LOCAL (100% MIỄN PHÍ)
Model: all-MiniLM-L6-v2 (384 dimensions, 80MB)
"""

import json
import os
import sys

# Install: pip install sentence-transformers
try:
    from sentence_transformers import SentenceTransformer
except ImportError:
    print("❌ ERROR: sentence-transformers not installed!")
    print("📦 Install: pip install sentence-transformers")
    sys.exit(1)

KNOWLEDGE_BASE_FILE = "documents/nttu-knowledge-base-full.json"
MODEL_NAME = "all-MiniLM-L6-v2"  # Fast, lightweight, multilingual

def add_embeddings():
    """Thêm embeddings vào knowledge base"""
    print("=" * 80)
    print("🚀 ADDING EMBEDDINGS - LOCAL MODEL (100% FREE)")
    print("=" * 80)
    print(f"📦 Model: {MODEL_NAME} (384 dimensions)")
    print(f"✅ Chạy local, không cần API key")
    print(f"✅ Hỗ trợ tiếng Việt\n")
    
    # Load model
    print(f"📥 Loading model {MODEL_NAME}...")
    print(f"   (Lần đầu sẽ download ~80MB, sau đó dùng cache)\n")
    
    try:
        model = SentenceTransformer(MODEL_NAME)
        print(f"✅ Model loaded!\n")
    except Exception as e:
        print(f"❌ Error loading model: {e}")
        sys.exit(1)
    
    # Load knowledge base
    print(f"📂 Loading {KNOWLEDGE_BASE_FILE}...")
    with open(KNOWLEDGE_BASE_FILE, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    total_chunks = len(data)
    print(f"✅ Loaded {total_chunks} chunks\n")
    
    # Check existing embeddings
    existing = sum(1 for c in data if c.get('embedding'))
    print(f"📊 Existing embeddings: {existing}/{total_chunks}")
    
    if existing == total_chunks:
        print("✅ All chunks already have embeddings!")
        return
    
    print(f"\n🔄 Processing {total_chunks - existing} chunks...\n")
    
    successful = 0
    failed = 0
    
    # Process chunks
    for i, chunk in enumerate(data, 1):
        # Skip if embedding exists
        if chunk.get('embedding'):
            continue
        
        chunk_id = chunk.get('id', f'chunk_{i}')
        
        # Get text (prefer text_with_context for better context)
        text = chunk.get('text_with_context') or chunk.get('text', '')
        
        if not text:
            print(f"⚠️  [{i}/{total_chunks}] {chunk_id}: No text")
            failed += 1
            continue
        
        word_count = len(text.split())
        print(f"[{i}/{total_chunks}] {chunk_id} ({word_count} words)...", end=" ")
        
        try:
            # Generate embedding
            embedding = model.encode(text, convert_to_numpy=True)
            
            # Convert to list for JSON serialization
            chunk['embedding'] = embedding.tolist()
            
            successful += 1
            print(f"✅ (dim: {len(embedding)})")
            
        except Exception as e:
            failed += 1
            print(f"❌ ERROR: {e}")
    
    # Summary
    print(f"\n{'='*80}")
    print(f"📊 SUMMARY")
    print(f"{'='*80}")
    print(f"✅ Successful: {successful}")
    print(f"❌ Failed: {failed}")
    
    # Save
    if successful > 0:
        print(f"\n💾 Saving to {KNOWLEDGE_BASE_FILE}...")
        
        with open(KNOWLEDGE_BASE_FILE, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        
        print(f"✅ Saved successfully!")
        
        # Verify
        print(f"\n🔍 Verifying...")
        with open(KNOWLEDGE_BASE_FILE, 'r', encoding='utf-8') as f:
            verified_data = json.load(f)
        
        embeddings_count = sum(1 for c in verified_data if c.get('embedding'))
        print(f"✅ Verification: {embeddings_count}/{len(verified_data)} chunks have embeddings")
        
        # Check dimensions
        sample = next((c for c in verified_data if c.get('embedding')), None)
        if sample:
            dim = len(sample['embedding'])
            print(f"✅ Embedding dimensions: {dim}")
    
    print(f"\n{'='*80}")
    print(f"🎉 DONE!")
    print(f"{'='*80}\n")
    
    if successful == total_chunks - existing:
        print("✅ Thành công! Bây giờ bạn có thể:")
        print("   1. Test lại chatbot: python scripts/test_chatbot_v2_json_chunks.py")
        print("   2. Dùng vector search với cosine similarity")
        print("   3. Kỳ vọng accuracy tăng lên 80-90%\n")

if __name__ == "__main__":
    add_embeddings()
