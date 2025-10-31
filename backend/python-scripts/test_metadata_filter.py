"""
Test metadata filtering cho học phí query
"""
import os
import sys
from pathlib import Path

root_dir = Path(__file__).parent.parent
sys.path.insert(0, str(root_dir))

from dotenv import load_dotenv
load_dotenv(root_dir / '.env')

from utils.pinecone import PineconeManager

def test_filter():
    """Test metadata filter"""
    
    manager = PineconeManager()
    
    query = "hoc phi cong nghe thong tin"
    
    print("=" * 80)
    print("TEST 1: WITHOUT FILTER (top_k=20)")
    print("=" * 80 + "\n")
    
    docs_no_filter = manager.similarity_search(query, top_k=20)
    
    print(f"Found {len(docs_no_filter)} docs\n")
    
    # Count by source
    sources = {}
    for doc in docs_no_filter:
        source = doc.metadata.get("source", "unknown")
        sources[source] = sources.get(source, 0) + 1
    
    print("Sources distribution:")
    for source, count in sources.items():
        print(f"  - {source}: {count} chunks")
    
    # Check if any tuition_2025.txt
    tuition_chunks = [d for d in docs_no_filter if d.metadata.get("source") == "tuition_2025.txt"]
    print(f"\nTuition chunks: {len(tuition_chunks)}")
    
    if tuition_chunks:
        print("\nTuition chunks found:")
        for chunk in tuition_chunks:
            score = chunk.metadata.get("score", 0)
            chunk_id = chunk.metadata.get("chunk_id", "")
            print(f"  - Score: {score:.4f}, ID: {chunk_id}")
    
    print("\n" + "=" * 80)
    print("TEST 2: WITH FILTER (học phí tag OR tuition_2025.txt source)")
    print("=" * 80 + "\n")
    
    metadata_filter = {
        "$or": [
            {"tags": {"$in": ["học phí"]}},
            {"source": {"$eq": "tuition_2025.txt"}}
        ]
    }
    
    docs_with_filter = manager.similarity_search(query, top_k=20, metadata_filter=metadata_filter)
    
    print(f"Found {len(docs_with_filter)} docs\n")
    
    if docs_with_filter:
        # Count by source
        sources = {}
        for doc in docs_with_filter:
            source = doc.metadata.get("source", "unknown")
            sources[source] = sources.get(source, 0) + 1
        
        print("Sources distribution:")
        for source, count in sources.items():
            print(f"  - {source}: {count} chunks")
        
        # Show top 5
        print("\nTop 5 results:")
        for i, doc in enumerate(docs_with_filter[:5], 1):
            score = doc.metadata.get("score", 0)
            source = doc.metadata.get("source", "unknown")
            chunk_id = doc.metadata.get("chunk_id", "unknown")
            tags = doc.metadata.get("tags", [])
            text_preview = doc.page_content[:150]
            
            print(f"\n  Chunk #{i}:")
            print(f"    Score: {score:.4f}")
            print(f"    Source: {source}")
            print(f"    ID: {chunk_id}")
            print(f"    Tags: {tags}")
            print(f"    Text: {text_preview}...")
    else:
        print("NO RESULTS with filter!")
    
    print("\n" + "=" * 80)
    print("SUMMARY")
    print("=" * 80 + "\n")
    
    print(f"Without filter: {len(docs_no_filter)} docs, tuition_2025.txt: {len([d for d in docs_no_filter if d.metadata.get('source') == 'tuition_2025.txt'])}")
    print(f"With filter: {len(docs_with_filter)} docs, tuition_2025.txt: {len([d for d in docs_with_filter if d.metadata.get('source') == 'tuition_2025.txt'])}")
    
    # Check if filter brings new chunks to top
    if docs_with_filter:
        best_score_no_filter = docs_no_filter[0].metadata.get("score", 0) if docs_no_filter else 0
        best_score_with_filter = docs_with_filter[0].metadata.get("score", 0)
        
        print(f"\nBest score without filter: {best_score_no_filter:.4f}")
        print(f"Best score with filter: {best_score_with_filter:.4f}")
        
        if best_score_with_filter < best_score_no_filter:
            print("\nFilter REDUCED best score BUT should surface more relevant chunks!")
        
        # Check for "44" or "43" in results
        chunks_with_44_43 = [d for d in docs_with_filter if "44" in d.page_content or "43" in d.page_content]
        print(f"\nChunks containing '44' or '43': {len(chunks_with_44_43)}/{len(docs_with_filter)}")

if __name__ == "__main__":
    test_filter()
