"""
Kiểm tra 20 chunks Pinecone trả về khi query học phí CNTT
"""
import os
import sys
from pathlib import Path

# Setup paths - go up to root then load
root_dir = Path(__file__).parent.parent
sys.path.insert(0, str(root_dir))

from dotenv import load_dotenv
load_dotenv(root_dir / '.env')

from utils.pinecone import PineconeManager

def test_chunks():
    """Test xem 20 chunks là gì"""
    
    pinecone_manager = PineconeManager()
    query = "hoc phi cong nghe thong tin"
    
    print(f"🔍 Testing query: '{query}'")
    print(f"📊 Retrieving top_k=20 chunks\n")
    
    # Get docs directly
    try:
        docs = pinecone_manager.similarity_search(query, top_k=20)
        
        print(f"✅ Found {len(docs)} documents\n")
        print("=" * 80)
        
        for i, doc in enumerate(docs, 1):
            score = doc.metadata.get("score", 0.0)
            source = doc.metadata.get("source", "unknown")
            chunk_id = doc.metadata.get("chunk_id", "unknown")
            text = doc.page_content[:150]  # First 150 chars
            
            # Check if contains tuition numbers
            has_44 = "44" in doc.page_content
            has_43 = "43" in doc.page_content
            has_tuition = "triệu đồng/năm" in doc.page_content or "triệu/năm" in doc.page_content
            
            print(f"\n📄 CHUNK #{i} (Score: {score:.4f})")
            print(f"   Source: {source}")
            print(f"   Chunk ID: {chunk_id}")
            print(f"   Has '44': {has_44}, Has '43': {has_43}, Has tuition: {has_tuition}")
            print(f"   Text preview: {text}...")
            
        # Summary
        print("\n" + "=" * 80)
        print("\n📊 SUMMARY:")
        chunks_with_44 = sum(1 for d in docs if "44" in d.page_content)
        chunks_with_43 = sum(1 for d in docs if "43" in d.page_content)
        chunks_with_tuition = sum(1 for d in docs if "triệu đồng/năm" in d.page_content or "triệu/năm" in d.page_content)
        chunks_from_new_source = sum(1 for d in docs if d.metadata.get("source") == "tuition_2025.txt")
        
        print(f"   - Chunks containing '44': {chunks_with_44}/{len(docs)}")
        print(f"   - Chunks containing '43': {chunks_with_43}/{len(docs)}")
        print(f"   - Chunks with tuition format: {chunks_with_tuition}/{len(docs)}")
        print(f"   - Chunks from tuition_2025.txt: {chunks_from_new_source}/{len(docs)}")
        
        # Check if any new tuition chunk exists
        new_chunks = [d for d in docs if d.metadata.get("source") == "tuition_2025.txt"]
        if new_chunks:
            print(f"\n✅ FOUND NEW TUITION CHUNKS!")
            for chunk in new_chunks:
                print(f"\n   Chunk ID: {chunk.metadata.get('chunk_id')}")
                print(f"   Score: {chunk.metadata.get('score', 0):.4f}")
                print(f"   Text: {chunk.page_content[:300]}...")
        else:
            print(f"\n❌ NO NEW TUITION CHUNKS IN TOP 20!")
            print(f"   This means scores of new chunks < {docs[-1].metadata.get('score', 0):.4f}")
            
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    test_chunks()
