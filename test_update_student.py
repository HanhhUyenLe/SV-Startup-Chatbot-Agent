"""
Test update student API directly to debug validation error
"""
import requests
import json

BASE_URL = "http://localhost:3000"

def test_update_student():
    print("=" * 60)
    print("TESTING UPDATE STUDENT API")
    print("=" * 60)
    
    # First login to get token
    print("\n1. Logging in...")
    login_response = requests.post(
        f"{BASE_URL}/api/auth/login",
        json={"email": "admin1@ntt.edu.vn", "password": "admin123"}
    )
    
    if login_response.status_code != 200:
        print(f"❌ Login failed: {login_response.status_code}")
        return
    
    token = login_response.json().get('data', {}).get('token')
    print(f"✅ Login successful, got token")
    
    # Get student list to find an ID
    print("\n2. Getting student list...")
    students_response = requests.get(
        f"{BASE_URL}/api/admin/students?page=1&limit=5",
        headers={"Authorization": f"Bearer {token}"}
    )
    
    if students_response.status_code != 200:
        print(f"❌ Failed to get students: {students_response.status_code}")
        return
    
    students_data = students_response.json()
    if not students_data.get('success'):
        print(f"❌ API returned error")
        print(f"   Response: {json.dumps(students_data, indent=2)}")
        return
    
    # Check if data is array or object with students property
    data = students_data.get('data', {})
    if isinstance(data, list):
        students = data
    elif isinstance(data, dict) and 'students' in data:
        students = data['students']
    else:
        print(f"❌ Unexpected data format: {type(data)}")
        print(f"   Data: {json.dumps(data, indent=2)[:500]}")
        return
    
    if not students or len(students) == 0:
        print(f"❌ No students in response")
        return
    
    student = students[0]
    student_id = student['id']
    print(f"✅ Found student ID: {student_id}")
    print(f"   Student data keys: {list(student.keys())}")
    
    # Get user info if nested
    user_info = student.get('User') or student.get('user') or student
    full_name = user_info.get('full_name', 'N/A')
    email = user_info.get('email', 'N/A')
    print(f"   Current data: {full_name} ({email})")
    
    # Test different update scenarios
    test_cases = [
        {
            "name": "Update with all fields",
            "data": {
                "full_name": "Updated Name",
                "email": email if email != 'N/A' else "test@ntt.edu.vn",
                "major_id": student.get('major_id'),
                "phone": "0123456789",
                "address": "123 Test St",
                "gender": "male",
                "status": "active",
                "enrollment_year": 2024
            }
        },
        {
            "name": "Update with only full_name",
            "data": {
                "full_name": "Test Name Only"
            }
        },
        {
            "name": "Update with empty phone (should fail)",
            "data": {
                "phone": ""
            }
        },
        {
            "name": "Update with invalid phone format",
            "data": {
                "phone": "abc"
            }
        }
    ]
    
    for i, test_case in enumerate(test_cases, 1):
        print(f"\n{i + 2}. Test: {test_case['name']}")
        print(f"   Data: {json.dumps(test_case['data'], indent=2)}")
        
        response = requests.put(
            f"{BASE_URL}/api/admin/students/{student_id}",
            json=test_case['data'],
            headers={
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json"
            }
        )
        
        print(f"   Status: {response.status_code}")
        
        try:
            response_data = response.json()
            if response.status_code == 200:
                print(f"   ✅ SUCCESS")
                print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
            else:
                print(f"   ❌ FAILED")
                print(f"   Error: {json.dumps(response_data, indent=2)}")
        except:
            print(f"   Response text: {response.text[:500]}")
    
    print("\n" + "=" * 60)
    print("✅ Testing complete!")
    print("=" * 60)

if __name__ == "__main__":
    test_update_student()
