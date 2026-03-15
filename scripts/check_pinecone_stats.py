"""
Script kiểm tra stats của Pinecone index
"""

import os
from dotenv import load_dotenv
from pinecone import Pinecone

# Load environment variables
load_dotenv()

PINECONE_API_KEY = os.getenv("PINECONE_API_KEY")
INDEX_NAME = "test"

def main():
    print("=" * 60)
    print("📊 PINECONE INDEX STATS")
    print("=" * 60)
    print()
    
    # Initialize Pinecone
    pc = Pinecone(api_key=PINECONE_API_KEY)
    index = pc.Index(INDEX_NAME)
    
    # Get stats
    stats = index.describe_index_stats()
    
    print(f"📌 Index: {INDEX_NAME}")
    print(f"📊 Total vectors: {stats.get('total_vector_count', 0)}")
    print(f"📊 Dimension: {stats.get('dimension', 'N/A')}")
    print()
    
    if stats.get('namespaces'):
        print("📦 Namespaces:")
        for ns, ns_stats in stats['namespaces'].items():
            ns_name = ns if ns else "(default)"
            print(f"   {ns_name}: {ns_stats.get('vector_count', 0)} vectors")
    print()
    
    # Test query
    print("🔍 Testing search with 'học phí'...")
    try:
        results = index.query(
            text="học phí công nghệ thông tin",
            top_k=3,
            include_metadata=True,
            namespace=""
        )
        
        print(f"   Found {len(results.get('matches', []))} results")
        print()
        
        if results.get('matches'):
            print("   Top 3 results:")
            for i, match in enumerate(results['matches'][:3], 1):
                score = match.get('score', 0)
                metadata = match.get('metadata', {})
                text_preview = metadata.get('text_preview', 'N/A')[:100]
                
                print(f"   {i}. Score: {score:.4f}")
                print(f"      Preview: {text_preview}...")
                print()
        
    except Exception as e:
        print(f"   ❌ Search failed: {str(e)}")
    
    print("=" * 60)
    print("✅ Stats check complete!")
    print("=" * 60)

if __name__ == "__main__":
    main()
