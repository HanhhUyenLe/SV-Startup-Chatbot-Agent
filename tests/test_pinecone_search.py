"""
Test Pinecone search trực tiếp
"""

import os
from dotenv import load_dotenv
from utils.pinecone import PineconeManager

load_dotenv()

PINECONE_API_KEY = os.getenv("PINECONE_API_KEY")
INDEX_NAME = "test"

def main():
    print("=" * 80)
    print("TEST PINECONE SEARCH")
    print("=" * 80)
    print()
    
    # Initialize manager
    manager = PineconeManager(api_key=PINECONE_API_KEY, index_name=INDEX_NAME, debug_logs=[])
    
    # Test queries
    queries = [
        "hoc phi cong nghe thong tin",
        "hoc phi CNTT",
        "Cong nghe thong tin cu nhan hoc phi",
        "nganh cong nghe thong tin 44 trieu"
    ]
    
    for query in queries:
        print(f"Query: {query}")
        print("-" * 80)
        
        try:
            results = manager.similarity_search(query, top_k=3)
            
            if results:
                print(f"   Found {len(results)} results:")
                for i, doc in enumerate(results, 1):
                    score = getattr(doc, "relevance_score", 0)
                    text = doc.page_content[:200] if doc.page_content else "NO TEXT"
                    print(f"   #{i} - Score: {score:.4f}")
                    print(f"       Text: {text}...")
                    print()
            else:
                print("   NO RESULTS FOUND")
                print()
        except Exception as e:
            print(f"   ERROR: {str(e)}")
            import traceback
            traceback.print_exc()
            print()
        
        # Print debug logs
        if manager.debug_logs:
            print("   Debug logs:")
            for log in manager.debug_logs[-5:]:  # Last 5 logs
                print(f"      - {log}")
            print()
        
        print("=" * 80)
        print()

if __name__ == "__main__":
    main()
