"""
Test script đơn giản để kiểm tra load và process JSON mà không cần Pinecone API
"""
import json
import sys
import os

# Thêm thư mục gốc vào Python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

def test_json_structure():
    """Kiểm tra cấu trúc file book_rag.json"""
    print("=" * 70)
    print("KIỂM TRA CẤU TRÚC FILE book_rag.json")
    print("=" * 70)
    
    try:
        with open("documents/book_rag.json", 'r', encoding='utf-8') as file:
            data = json.load(file)
        
        print(f"\n✅ Đã load thành công file JSON")
        print(f"📊 Tổng số chunks: {len(data)}")
        
        # Thống kê
        total_chars = sum(len(item.get('text', '')) for item in data)
        pages = set(item.get('page', 0) for item in data)
        sources = set(item.get('source', '') for item in data)
        
        print(f"\n📈 Thống kê:")
        print(f"   - Tổng số ký tự: {total_chars:,}")
        print(f"   - Số trang: {len(pages)}")
        print(f"   - Nguồn: {', '.join(sources)}")
        print(f"   - Trung bình ký tự/chunk: {total_chars // len(data):,}")
        
        # Hiển thị mẫu chunks
        print(f"\n📝 Mẫu 3 chunks:")
        for i in range(min(3, len(data))):
            item = data[i]
            print(f"\n   [{i+1}] ID: {item.get('id', 'N/A')}")
            print(f"       Page: {item.get('page', 'N/A')}")
            print(f"       Length: {len(item.get('text', ''))} chars")
            print(f"       Preview: {item.get('text', '')[:120]}...")
        
        return True
        
    except Exception as e:
        print(f"❌ Lỗi: {str(e)}")
        import traceback
        traceback.print_exc()
        return False

def test_content_extraction():
    """Test việc gộp nội dung từ JSON"""
    print("\n" + "=" * 70)
    print("KIỂM TRA GỘP NỘI DUNG TỪ JSON")
    print("=" * 70)
    
    try:
        with open("documents/book_rag.json", 'r', encoding='utf-8') as file:
            data = json.load(file)
        
        # Gộp tất cả text
        content_parts = []
        for item in data:
            if 'text' in item and item['text'].strip():
                content_parts.append(item['text'])
        
        full_content = '\n\n'.join(content_parts)
        
        print(f"\n✅ Đã gộp nội dung thành công")
        print(f"📊 Thống kê:")
        print(f"   - Số chunks có text: {len(content_parts)}")
        print(f"   - Tổng độ dài: {len(full_content):,} ký tự")
        print(f"   - Preview: {full_content[:300]}...")
        
        # Tìm kiếm một số từ khóa quan trọng
        print(f"\n🔍 Tìm kiếm từ khóa:")
        keywords = [
            'sinh viên',
            'nhập học',
            'đào tạo',
            'học phần',
            'tốt nghiệp',
            'đại học',
            'Nguyễn Tất Thành'
        ]
        
        for keyword in keywords:
            count = full_content.lower().count(keyword.lower())
            print(f"   - '{keyword}': {count} lần")
        
        return True
        
    except Exception as e:
        print(f"❌ Lỗi: {str(e)}")
        import traceback
        traceback.print_exc()
        return False

def test_document_creation():
    """Test tạo Document objects từ JSON"""
    print("\n" + "=" * 70)
    print("KIỂM TRA TẠO DOCUMENT OBJECTS")
    print("=" * 70)
    
    try:
        from langchain.schema import Document
        
        with open("documents/book_rag.json", 'r', encoding='utf-8') as file:
            data = json.load(file)
        
        # Tạo Document objects
        documents = []
        for item in data:
            if 'text' in item and item['text'].strip():
                doc = Document(
                    page_content=item['text'],
                    metadata={
                        "source": item.get('source', 'book.pdf'),
                        "chunk_id": item.get('id', ''),
                        "page": item.get('page', 0),
                        "chunk_index": item.get('chunk_index', 0),
                        "text": item['text']
                    }
                )
                documents.append(doc)
        
        print(f"\n✅ Đã tạo {len(documents)} Document objects")
        
        # Hiển thị mẫu
        print(f"\n📝 Mẫu Document đầu tiên:")
        if documents:
            doc = documents[0]
            print(f"   - Content length: {len(doc.page_content)} chars")
            print(f"   - Metadata keys: {list(doc.metadata.keys())}")
            print(f"   - Source: {doc.metadata.get('source')}")
            print(f"   - Page: {doc.metadata.get('page')}")
            print(f"   - Chunk ID: {doc.metadata.get('chunk_id')}")
            print(f"   - Preview: {doc.page_content[:150]}...")
        
        return True
        
    except Exception as e:
        print(f"❌ Lỗi: {str(e)}")
        import traceback
        traceback.print_exc()
        return False

def compare_with_tailieu():
    """So sánh nội dung book_rag.json với tailieu.txt"""
    print("\n" + "=" * 70)
    print("SO SÁNH VỚI TAILIEU.TXT (nếu có)")
    print("=" * 70)
    
    try:
        # Load JSON content
        with open("documents/book_rag.json", 'r', encoding='utf-8') as file:
            data = json.load(file)
        
        json_content = '\n\n'.join(item['text'] for item in data if 'text' in item)
        
        # Thử load tailieu.txt nếu tồn tại
        try:
            with open("documents/tailieu.txt", 'r', encoding='utf-8') as file:
                txt_content = file.read()
            
            print(f"\n✅ Cả 2 files đều tồn tại")
            print(f"\n📊 So sánh:")
            print(f"   - tailieu.txt: {len(txt_content):,} ký tự")
            print(f"   - book_rag.json: {len(json_content):,} ký tự")
            print(f"   - Chênh lệch: {abs(len(txt_content) - len(json_content)):,} ký tự")
            
            # So sánh một vài từ khóa
            keywords = ['sinh viên', 'nhập học', 'đào tạo']
            print(f"\n🔍 So sánh từ khóa:")
            for keyword in keywords:
                txt_count = txt_content.lower().count(keyword.lower())
                json_count = json_content.lower().count(keyword.lower())
                print(f"   - '{keyword}':")
                print(f"     + tailieu.txt: {txt_count} lần")
                print(f"     + book_rag.json: {json_count} lần")
            
        except FileNotFoundError:
            print(f"\n📝 File tailieu.txt không tồn tại (không sao)")
            print(f"   Chỉ sử dụng book_rag.json với {len(json_content):,} ký tự")
        
        return True
        
    except Exception as e:
        print(f"❌ Lỗi: {str(e)}")
        import traceback
        traceback.print_exc()
        return False

def main():
    """Chạy tất cả tests"""
    print("\n" + "🔬 " * 35)
    print("KIỂM TRA BOOK_RAG.JSON")
    print("🔬 " * 35 + "\n")
    
    results = []
    
    # Test 1: Cấu trúc JSON
    results.append(("Cấu trúc JSON", test_json_structure()))
    
    # Test 2: Gộp nội dung
    results.append(("Gộp nội dung", test_content_extraction()))
    
    # Test 3: Tạo Documents
    results.append(("Tạo Documents", test_document_creation()))
    
    # Test 4: So sánh với tailieu.txt
    results.append(("So sánh files", compare_with_tailieu()))
    
    # Tổng kết
    print("\n" + "=" * 70)
    print("📊 TỔNG KẾT")
    print("=" * 70)
    
    for name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status}: {name}")
    
    total_pass = sum(1 for _, result in results if result)
    total_tests = len(results)
    
    print(f"\n📈 Kết quả: {total_pass}/{total_tests} tests passed")
    
    if total_pass == total_tests:
        print("\n🎉 SUCCESS! File book_rag.json hoạt động tốt!")
        print("✅ Hệ thống đã sẵn sàng sử dụng book_rag.json thay cho tailieu.txt")
    else:
        print(f"\n⚠️  {total_tests - total_pass} test(s) FAIL")

if __name__ == "__main__":
    main()
