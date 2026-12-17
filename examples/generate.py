import os
import requests

API_BASE = "https://vidlab.ai/v1"
API_KEY = os.environ["VIDLAB_API_KEY"]
HEADERS = {"Authorization": f"Bearer {API_KEY}", "Content-Type": "application/json"}

payload = {
    "model": os.environ.get("MUSE_MODEL", "meta/muse-video-2"),
    "prompt": "Slow dolly shot through a sunlit workshop as a watchmaker sets a brass gear in place. Sound: crisp ticking, soft workbench ambience.",
    "aspect_ratio": "16:9",
    "duration": 10,
    "audio": True,
}

# 1. Free pre-flight cost estimate
quote = requests.post(f"{API_BASE}/estimate", json=payload, timeout=15).json()
print("Estimated cost:", quote)

# 2. Submit generation (failed generations cost $0)
job = requests.post(f"{API_BASE}/generations", headers=HEADERS, json=payload, timeout=30).json()
gen_id = job["id"]
print("Submitted generation:", gen_id)

# 3. Long-poll until completion
while True:
    res = requests.get(f"{API_BASE}/generations/{gen_id}?wait=60", headers=HEADERS, timeout=75).json()
    status = res.get("status")
    if status == "succeeded":
        print("Output video URL:", res["outputs"][0]["url"])
        break
    if status in ("failed", "canceled"):
        raise RuntimeError(f"Generation failed (not billed): {res}")
