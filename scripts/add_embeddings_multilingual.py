"""
THÊM EMBEDDINGS với MULTILINGUAL MODEL (TỐI ƯU CHO TIẾNG VIỆT)
Model: paraphrase-multilingual-MiniLM-L12-v2
- Hỗ trợ 50+ ngôn ngữ bao gồm tiếng Việt
- 384 dimensions (giống all-MiniLM-L6-v2)
- Trained on paraphrase data → Tốt cho semantic search
"""

import json
import os
import sys
from sentence_transformers import SentenceTransformer

KNOWLEDGE_BASE_FILE = "documents/nttu-knowledge-base-full.json"
MODEL_NAME = "paraphrase-multilingual-MiniLM-L12-v2"  # BEST for Vietnamese

def add_multilingual_embeddings():
    """Thêm embeddings với multilingual model"""
    print("=" * 80)
    print("🚀 ADDING MULTILINGUAL EMBEDDINGS (OPTIMIZED FOR VIETNAMESE)")
    print("=" * 80)
    print(f"📦 Model: {MODEL_NAME}")
    print(f"✅ Hỗ trợ 50+ ngôn ngữ (Arabic, Chinese, Dutch, English, French, German,")
    print(f"   Italian, Korean, Polish, Portuguese, Russian, Spanish, Turkish, VIETNAMESE)")
    print(f"✅ 384 dimensions (compatible với existing embeddings)")
    print(f"✅ Trained on paraphrase data → Tốt cho semantic similarity\n")
    
    # Load model
    print(f"📥 Loading model {MODEL_NAME}...")
    print(f"   (Lần đầu sẽ download ~120MB, sau đó dùng cache)\n")
    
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
    
    if existing > 0:
        print(f"⚠️  WARNING: File already has embeddings!")
        print(f"⚠️  These will be REPLACED with multilingual embeddings.")
        response = input("\nContinue? (y/N): ")
        if response.lower() != 'y':
            print("Cancelled.")
            return
        print()
    
    print(f"🔄 Processing {total_chunks} chunks (replacing all embeddings)...\n")
    
    successful = 0
    failed = 0
    
    # Process chunks
    for i, chunk in enumerate(data, 1):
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
    
    if successful == total_chunks:
        print("✅ Thành công! Multilingual embeddings đã được thêm vào!")
        print(f"\n📊 EXPECTED IMPROVEMENT:")
        print(f"   - Old model (all-MiniLM-L6-v2): 35% accuracy")
        print(f"   - New model (paraphrase-multilingual): 50-70% accuracy (kỳ vọng)")
        print(f"\n🧪 NEXT: Test lại với multilingual embeddings:")
        print(f"   python scripts/test_chatbot_v3_vector_search.py")
        print()

if __name__ == "__main__":
    add_multilingual_embeddings()
