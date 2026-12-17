// Node 24+. Quote the opening shot for free, or set OPENING_MAX_USD and pass --submit RUN_ID EXTENSION_MAX_USD.
const API = "https://vidlab.ai/v1";
const model = "muse-video-2";
const duration = 10;
type Job = { id: string; status: string; outputs?: { url: string }[] };

async function request<T>(path: string, headers: Record<string, string>, body?: object): Promise<T> {
  const res = await fetch(API + path, {
    headers: { "Content-Type": "application/json", ...headers },
    method: body ? "POST" : "GET",
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(90_000),
  });
  if (!res.ok) throw new Error(`${path} returned HTTP ${res.status}`);
  return (await res.json()).data;
}

async function runShot(input: object, budget: number, idempotencyKey?: string) {
  const body = { model, input };
  const { price_usd } = await request<{ price_usd: number }>("/estimate", {}, body);
  console.log("Quote in USD:", price_usd);
  if (!idempotencyKey) return;
  if (!Number.isFinite(budget) || budget <= 0) throw new Error("Set a positive spending limit before submitting. Check OPENING_MAX_USD.");
  if (!Number.isFinite(price_usd) || price_usd <= 0 || price_usd > budget) {
    throw new Error(`Outside the USD ${budget} budget. This shot was not submitted.`);
  }
  if (!process.env.VIDLAB_API_KEY) throw new Error("Set VIDLAB_API_KEY to submit.");
  const auth = { Authorization: `Bearer ${process.env.VIDLAB_API_KEY}` };
  let job = await request<Job>("/generations", { ...auth, "Idempotency-Key": idempotencyKey },
    { ...body, max_cost_usd: price_usd });
  console.log("Generation:", job.id);
  for (let i = 0; i < 15 && ["queued", "running"].includes(job.status); i++) {
    job = await request<Job>(`/generations/${job.id}?wait=60`, auth);
  }
  if (["queued", "running"].includes(job.status)) {
    throw new Error(`Still processing ${job.id}. Retry with the same RUN_ID.`);
  }
  const video = job.outputs?.[0]?.url;
  if (job.status !== "succeeded" || !video) throw new Error(`${job.id} ended without output: ${job.status}`);
  return video;
}

async function main() {
  const [flag, runId, maximum] = process.argv.slice(2);
  const extensionBudget = Number(maximum);
  if (process.argv.length > 2 && (process.argv.length !== 5 || flag !== "--submit" ||
      !/^[a-zA-Z0-9_.:-]{1,80}$/.test(runId) || !Number.isFinite(extensionBudget) || extensionBudget <= 0)) {
    throw new Error("Usage: node examples/chain_shots.ts [--submit RUN_ID EXTENSION_MAX_USD]");
  }
  const video = await runShot({
    prompt: "Track a courier sprinting down a rainy alley. Footsteps splash in puddles.",
    resolution: "720p", aspect_ratio: "16:9", duration,
  }, Number(process.env.OPENING_MAX_USD), runId ? `muse-open-${runId}` : undefined);
  if (!video) return;

  // The extension can bill for both the input clip and the new footage.
  const result = await runShot({
    prompt: "The courier turns into a bright store. The automatic door chimes.",
    resolution: "720p", duration, video,
    extra: { video_task: "extend", video_seconds: duration },
  }, extensionBudget, `muse-extend-${runId}`);
  console.log("Extension URL (temporary):", result);
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
