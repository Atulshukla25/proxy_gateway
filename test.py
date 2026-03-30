import requests
from concurrent.futures import ThreadPoolExecutor, as_completed

session = requests.Session()
adapter = requests.adapters.HTTPAdapter(pool_connections=500, pool_maxsize=500)
session.mount('http://', adapter)
BASE_URL = "http://15.235.85.18:8003"

# Step 1: Create alias
alias_payload = {
    "requested_quota": 5000,
    "domains": ["example.com"],
    "purpose": "testing",
    "expected_concurrency": 5000,
    "api-key": "123"
}

res = session.post(f"{BASE_URL}/alias/request", json=alias_payload)
print("Alias Response:", res.json())

alias_key = res.json()["alias_key"]

headers = {
    "alias-key": alias_key
}
TOTAL_REQUESTS = 5000
CONCURRENT_WORKERS = 5000
count = 0
def hit_proxy(i):
    try:
        r = requests.post(f"{BASE_URL}/proxy", headers=headers, timeout=3000)
        return f"Request {i}: {r.status_code} -> {r.text}"
    except Exception as e:
        return f"Request {i}: ERROR -> {str(e)}"


print("\n--- Multithreaded Proxy Calls ---\n")

with ThreadPoolExecutor(max_workers=CONCURRENT_WORKERS) as executor:
    futures = [executor.submit(hit_proxy, i) for i in range(TOTAL_REQUESTS)]

    for future in as_completed(futures):
        print(future.result())