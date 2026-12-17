const API_BASE = "https://vidlab.ai/v1";
const API_KEY = process.env.VIDLAB_API_KEY!;
const MODEL = process.env.MUSE_MODEL ?? "meta/muse-video-2";

async function runShot(body: Record<string, unknown>) {
  const submit = await fetch(`${API_BASE}/generations`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const { id } = (await submit.json()) as { id: string };
  while (true) {
    const poll = await fetch(`${API_BASE}/generations/${id}?wait=60`, {
      headers: { Authorization: `Bearer ${API_KEY}` },
    });
    const data = (await poll.json()) as { status: string; outputs?: { url: string }[] };
    if (data.status === "succeeded") return data.outputs![0].url;
    if (data.status === "failed" || data.status === "canceled") {
      throw new Error(`Shot failed (not billed): ${JSON.stringify(data)}`);
    }
  }
}

async function main() {
  const shot1 = await runShot({
    model: MODEL,
    prompt: "Tracking shot behind a courier sprinting down a rainy alley at night, neon reflections on wet asphalt, rapid footsteps and distant train.",
    aspect_ratio: "16:9",
    duration: 10,
    audio: true,
  });
  console.log("Shot 1:", shot1);

  const shot2 = await runShot({
    model: MODEL,
    prompt: "Continue seamlessly from @Video1 as the courier turns into a bright convenience store doorway, automatic sliding door chime ringing.",
    video_url: shot1,
    aspect_ratio: "16:9",
    duration: 10,
    audio: true,
  });
  console.log("Shot 2:", shot2);
}

main().catch(console.error);
