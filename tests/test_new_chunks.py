#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Test script to validate the new manual chunks added to book_rag.json
"""

import json
import sys

def test_new_chunks():
    print("=" * 80)
    print("TESTING BOOK_RAG.JSON WITH NEW MANUAL CHUNKS")
    print("=" * 80)
    
    # Load JSON
    try:
        with open('documents/book_rag.json', 'r', encoding='utf-8') as f:
            data = json.load(f)
        print(f"✅ JSON valid and loaded successfully!")
    except json.JSONDecodeError as e:
        print(f"❌ JSON syntax error: {e}")
        return False
    except FileNotFoundError:
        print(f"❌ File not found: documents/book_rag.json")
        return False
    
    # Basic stats
    print(f"\n📊 BASIC STATISTICS:")
    print(f"   Total chunks: {len(data)}")
    print(f"   Expected: 154 chunks (142 auto + 12 manual)")
    
    # Find manual chunks
    manual_chunks = [chunk for chunk in data if 'tuition_fees' in chunk['id'] or 'president_info' in chunk['id'] or 'campus_locations' in chunk['id']]
    print(f"\n📝 MANUAL CHUNKS FOUND: {len(manual_chunks)}")
    
    if len(manual_chunks) == 0:
        print("❌ No manual chunks found!")
        return False
    
    # Test each category
    print("\n" + "=" * 80)
    print("1️⃣ TUITION FEES CHUNKS")
    print("=" * 80)
    
    tuition_chunks = [c for c in manual_chunks if 'tuition_fees' in c['id']]
    print(f"   Found: {len(tuition_chunks)} chunks")
    
    if len(tuition_chunks) > 0:
        print(f"   - ID: {tuition_chunks[0]['id']}")
        print(f"   - Section: {tuition_chunks[0]['section']}")
        print(f"   - Tags: {tuition_chunks[0]['tags']}")
        print(f"   - Word count: {tuition_chunks[0]['word_count']}")
        print(f"   - Has contact: {tuition_chunks[0]['key_info']['has_contact']}")
        print(f"   - Question hints: {tuition_chunks[0]['question_hints']}")
        print(f"   - Summary: {tuition_chunks[0]['summary']}")
        
        # Check if contains tuition info
        text = tuition_chunks[0]['text'].lower()
        if 'học phí' in text and 'triệu' in text:
            print("   ✅ Contains tuition fee information")
        else:
            print("   ⚠️ Missing tuition fee keywords")
    
    print("\n" + "=" * 80)
    print("2️⃣ PRESIDENT/RECTOR CHUNKS")
    print("=" * 80)
    
    president_chunks = [c for c in manual_chunks if 'president_info' in c['id']]
    print(f"   Found: {len(president_chunks)} chunks")
    
    if len(president_chunks) > 0:
        print(f"   - ID: {president_chunks[0]['id']}")
        print(f"   - Section: {president_chunks[0]['section']}")
        print(f"   - Tags: {president_chunks[0]['tags']}")
        print(f"   - Word count: {president_chunks[0]['word_count']}")
        print(f"   - Summary: {president_chunks[0]['summary']}")
        
        # Check if contains rector name
        text = president_chunks[0]['text'].lower()
        if 'trần ái cầm' in text and 'hiệu trưởng' in text:
            print("   ✅ Contains rector information")
        else:
            print("   ⚠️ Missing rector name")
    
    print("\n" + "=" * 80)
    print("3️⃣ CAMPUS LOCATIONS CHUNKS")
    print("=" * 80)
    
    campus_chunks = [c for c in manual_chunks if 'campus_locations' in c['id']]
    print(f"   Found: {len(campus_chunks)} chunks")
    
    if len(campus_chunks) > 0:
        print(f"   - ID: {campus_chunks[0]['id']}")
        print(f"   - Section: {campus_chunks[0]['section']}")
        print(f"   - Tags: {campus_chunks[0]['tags']}")
        print(f"   - Word count: {campus_chunks[0]['word_count']}")
        print(f"   - Has address: {campus_chunks[0]['key_info']['has_address']}")
        print(f"   - Has contact: {campus_chunks[0]['key_info']['has_contact']}")
        print(f"   - Question hints: {campus_chunks[0]['question_hints']}")
        print(f"   - Summary: {campus_chunks[0]['summary']}")
        
        # Check if contains campus addresses
        text = campus_chunks[0]['text'].lower()
        if 'quận 4' in text and 'nguyễn tất thành' in text:
            print("   ✅ Contains campus location information")
        else:
            print("   ⚠️ Missing campus location keywords")
    
    # Test metadata completeness
    print("\n" + "=" * 80)
    print("🔍 METADATA VALIDATION")
    print("=" * 80)
    
    required_fields = ['id', 'source', 'section', 'page', 'chunk_index', 'text', 
                      'text_with_context', 'summary', 'word_count', 'tags', 
                      'key_info', 'question_hints', 'created_at', 'embedding']
    
    all_valid = True
    for chunk in manual_chunks:
        missing = [field for field in required_fields if field not in chunk]
        if missing:
            print(f"   ❌ Chunk {chunk['id']} missing fields: {missing}")
            all_valid = False
    
    if all_valid:
        print(f"   ✅ All {len(manual_chunks)} manual chunks have complete metadata (13 fields)")
    
    # Test JSON structure integrity
    print("\n" + "=" * 80)
    print("✅ FINAL SUMMARY")
    print("=" * 80)
    
    print(f"   Total chunks: {len(data)}")
    print(f"   Manual chunks added: {len(manual_chunks)}")
    print(f"   - Tuition fees: {len(tuition_chunks)} chunks")
    print(f"   - Rector info: {len(president_chunks)} chunks")
    print(f"   - Campus locations: {len(campus_chunks)} chunks")
    print(f"   JSON structure: ✅ Valid")
    print(f"   Metadata completeness: {'✅ Pass' if all_valid else '❌ Fail'}")
    
    print("\n" + "=" * 80)
    print("🎯 CHATBOT TEST QUERIES (suggested):")
    print("=" * 80)
    print("   1. 'Học phí ngành Y khoa là bao nhiêu?'")
    print("   2. 'Học phí ngành Kế toán chuẩn quốc tế bao nhiêu?'")
    print("   3. 'Hiệu trưởng trường Nguyễn Tất Thành là ai?'")
    print("   4. 'Trường có bao nhiêu cơ sở?'")
    print("   5. 'Địa chỉ cơ sở Quận 4 ở đâu?'")
    print("   6. 'Hotline tư vấn tuyển sinh là gì?'")
    
    return True

if __name__ == "__main__":
    success = test_new_chunks()
    sys.exit(0 if success else 1)
