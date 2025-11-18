"""
Test login API directly
"""
import requests
import json

BASE_URL = "http://localhost:3000"

def test_login():
    """Test admin login"""
    print("=" * 60)
    print("TESTING ADMIN LOGIN API")
    print("=" * 60)
    
    # Test credentials
    credentials = [
        {"email": "admin@ntt.edu.vn", "password": "admin123"},
        {"email": "admin@ntt.edu.vn", "password": "Admin@123"},
        {"email": "admin1@ntt.edu.vn", "password": "admin123"},
    ]
    
    for cred in credentials:
        print(f"\n🔐 Testing: {cred['email']} / {cred['password']}")
        
        try:
            response = requests.post(
                f"{BASE_URL}/api/auth/login",  # Changed from /api/admin/auth/login
                json=cred,
                headers={"Content-Type": "application/json"}
            )
            
            print(f"   Status Code: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success'):
                    print(f"   ✅ SUCCESS!")
                    print(f"   Token: {data.get('data', {}).get('token', 'N/A')[:50]}...")
                    print(f"   User: {data.get('data', {}).get('user', {}).get('email')}")
                    print(f"   Role: {data.get('data', {}).get('user', {}).get('role')}")
                    return True
                else:
                    print(f"   ❌ FAILED: {data.get('message', 'Unknown error')}")
            else:
                print(f"   ❌ HTTP {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data.get('error', {}).get('message', 'Unknown')}")
                except:
                    print(f"   Response: {response.text[:200]}")
        
        except requests.exceptions.ConnectionError:
            print(f"   ❌ ERROR: Cannot connect to {BASE_URL}")
            print(f"   Make sure backend is running on port 3000")
            return False
        except Exception as e:
            print(f"   ❌ ERROR: {e}")
    
    return False

def test_get_students():
    """Test getting students list (requires auth)"""
    print("\n" + "=" * 60)
    print("TESTING GET STUDENTS API (with auth)")
    print("=" * 60)
    
    # First login to get token
    try:
        login_response = requests.post(
            f"{BASE_URL}/api/auth/login",  # Changed from /api/admin/auth/login
            json={"email": "admin@ntt.edu.vn", "password": "admin123"}
        )
        
        if login_response.status_code == 200:
            token = login_response.json().get('data', {}).get('token')
            
            # Try getting students
            print(f"\n📋 Fetching students with token...")
            students_response = requests.get(
                f"{BASE_URL}/api/admin/students?page=1&limit=5",
                headers={"Authorization": f"Bearer {token}"}
            )
            
            print(f"   Status Code: {students_response.status_code}")
            
            if students_response.status_code == 200:
                data = students_response.json()
                if data.get('success'):
                    students = data.get('data', [])
                    print(f"   ✅ SUCCESS! Got {len(students)} students")
                    print(f"   Pagination: {data.get('meta', {}).get('pagination')}")
                else:
                    print(f"   ❌ FAILED: {data.get('message')}")
            else:
                print(f"   ❌ HTTP {students_response.status_code}")
        
    except Exception as e:
        print(f"   ❌ ERROR: {e}")

if __name__ == "__main__":
    if test_login():
        test_get_students()
    
    print("\n" + "=" * 60)
    print("✅ API testing complete!")
    print("=" * 60)
    print("\n💡 If login successful, you can use these credentials:")
    print("   URL: http://localhost:4200/auth/login")
    print("   Email: admin@ntt.edu.vn")
    print("   Password: admin123")
    print("=" * 60)
