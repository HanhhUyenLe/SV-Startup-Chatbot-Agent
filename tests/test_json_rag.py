"""
Test script để kiểm tra việc load và sử dụng book_rag.json
"""
import json
import sys
import os

# Thêm thư mục gốc vào Python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from utils.pinecone import PineconeManager

def test_load_json():
    """Test load file book_rag.json"""
    print("=" * 60)
    print("TEST 1: Load file book_rag.json")
    print("=" * 60)
    
    try:
        with open("documents/book_rag.json", 'r', encoding='utf-8') as file:
            data = json.load(file)
        
        print(f"✅ Đã load thành công {len(data)} chunks từ file JSON")
        print(f"\nThông tin chunk đầu tiên:")
        print(f"  - ID: {data[0].get('id')}")
        print(f"  - Source: {data[0].get('source')}")
        print(f"  - Page: {data[0].get('page')}")
        print(f"  - Chunk Index: {data[0].get('chunk_index')}")
        print(f"  - Text length: {len(data[0].get('text', ''))} ký tự")
        print(f"  - Text preview: {data[0].get('text', '')[:200]}...")
        
        return True
    except Exception as e:
        print(f"❌ Lỗi khi load file: {str(e)}")
        return False

def test_process_documents():
    """Test process documents từ JSON"""
    print("\n" + "=" * 60)
    print("TEST 2: Process documents từ JSON")
    print("=" * 60)
    
    try:
        debug_logs = []
        manager = PineconeManager(
            api_key="test-key",  # Fake key for testing
            index_name="test",
            debug_logs=debug_logs
        )
        
        # Test load document file
        print("\n📄 Test load_document_file()...")
        content = manager.load_document_file("documents/book_rag.json")
        
        if content:
            print(f"✅ Đã load content: {len(content)} ký tự")
            print(f"   Preview: {content[:200]}...")
        else:
            print("❌ Không load được content")
            return False
        
        # Test process documents
        print("\n📦 Test process_documents()...")
        documents = manager.process_documents()
        
        if documents:
            print(f"✅ Đã tạo {len(documents)} documents")
            print(f"\nDocument đầu tiên:")
            print(f"  - Content length: {len(documents[0].page_content)} ký tự")
            print(f"  - Metadata: {documents[0].metadata}")
            print(f"  - Preview: {documents[0].page_content[:150]}...")
        else:
            print("❌ Không tạo được documents")
            return False
        
        # In debug logs
        print("\n📋 Debug logs:")
        for log in debug_logs:
            print(f"  - {log}")
        
        return True
        
    except Exception as e:
        print(f"❌ Lỗi: {str(e)}")
        import traceback
        traceback.print_exc()
        return False

def test_full_document_content():
    """Test get full document content"""
    print("\n" + "=" * 60)
    print("TEST 3: Get full document content")
    print("=" * 60)
    
    try:
        from utils.pinecone import get_full_document_content
        
        debug_logs = []
        manager = PineconeManager(
            api_key="test-key",
            index_name="test",
            debug_logs=debug_logs
        )
        
        # Load document
        manager.load_document_file("documents/book_rag.json")
        
        # Get full content
        content = get_full_document_content(manager)
        
        if content and len(content) > 0:
            print(f"✅ Đã lấy full content: {len(content)} ký tự")
            print(f"   Preview: {content[:300]}...")
            
            # Đếm số lần xuất hiện một số từ khóa
            keywords = ['sinh viên', 'nhập học', 'đào tạo', 'học phần']
            print(f"\n🔍 Tần suất từ khóa:")
            for keyword in keywords:
                count = content.lower().count(keyword.lower())
                print(f"   - '{keyword}': {count} lần")
            
            return True
        else:
            print("❌ Không lấy được content")
            return False
            
    except Exception as e:
        print(f"❌ Lỗi: {str(e)}")
        import traceback
        traceback.print_exc()
        return False

def main():
    """Chạy tất cả các tests"""
    print("\n" + "🧪 " * 30)
    print("KIỂM TRA CHUYỂN ĐỔI TỪ TAILIEU.TXT SANG BOOK_RAG.JSON")
    print("🧪 " * 30 + "\n")
    
    results = []
    
    # Test 1: Load JSON
    results.append(("Load JSON file", test_load_json()))
    
    # Test 2: Process documents
    results.append(("Process documents", test_process_documents()))
    
    # Test 3: Full document content
    results.append(("Get full content", test_full_document_content()))
    
    # Tổng kết
    print("\n" + "=" * 60)
    print("TỔNG KẾT")
    print("=" * 60)
    
    for name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status}: {name}")
    
    total_pass = sum(1 for _, result in results if result)
    total_tests = len(results)
    
    print(f"\n📊 Kết quả: {total_pass}/{total_tests} tests passed")
    
    if total_pass == total_tests:
        print("\n🎉 Tất cả tests đều PASS! Hệ thống đã sẵn sàng sử dụng book_rag.json")
    else:
        print("\n⚠️  Có một số tests FAIL, cần kiểm tra lại")

if __name__ == "__main__":
    main()
