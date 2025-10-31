"""
THÊM EMBEDDINGS cho nttu-knowledge-base-full.json
Sử dụng OpenAI text-embedding-3-small (1536 dimensions)
"""

import json
import os
import sys
from openai import OpenAI
from time import sleep
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Initialize OpenAI client
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

KNOWLEDGE_BASE_FILE = "documents/nttu-knowledge-base-full.json"
MODEL = "text-embedding-3-small"  # 1536 dimensions, $0.00002/1K tokens

def get_embedding(text, model=MODEL):
    """Lấy embedding từ OpenAI API"""
    try:
        # Giới hạn độ dài text (max 8191 tokens cho text-embedding-3-small)
        if len(text) > 30000:  # ~8000 tokens
            text = text[:30000]
        
        response = client.embeddings.create(
            input=text,
            model=model
        )
        return response.data[0].embedding
    except Exception as e:
        print(f"❌ Error getting embedding: {e}")
        return None

def add_embeddings():
    """Thêm embeddings vào knowledge base"""
    print("=" * 80)
    print("🚀 ADDING EMBEDDINGS TO KNOWLEDGE BASE")
    print("=" * 80)
    
    # Load knowledge base
    print(f"\n📂 Loading {KNOWLEDGE_BASE_FILE}...")
    with open(KNOWLEDGE_BASE_FILE, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    total_chunks = len(data)
    print(f"✅ Loaded {total_chunks} chunks\n")
    
    # Check existing embeddings
    existing_embeddings = sum(1 for chunk in data if chunk.get('embedding'))
    print(f"📊 Existing embeddings: {existing_embeddings}/{total_chunks}")
    
    if existing_embeddings == total_chunks:
        print("✅ All chunks already have embeddings!")
        return
    
    # Process each chunk
    print(f"\n🔄 Processing {total_chunks - existing_embeddings} chunks...\n")
    
    successful = 0
    failed = 0
    skipped = 0
    total_tokens = 0
    
    for i, chunk in enumerate(data, 1):
        chunk_id = chunk.get('id', f'chunk_{i}')
        
        # Skip if embedding exists
        if chunk.get('embedding'):
            skipped += 1
            continue
        
        # Get text for embedding (use text_with_context if available, else text)
        text = chunk.get('text_with_context') or chunk.get('text', '')
        
        if not text:
            print(f"⚠️  [{i}/{total_chunks}] {chunk_id}: No text found")
            failed += 1
            continue
        
        # Estimate tokens
        word_count = len(text.split())
        estimated_tokens = int(word_count * 1.3)
        total_tokens += estimated_tokens
        
        print(f"[{i}/{total_chunks}] Processing {chunk_id} ({word_count} words, ~{estimated_tokens} tokens)...", end=" ")
        
        # Get embedding
        embedding = get_embedding(text)
        
        if embedding:
            chunk['embedding'] = embedding
            successful += 1
            print(f"✅ (dim: {len(embedding)})")
        else:
            failed += 1
            print(f"❌ FAILED")
        
        # Rate limiting (60 requests/min for tier 1)
        if i % 50 == 0:
            print(f"\n⏸️  Pausing 1 second (processed {i} chunks)...\n")
            sleep(1)
    
    # Save updated knowledge base
    print(f"\n{'='*80}")
    print(f"📊 SUMMARY")
    print(f"{'='*80}")
    print(f"✅ Successful: {successful}")
    print(f"⏭️  Skipped (already had embeddings): {skipped}")
    print(f"❌ Failed: {failed}")
    print(f"📊 Total tokens processed: ~{total_tokens:,}")
    print(f"💰 Estimated cost: ${total_tokens * 0.00002 / 1000:.4f}")
    
    if successful > 0:
        print(f"\n💾 Saving to {KNOWLEDGE_BASE_FILE}...")
        with open(KNOWLEDGE_BASE_FILE, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        print(f"✅ Saved successfully!")
        
        # Verify
        print(f"\n🔍 Verifying...")
        with open(KNOWLEDGE_BASE_FILE, 'r', encoding='utf-8') as f:
            verified_data = json.load(f)
        
        embeddings_count = sum(1 for chunk in verified_data if chunk.get('embedding'))
        print(f"✅ Verification: {embeddings_count}/{len(verified_data)} chunks have embeddings")
        
        # Check embedding dimensions
        sample_chunk = next((c for c in verified_data if c.get('embedding')), None)
        if sample_chunk:
            dim = len(sample_chunk['embedding'])
            print(f"✅ Embedding dimensions: {dim} (expected: 1536)")
    
    print(f"\n{'='*80}")
    print(f"🎉 DONE!")
    print(f"{'='*80}\n")

if __name__ == "__main__":
    # Check API key
    if not os.getenv("OPENAI_API_KEY"):
        print("❌ ERROR: OPENAI_API_KEY not found in environment variables!")
        print("Please set it in .env file")
        sys.exit(1)
    
    add_embeddings()
