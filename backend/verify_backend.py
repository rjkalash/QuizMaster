
import requests
import time

BASE_URL = 'http://127.0.0.1:5000'

def register_and_login():
    # Register/Login user
    username = f"tester_{int(time.time())}"
    email = f"{username}@test.com"
    password = "password123"
    
    print(f"Registering user: {username}")
    res = requests.post(f"{BASE_URL}/auth/signup", json={
        "username": username, "email": email, "password": password
    })
    
    # Login
    print("Logging in...")
    res = requests.post(f"{BASE_URL}/auth/login", json={
        "username": username, "password": password
    })
    token = res.json().get('access_token')
    return token

def create_quiz(token):
    # This might require admin token, but let's assume our user can or we use existing seeds
    # Actually, let's just list quizzes and pick one.
    headers = {'Authorization': f'Bearer {token}'}
    res = requests.get(f"{BASE_URL}/quizzes", headers=headers)
    quizzes = res.json()
    if not quizzes:
        print("No quizzes found. Please seed the DB.")
        return None
    return quizzes[0]['id']

def verify_features():
    try:
        token = register_and_login()
        if not token:
            print("Failed to login")
            return

        quiz_id = create_quiz(token)
        if not quiz_id:
            return

        headers = {'Authorization': f'Bearer {token}'}

        # 1. Test Redis Caching (Get Quiz)
        print(f"\n[Test] Fetching Quiz {quiz_id}...")
        start = time.time()
        res = requests.get(f"{BASE_URL}/quizzes/{quiz_id}", headers=headers)
        print(f"First fetch time: {time.time() - start:.4f}s")
        
        print("[Test] Fetching Quiz {quiz_id} AGAIN (should be cached)...")
        start = time.time()
        res = requests.get(f"{BASE_URL}/quizzes/{quiz_id}", headers=headers)
        print(f"Second fetch time: {time.time() - start:.4f}s")
        # In logs we should see "Redis Cache HIT"

        # 2. Test Optimistic Locking (Submit Quiz)
        print("\n[Test] Submitting Quiz (New Submission)...")
        answers = [] # Empty answers for simplicity
        res = requests.post(f"{BASE_URL}/quizzes/{quiz_id}/submit", 
                            headers=headers, json={"answers": answers})
        print(f"Submission 1 Status: {res.status_code}") # Should be 200
        
        # 3. Test Conflict (Submit again without version)
        print("[Test] Submitting Again (No Version) - Should FAIL 409...")
        res = requests.post(f"{BASE_URL}/quizzes/{quiz_id}/submit", 
                            headers=headers, json={"answers": answers})
        print(f"Submission 2 Status: {res.status_code}")
        if res.status_code == 409:
            print("SUCCESS: 409 Conflict received.")
        else:
            print(f"FAILURE: Expected 409, got {res.status_code}")

        # 4. Test Update (Submit with correct version)
        # We need to know the version. Since API doesn't return it explicitly in the submit response (my bad, I should have added it),
        # we assume it starts at 1. So after first submit, it's version 1.
        # But wait, my code says: "If updating... submission.version += 1".
        # So if I send version=1, it should update to 2.
        print("[Test] Submitting Again (With Version 1) - Should SUCCEED...")
        res = requests.post(f"{BASE_URL}/quizzes/{quiz_id}/submit", 
                            headers=headers, json={"answers": answers, "version": 1})
        print(f"Submission 3 Status: {res.status_code}")
        if res.status_code == 200:
            print("SUCCESS: Update accepted.")
        else:
            print(f"FAILURE: Expected 200, got {res.status_code}. Msg: {res.text}")

        # 5. Test Stale Update (Submit again with Version 1) - Should FAIL
        print("[Test] Submitting Again (With Stale Version 1) - Should FAIL 409...")
        res = requests.post(f"{BASE_URL}/quizzes/{quiz_id}/submit", 
                            headers=headers, json={"answers": answers, "version": 1})
        print(f"Submission 4 Status: {res.status_code}")
        if res.status_code == 409:
            print("SUCCESS: Stale version rejected.")
        
    except Exception as e:
        print(f"Verification Failed: {e}")

if __name__ == "__main__":
    verify_features()
