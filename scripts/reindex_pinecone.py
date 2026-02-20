"""
Script force reindex Pinecone với dữ liệu mới từ book_rag.json
"""
import os
import sys
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Import Pinecone manager
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from utils.pinecone import PineconeManager

def main():
    print("="*70)
    print("🔄 FORCE REINDEX PINECONE VỚI DỮ LIỆU MỚI")
    print("="*70)
    
    # Get credentials
    api_key = os.environ.get("PINECONE_API_KEY")
    index_name = os.environ.get("PINECONE_INDEX_NAME", "test")
    
    if not api_key:
        print("❌ Không tìm thấy PINECONE_API_KEY trong .env")
        return
    
    print(f"\n📌 Index name: {index_name}")
    print(f"📌 API key: {api_key[:10]}...")
    
    # Initialize manager
    debug_logs = []
    manager = PineconeManager(
        api_key=api_key,
        index_name=index_name,
        debug_logs=debug_logs
    )
    
    print(f"\n✅ Khởi tạo Pinecone Manager thành công")
    
    # Process documents from JSON
    print(f"\n📦 Đang load và process documents từ book_rag.json...")
    documents = manager.process_documents()
    
    print(f"✅ Đã tạo {len(documents)} documents")
    
    # Kiểm tra xem có chunks về học phí không
    tuition_docs = [doc for doc in documents if "học phí" in doc.page_content.lower()]
    print(f"   → {len(tuition_docs)} documents có từ 'học phí'")
    
    tuition_cntt_docs = [doc for doc in documents if "công nghệ thông tin" in doc.page_content.lower() and ("44" in doc.page_content or "43" in doc.page_content or "53" in doc.page_content)]
    print(f"   → {len(tuition_cntt_docs)} documents có học phí CNTT cụ thể")
    
    if tuition_cntt_docs:
        print(f"\n📄 Sample chunk học phí CNTT:")
        print(f"   ID: {tuition_cntt_docs[0].metadata.get('chunk_id', 'N/A')}")
        print(f"   Preview: {tuition_cntt_docs[0].page_content[:200]}...")
    
    # Ask user confirmation
    print(f"\n⚠️  CẢNH BÁO: Thao tác này sẽ XÓA tất cả vectors cũ trong index!")
    confirm = input("Bạn có chắc muốn tiếp tục? (yes/no): ")
    
    if confirm.lower() != "yes":
        print("❌ Hủy bỏ reindex")
        return
    
    # Force reindex
    print(f"\n🔄 Bắt đầu reindex với force_reindex=True...")
    success = manager.add_documents_to_index(documents, force_reindex=True)
    
    if success:
        print(f"\n✅ REINDEX THÀNH CÔNG!")
        print(f"📊 Đã index {len(documents)} documents vào Pinecone")
        print(f"🎯 Chatbot giờ có thể trả lời:")
        print(f"   - Học phí các ngành (77 ngành)")
        print(f"   - Giới thiệu Hiệu trưởng TS. Trần Ái Cầm")
        print(f"   - 4 cơ sở đào tạo của trường")
    else:
        print(f"\n❌ REINDEX THẤT BẠI!")
        print(f"Kiểm tra debug logs:")
        for log in debug_logs:
            print(f"   - {log}")
    
    # Print debug logs
    if debug_logs:
        print(f"\n📋 Debug logs:")
        for log in debug_logs[-10:]:  # Last 10 logs
            print(f"   - {log}")

if __name__ == "__main__":
    main()
