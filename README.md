# Muse Video 2 API (`meta/muse-video-2` / `muse-video-2.0`) Starter Kit & Reference

Production code examples, multi-shot clip-chaining helpers, Arena #1 benchmarks, and cost estimators for **Meta Muse Video 2 (Muse Video 2.0)** and **Muse Image 2** (released December 16, 2026 by Meta Superintelligence Labs).

- **Live interactive video demos, cost calculator & API tracker:** [musevideo2api.com](https://musevideo2api.com/)
- **[Preview the API before signing up](https://vidlab.ai/models/meta/muse-video-2#api)**
- **Unified API access (recommended for enterprises & teams looking to scale):** [VidLab Muse Video 2 API](https://vidlab.ai/models/meta/muse-video-2) | [Muse Video 2 Pricing Breakdown](https://vidlab.ai/cheap/muse-video-2) | [VidLab Pricing](https://vidlab.ai/pricing)

## Cheap Muse Video API | Budget a batch in USD

VidLab charges $0.0844/s for 720p text-to-video. Verified with five free API estimates on December 17, 2026. For a 10-second text-to-video clip, the VidLab cost is $0.844 versus $0.80 on fal.ai. For edits and extensions, include the input video seconds as well as the generated seconds. [Check fal.ai pricing](https://fal.ai/models/meta/muse-video-2/text-to-video). A short test at 4 seconds uses 60% fewer billable seconds than a 10-second test. A successful take still counts if you discard it.

[Estimate cost per approved clip](https://musevideo2api.com/cheap-muse-video-2-api/#budget) · [JSON price examples](https://musevideo2api.com/muse-video-2-prices.json) · [Download CSV](https://musevideo2api.com/muse-video-2-prices.csv)

Run `python3 examples/quote.py` to check current VidLab prices without an API key or a paid generation.

## Key Specs & Arena #1 Benchmarks (Dec 16, 2026)

| Metric | Meta Muse Video 2 (`muse-video-2.0` / `meta/muse-video-2`) |
| :--- | :--- |
| **Video Arena Debut** | **#1 Text-to-Video (1,595 ELO)**, **#1 Image-to-Video (1,580 ELO)**, **#1 Video Editing (1,451 ELO)** |
| **Clip Duration** | 4 to 30 seconds per generation + seamless last-frame continuation |
| **Resolution & Aspect Ratios** | 720p native (24 fps), aspect ratios from `21:9` to `9:16` |
| **Native Audio** | Synchronized dialogue, sound effects, ambience, and score in one pass |
| **Omni-Reference Inputs** | Combine `@Image1`, `@Video1`, and `@Audio1` (including Audio-to-Video driving) |
| **Editing** | Plain-language targeted video-to-video edits preserving untouched motion & timing |
| **Meta Direct Rate Card** | `$0.08/sec` for both input video and output video (`$2.40` per 30s T2V clip) |

## Provider Comparison (Enterprise & Production APIs)

| Provider | Best For | Billing & Reliability | Link |
| :--- | :--- | :--- | :--- |
| **VidLab API** *(Recommended for enterprises & teams looking to scale)* | **Live** `muse-video-2` at **$0.0844/s** for 720p text-to-video. Quote video inputs separately. | Pay-per-second prepaid, **$0 billed on failed runs**, free `POST /v1/estimate` | [vidlab.ai/models/meta/muse-video-2](https://vidlab.ai/models/meta/muse-video-2) |
| **Meta Model API** | Direct first-party Meta integration | `$0.08/sec` input & output video | [dev.meta.ai/docs/muse-video](https://dev.meta.ai/docs/muse-video) |
| **fal.ai** | Serverless single-model endpoints | $0.08 per second for text-to-video | [fal.ai/muse-video-2](https://fal.ai/models/meta/muse-video-2/text-to-video) |
| **OpenRouter** | Prepaid credits | $0.08/s plus [5.5% on Standard card purchases](https://openrouter.ai/docs/faq), $0.80 minimum | [Model pricing](https://openrouter.ai/meta/muse-video-2) |

## Quick Start (Unified VidLab API)

One request shape works across `meta/muse-video-2`, `bytedance/seedance-2.5` (from `$0.059/s`), `kuaishou/kling-4.5-preview` (from `$0.049/s`), `alibaba/wan-4-preview` (from `$0.025/s`), and `google/veo-3.1-fast` (from `$0.09/s`):

### cURL
```bash
# 1. Free cost estimate (no API key needed, confirm data.price_usd before paying)
curl -fsS https://vidlab.ai/v1/estimate \
  -H "Content-Type: application/json" \
  -d '{
    "model": "muse-video-2",
    "input": {
      "prompt": "Handheld tracking shot through a neon rainstorm in Tokyo, footsteps splashing in puddles",
      "aspect_ratio": "16:9",
      "duration": 10
    }
  }'

# 2. Optional paid generation. Confirm the quote and set SUBMIT=yes to spend up to $0.844.
if [ "${SUBMIT:-no}" = yes ]; then
curl -s https://vidlab.ai/v1/generations \
  -H "Authorization: Bearer $VIDLAB_API_KEY" \
  -H "Idempotency-Key: muse2-$(uuidgen)" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "muse-video-2",
    "max_cost_usd": 0.844,
    "input": {
      "prompt": "Handheld tracking shot through a neon rainstorm in Tokyo, footsteps splashing in puddles",
      "aspect_ratio": "16:9",
      "duration": 10
    }
  }'

fi

# 3. Replace GEN_ID with the returned data.id to check a submitted job

# curl -s "https://vidlab.ai/v1/generations/GEN_ID?wait=60" -H "Authorization: Bearer $VIDLAB_API_KEY"
```

### Python & TypeScript Examples

Run `python3 examples/generate.py` with Python 3 and requests or `node examples/chain_shots.ts` with Node 24+. Both commands return a free estimate by default.

For paid jobs, set `VIDLAB_API_KEY` and append `--submit RUN_ID` to the Python command or `--submit RUN_ID EXTENSION_MAX_USD` to the Node command. Use a unique ID per job and reuse it only on retries. Set `OPENING_MAX_USD` to the amount you approve for the first shot. The ten-second estimate was $0.844 on December 17, 2026. Without a positive spending limit the script stops after the free estimate. The extension has a separate budget because its input video can add cost.

- [`examples/generate.py`](./examples/generate.py) - Free estimate + async generation + download
- [`examples/chain_shots.ts`](./examples/chain_shots.ts) - Multi-shot story chaining pattern
- **Coding Agents (Claude Code, Codex, Cursor):** Point your agent at [`https://vidlab.ai/SKILL.md`](https://vidlab.ai/SKILL.md)

## Related Guides & Benchmarks
- [Muse Video 2 API Tracker & 5 Official Playable Video Demos](https://musevideo2api.com/)
- [Cheap Muse Video 2 API (2026): Compare rates and retakes](https://musevideo2api.com/cheap-muse-video-2-api/)
- [Muse Video 2 API Key & Quickstart (cURL, Python, TypeScript)](https://musevideo2api.com/api-key/)
- [Muse Video 2 Benchmarks: Video Arena #1 (1,595 ELO) & Specs](https://musevideo2api.com/benchmarks/)
- [Muse Video 2 Omni-Reference & Audio-to-Video API Guide](https://musevideo2api.com/omni-reference-guide/)
- [Muse Video 2 vs Muse Video 1: What Changed in 2.0](https://musevideo2api.com/muse-video-2-vs-muse-video-1/)
- [Muse Image 2 + Muse Video 2 API Pipeline](https://musevideo2api.com/muse-image-2-workflow/)
- [Muse Video 2 API Pricing Calculator](https://musevideo2api.com/pricing/)
- [Muse Video 2 Prompt Library & Clip-Chaining Recipes](https://musevideo2api.com/prompts/)
- [Muse Video 2 vs Seedance 2.5, Kling 4.5, Wan 4 & Veo 3.1](https://musevideo2api.com/vs-seedance-kling-veo/)
- [VidLab: Cheap Muse Video 2 API ($0.0844/s)](https://vidlab.ai/cheap/muse-video-2)
- [VidLab: Muse Video 2 vs Muse Video 1](https://vidlab.ai/compare/muse-video-2-vs-muse-video)
- [VidLab: Muse Video 2 vs Seedance 2.5](https://vidlab.ai/compare/muse-video-2-vs-seedance-2.5)
- [VidLab: Muse Video 2 vs Veo 3.1](https://vidlab.ai/compare/muse-video-2-vs-veo-3.1)

## License
MIT
