"""
Pinecone Microservice - Chạy riêng để tránh torch import issue trong Flask chính
Port: 8502
Purpose: Vector search với Pinecone (100% accuracy)
"""

import os
import sys
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

# Set UTF-8 encoding for console output
if sys.platform == 'win32':
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')

# Load environment variables
load_dotenv()

print("="*60)
print("[PINECONE MICROSERVICE STARTING...]")
print("="*60)

# Import Pinecone (sẽ mất 20-30 giây do torch)
print("[*] Loading Pinecone dependencies (this may take 20-30 seconds)...")
try:
    from utils.pinecone_simple import initialize_simple_pinecone, search_simple_pinecone
    print("✅ Pinecone dependencies loaded successfully!")
except Exception as e:
    print(f"❌ Failed to load Pinecone dependencies: {str(e)}")
    sys.exit(1)

# Initialize Flask app
app = Flask(__name__)
CORS(app)  # Allow requests from main Flask app (port 8501)

# Get config from environment
PINECONE_API_KEY = os.getenv('PINECONE_API_KEY')
PINECONE_INDEX_NAME = os.getenv('PINECONE_INDEX_NAME', 'test')

if not PINECONE_API_KEY:
    print("❌ ERROR: PINECONE_API_KEY not found in environment!")
    sys.exit(1)

print(f"[KEY] API Key: {PINECONE_API_KEY[:20]}...")
print(f"[INDEX] Index Name: {PINECONE_INDEX_NAME}")

# Initialize Pinecone Manager (ONCE at startup)
print("\n[*] Initializing Pinecone Manager...")
debug_logs = []
pinecone_manager = None

try:
    pinecone_manager = initialize_simple_pinecone(
        api_key=PINECONE_API_KEY,
        index_name=PINECONE_INDEX_NAME,
        debug_logs=debug_logs
    )
    
    if pinecone_manager:
        stats = pinecone_manager.get_stats()
        total_vectors = stats.get('total_vector_count', 0)
        print(f"[OK] Pinecone Manager initialized successfully!")
        print(f"[STATS] Index stats: {total_vectors} vectors")
        print("\n" + "="*60)
        print("[OK] PINECONE SERVICE READY!")
        print("="*60)
    else:
        print("❌ Failed to initialize Pinecone Manager")
        print("Debug logs:")
        for log in debug_logs:
            print(f"  {log}")
        sys.exit(1)
        
except Exception as e:
    print(f"❌ Error initializing Pinecone: {str(e)}")
    print("Debug logs:")
    for log in debug_logs:
        print(f"  {log}")
    sys.exit(1)

# =============================================================================
# API ENDPOINTS
# =============================================================================

@app.route('/healthz', methods=['GET'])
def health_check():
    """Health check endpoint"""
    try:
        if pinecone_manager:
            stats = pinecone_manager.get_stats()
            # stats is IndexDescription object, use getattr()
            total_vectors = int(getattr(stats, 'total_vector_count', 0)) if stats else 0
        else:
            total_vectors = 0
        
        # Return minimal response with only serializable types
        response = {
            'status': 'healthy',
            'service': 'pinecone-microservice',
            'version': '1.0.0',
            'index_name': str(PINECONE_INDEX_NAME),
            'total_vectors': total_vectors
        }
        
        return jsonify(response), 200
    except Exception as e:
        import traceback
        return jsonify({
            'status': 'unhealthy',
            'error': str(e),
            'traceback': traceback.format_exc()
        }), 500


@app.route('/search', methods=['POST'])
def search():
    """
    Search endpoint
    
    Request JSON:
    {
        "query": "Trường có bao nhiêu khoa?",
        "top_k": 20,
        "metadata_filter": {
            "$or": [
                {"tags": {"$in": ["học phí"]}},
                {"source": {"$eq": "tuition_2025.txt"}}
            ]
        }
    }
    
    Response JSON:
    {
        "success": true,
        "results": "=== Kết quả 1 ===\n...",
        "num_results": 5,
        "debug_logs": [...],
        "query_time_ms": 234
    }
    """
    try:
        # Validate request
        if not request.json:
            return jsonify({
                'success': False,
                'error': 'Request body must be JSON'
            }), 400
        
        data = request.json
        query = data.get('query')
        
        if not query:
            return jsonify({
                'success': False,
                'error': 'Missing required field: query'
            }), 400
        
        # Get optional parameters
        top_k = data.get('top_k', 20)
        metadata_filter = data.get('metadata_filter', None)
        
        # Validate top_k
        if not isinstance(top_k, int) or top_k < 1 or top_k > 100:
            return jsonify({
                'success': False,
                'error': 'top_k must be an integer between 1 and 100'
            }), 400
        
        # Search with Pinecone
        import time
        start_time = time.time()
        
        debug_logs = []
        results = search_simple_pinecone(
            pinecone_manager,
            query,
            top_k=top_k,
            metadata_filter=metadata_filter,
            debug_logs=debug_logs
        )
        
        query_time_ms = int((time.time() - start_time) * 1000)
        
        # Count results
        num_results = len(results.split('=== Kết quả ')) - 1 if results else 0
        
        return jsonify({
            'success': True,
            'results': results,
            'num_results': num_results,
            'query_time_ms': query_time_ms,
            'debug_logs': debug_logs
        }), 200
        
    except Exception as e:
        import traceback
        return jsonify({
            'success': False,
            'error': str(e),
            'traceback': traceback.format_exc()
        }), 500


@app.route('/stats', methods=['GET'])
def stats():
    """Get index statistics"""
    try:
        stats_obj = pinecone_manager.get_stats()
        
        # Extract values safely
        total_vectors = int(getattr(stats_obj, 'total_vector_count', 0)) if stats_obj else 0
        dimension = int(getattr(stats_obj, 'dimension', 384)) if stats_obj else 384
        
        return jsonify({
            'success': True,
            'stats': {
                'total_vectors': total_vectors,
                'dimension': dimension,
                'index_name': str(PINECONE_INDEX_NAME)
            }
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/debug', methods=['GET'])
def debug():
    """Debug endpoint - show configuration"""
    return jsonify({
        'service': 'pinecone-microservice',
        'pinecone_api_key': PINECONE_API_KEY[:20] + '...' if PINECONE_API_KEY else 'None',
        'pinecone_index_name': PINECONE_INDEX_NAME,
        'pinecone_manager_status': 'Initialized' if pinecone_manager else 'None',
        'python_version': sys.version,
        'flask_debug': app.debug
    }), 200


# =============================================================================
# MAIN
# =============================================================================

if __name__ == '__main__':
    print("\n[SERVER] Starting Flask server on http://0.0.0.0:8502")
    print("[API] API Endpoints:")
    print("  GET  /healthz - Health check")
    print("  POST /search  - Vector search")
    print("  GET  /stats   - Index statistics")
    print("  GET  /debug   - Debug info")
    print("\n" + "="*60)
    
    # Run without debug mode to avoid torch reload issue
    app.run(
        debug=False,  # CRITICAL: Must be False to avoid torch import on reload
        host='0.0.0.0',
        port=8502,
        threaded=True
    )
