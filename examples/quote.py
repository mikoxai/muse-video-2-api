"""Free USD estimates for Muse Video 2 text prompts. No generation or API key."""
import json
from decimal import Decimal
from urllib.request import Request, urlopen

for seconds in (4, 5, 10, 15, 30):
    payload = {"model": "muse-video-2", "input": {
        "duration": seconds, "resolution": "720p",
        "prompt": "Slow push toward a coffee cup at sunrise",
    }}
    request = Request("https://vidlab.ai/v1/estimate", json.dumps(payload).encode(),
                      {"Content-Type": "application/json"})
    with urlopen(request, timeout=15) as response:
        quote = json.load(response, parse_float=Decimal)["data"]
    price = quote["price_usd"]
    print(f"{seconds}s | 1 clip USD {price} | 100 clips USD {price * 100}")
