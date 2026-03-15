"""
Kiểm tra xem 5 chunks tuition_2025.txt có trong Pinecone không
"""
import os
import sys
from pathlib import Path

root_dir = Path(__file__).parent.parent
sys.path.insert(0, str(root_dir))

from dotenv import load_dotenv
load_dotenv(root_dir / '.env')

from utils.pinecone import PineconeManager

def check_new_chunks():
    """Tìm chunks từ tuition_2025.txt trong Pinecone"""
    
    manager = PineconeManager()
    
    # IDs của 5 chunks mới
    new_chunk_ids = [
        "book::tuition_fees::p999_chunk0000",
        "book::tuition_fees::p999_chunk0001",
        "book::tuition_fees::p999_chunk0002",
        "book::tuition_fees::p999_chunk0003",
        "book::tuition_fees::p999_chunk0004"
    ]
    
    print("Tim 5 chunks tu tuition_2025.txt trong Pinecone\n")
    
    # Query với từ khóa trong chunks mới
    queries = [
        "hoc phi cac nganh 2025",
        "cong nghe thong tin 44 trieu",
        "y duoc 183 trieu",
        "su pham 21 trieu",
        "44 trieu dong nam"
    ]
    
    for query in queries:
        print(f"\n{'='*80}")
        print(f"Query: '{query}'")
        print(f"{'='*80}\n")
        
        docs = manager.similarity_search(query, top_k=30)  # Lấy 30 để chắc chắn
        
        # Tìm chunks từ tuition_2025.txt
        new_chunks = [d for d in docs if d.metadata.get("source") == "tuition_2025.txt"]
        
        if new_chunks:
            print(f"FOUND {len(new_chunks)} chunks from tuition_2025.txt!\n")
            for i, chunk in enumerate(new_chunks, 1):
                score = chunk.metadata.get("score", 0)
                chunk_id = chunk.metadata.get("chunk_id", "unknown")
                text_preview = chunk.page_content[:200]
                
                print(f"   Chunk #{i}:")
                print(f"   - ID: {chunk_id}")
                print(f"   - Score: {score:.4f}")
                print(f"   - Text: {text_preview}...")
                print()
        else:
            print(f"NO chunks from tuition_2025.txt in top 30!")
            print(f"   Scores range: {docs[0].metadata.get('score', 0):.4f} to {docs[-1].metadata.get('score', 0):.4f}")
    
    # Kiểm tra trực tiếp trong index bằng fetch (nếu có)
    print(f"\n{'='*80}")
    print("Kiem tra truc tiep trong Pinecone index")
    print(f"{'='*80}\n")
    
    try:
        index = manager.index
        stats = index.describe_index_stats()
        print(f"Total vectors in index: {stats.get('total_vector_count', 0)}")
        
        # Try to fetch one of the new chunk IDs
        try:
            result = index.fetch(ids=[new_chunk_ids[1]])  # Try chunk 0001 (has CNTT 44M)
            if result and result.get('vectors'):
                print(f"\nChunk '{new_chunk_ids[1]}' EXISTS in Pinecone!")
                vector_data = result['vectors'][new_chunk_ids[1]]
                metadata = vector_data.get('metadata', {})
                print(f"   - Text preview: {metadata.get('text', 'N/A')[:200]}...")
            else:
                print(f"\nChunk '{new_chunk_ids[1]}' NOT FOUND in Pinecone!")
        except Exception as e:
            print(f"\nCannot fetch by ID: {e}")
            
    except Exception as e:
        print(f"Error checking index: {e}")

if __name__ == "__main__":
    check_new_chunks()
