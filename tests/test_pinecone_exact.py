"""
Test Pinecone với query exact match từ chunk mới
"""

import os
from dotenv import load_dotenv
from utils.pinecone import PineconeManager, search_pinecone

load_dotenv()

PINECONE_API_KEY = os.getenv("PINECONE_API_KEY")
INDEX_NAME = "test"

def main():
    manager = PineconeManager(api_key=PINECONE_API_KEY, index_name=INDEX_NAME, debug_logs=[])
    
    # Query chính xác từ chunk mới
    queries = [
        "Cong nghe thong tin cu nhan 44 trieu dong",
        "Ky thuat phan mem cu nhan 44 trieu",
        "KHOI NGANH CONG NGHE THONG TIN VA CONG NGHE",
        "hoc phi cac nganh 2025"
    ]
    
    output = []
    
    for query in queries:
        output.append(f"\n{'='*80}")
        output.append(f"Query: {query}")
        output.append('='*80)
        
        results = search_pinecone(manager, query, top_k=3)
        
        if "44" in results or "43" in results:
            output.append("SUCCESS: Found 44M or 43M in results!")
        else:
            output.append("FAIL: No 44M/43M")
        
        output.append(f"\nResults preview ({len(results)} chars):")
        output.append(results[:500] if len(results) > 500 else results)
    
    # Save
    with open('pinecone_test_exact.txt', 'w', encoding='utf-8') as f:
        f.write('\n'.join(output))
    
    print("Saved to pinecone_test_exact.txt")

if __name__ == "__main__":
    main()
