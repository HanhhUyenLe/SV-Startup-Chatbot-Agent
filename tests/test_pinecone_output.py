"""
Test xem Pinecone tra ve text gi
"""

import os
from dotenv import load_dotenv
from utils.pinecone import PineconeManager, search_pinecone

load_dotenv()

PINECONE_API_KEY = os.getenv("PINECONE_API_KEY")
INDEX_NAME = "test"

def main():
    print("TEST PINECONE SEARCH OUTPUT")
    print("=" * 80)
    print()
    
    # Initialize manager
    manager = PineconeManager(api_key=PINECONE_API_KEY, index_name=INDEX_NAME, debug_logs=[])
    
    # Test query
    query = "hoc phi cong nghe thong tin"
    print(f"Query: {query}")
    print("-" * 80)
    print()
    
    # Use the search_pinecone function that app.py uses
    results = search_pinecone(manager, query, top_k=3)
    
    # Save to file to avoid encoding issues
    with open("pinecone_output.txt", "w", encoding="utf-8") as f:
        f.write(f"Query: {query}\n")
        f.write("=" * 80 + "\n\n")
        f.write(results)
    
    print("Results saved to pinecone_output.txt")
    print(f"Result length: {len(results)} characters")
    
    # Check if results contain the NEW data (44M or 43M)
    if "44" in results or "43" in results:
        print("SUCCESS: Found NEW tuition data (44M or 43M)")
    elif "140" in results or "150" in results:
        print("FAIL: Found OLD tuition data (140M or 150M)")
    else:
        print("UNKNOWN: No specific tuition numbers found")

if __name__ == "__main__":
    main()
