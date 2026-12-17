"""Quote a ten-second shot for free. Pass --submit RUN_ID to pay up to $0.30."""
import argparse
import os
import re
from pathlib import Path

import requests

API = "https://vidlab.ai/v1"
SHOT = {
    "model": "muse-video-2",
    "input": {
        "prompt": "Slow dolly toward a watchmaker setting a brass gear. Crisp ticking.",
        "duration": 10,
        "resolution": "720p",
        "aspect_ratio": "16:9",
    },
}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--submit", metavar="RUN_ID", help="Reuse this same ID on retries.")
    args = parser.parse_args()
    if args.submit is not None and not re.fullmatch(r"[a-zA-Z0-9_.:-]{1,80}", args.submit):
        parser.error("Supply a unique RUN_ID of 1 to 80 letters, digits or _ : . - characters.")
    quote = requests.post(f"{API}/estimate", json=SHOT, timeout=15)
    quote.raise_for_status()
    price = quote.json()["data"]["price_usd"]
    print(f"10-second quote: USD {price}")
    if not args.submit:
        return

    # The announced text rate is $0.03/s. Stop if the live quote is higher.
    if not 0 < price <= 0.30:
        raise SystemExit("Outside the USD 0.30 budget. Nothing submitted.")
    auth = {"Authorization": f"Bearer {os.environ['VIDLAB_API_KEY']}"}
    response = requests.post(
        f"{API}/generations",
        headers={**auth, "Idempotency-Key": f"muse-shot-{args.submit}"},
        json={**SHOT, "max_cost_usd": price},
        timeout=30,
    )
    response.raise_for_status()
    job = response.json()["data"]
    job_id = job["id"]
    print(f"Generation {job_id}")
    url = f"{API}/generations/{job_id}"
    for _ in range(15):
        if job["status"] not in ("queued", "running"):
            break
        response = requests.get(url, params={"wait": 60}, headers=auth, timeout=90)
        response.raise_for_status()
        job = response.json()["data"]

    if job["status"] in ("queued", "running"):
        raise SystemExit(f"Still processing {job_id}. Retry with the same RUN_ID.")
    if job["status"] != "succeeded":
        raise SystemExit(f"Generation {job_id} ended with status {job['status']}.")
    video = requests.get(f"{url}/content", headers=auth, timeout=120)
    video.raise_for_status()
    output = Path(f"{job_id}.mp4")
    output.write_bytes(video.content)
    print(f"Saved {output}")


if __name__ == "__main__":
    main()
