"""
Script để xóa và tạo lại Pinecone index với cấu hình đúng cho multilingual-e5-large
"""

import os
from dotenv import load_dotenv
from pinecone import Pinecone, ServerlessSpec
import time

# Load environment variables
load_dotenv()

# Configuration
PINECONE_API_KEY = os.getenv("PINECONE_API_KEY")
INDEX_NAME = "test"
CLOUD = "aws"
REGION = "us-east-1"

# multilingual-e5-large has dimension 1024
DIMENSION = 1024

def main():
    print("=" * 80)
    print("🔄 RECREATE PINECONE INDEX WITH CORRECT DIMENSION")
    print("=" * 80)
    print()
    print(f"📌 Index name: {INDEX_NAME}")
    print(f"📌 Dimension: {DIMENSION} (multilingual-e5-large)")
    print(f"📌 Cloud: {CLOUD}")
    print(f"📌 Region: {REGION}")
    print()
    
    # Initialize Pinecone
    pc = Pinecone(api_key=PINECONE_API_KEY)
    
    # Check if index exists
    existing_indexes = pc.list_indexes().names()
    print(f"📋 Existing indexes: {existing_indexes}")
    print()
    
    if INDEX_NAME in existing_indexes:
        print(f"⚠️  Index '{INDEX_NAME}' already exists!")
        print(f"   Current dimension: 768 (llama-text-embed-v2)")
        print(f"   Target dimension: {DIMENSION} (multilingual-e5-large)")
        print()
        print("⚠️  CẢNH BÁO: Thao tác này sẽ XÓA index hiện tại và tạo index mới!")
        print("   Tất cả dữ liệu cũ sẽ bị mất.")
        print()
        
        confirm = input("Bạn có chắc muốn tiếp tục? (yes/no): ")
        if confirm.lower() != "yes":
            print("❌ Hủy bỏ recreate")
            return
        
        print(f"🗑️  Deleting index '{INDEX_NAME}'...")
        pc.delete_index(INDEX_NAME)
        
        # Wait for deletion to complete
        print("⏳ Waiting for deletion to complete...")
        time.sleep(5)
        
        while INDEX_NAME in pc.list_indexes().names():
            print("   Still deleting...")
            time.sleep(2)
        
        print("✅ Index deleted successfully")
        print()
    
    # Create new index
    print(f"🔨 Creating new index '{INDEX_NAME}'...")
    print(f"   Dimension: {DIMENSION}")
    print(f"   Metric: cosine")
    print(f"   Cloud: {CLOUD}/{REGION}")
    print()
    
    pc.create_index(
        name=INDEX_NAME,
        dimension=DIMENSION,
        metric="cosine",
        spec=ServerlessSpec(
            cloud=CLOUD,
            region=REGION
        )
    )
    
    # Wait for index to be ready
    print("⏳ Waiting for index to be ready...")
    while not pc.describe_index(INDEX_NAME).status['ready']:
        print("   Initializing...")
        time.sleep(2)
    
    print("✅ Index created successfully!")
    print()
    
    # Show index info
    index_info = pc.describe_index(INDEX_NAME)
    print("📊 Index Info:")
    print(f"   Name: {index_info.name}")
    print(f"   Dimension: {index_info.dimension}")
    print(f"   Metric: {index_info.metric}")
    print(f"   Status: {index_info.status}")
    print()
    
    print("=" * 80)
    print("✅ SUCCESS! Index ready for reindexing")
    print("=" * 80)
    print()
    print("🔜 Next steps:")
    print("   1. Run: python reindex_pinecone.py")
    print("   2. Restart Flask app: python app.py")
    print("   3. Test chatbot với câu hỏi về học phí")
    print()

if __name__ == "__main__":
    main()
