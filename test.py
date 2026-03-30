import requests
from concurrent.futures import ThreadPoolExecutor, as_completed

BASE_URL = "http://15.235.85.18:8003"

# Step 1: Create alias
alias_payload = {
    "requested_quota": 1000,
    "domains": ["example.com"],
    "purpose": "testing",
    "expected_concurrency": 1000,
    "api-key": "123"
}

res = requests.post(f"{BASE_URL}/alias/request", json=alias_payload)
print("Alias Response:", res.json())

alias_key = res.json()["alias_key"]

headers = {
    "alias-key": alias_key
}
TOTAL_REQUESTS = 1000
CONCURRENT_WORKERS = 1000


def hit_proxy(i):
    try:
        r = requests.post(f"{BASE_URL}/proxy", headers=headers, timeout=10)
        return f"Request {i}: {r.status_code} -> {r.text}"
    except Exception as e:
        return f"Request {i}: ERROR -> {str(e)}"


print("\n--- Multithreaded Proxy Calls ---\n")

with ThreadPoolExecutor(max_workers=CONCURRENT_WORKERS) as executor:
    futures = [executor.submit(hit_proxy, i) for i in range(TOTAL_REQUESTS)]

    for future in as_completed(futures):
        print(future.result())