// Pulls this agent's calls from Bolna and prints tool calls, latency and cost for each. Needs BOLNA_API_KEY.
// Usage: node evals/track.mjs [--text]   (--text also prints transcripts)
// Saves metrics only (no transcripts or raw logs) to evals/results.json. Pass or fail is decided by a person in test-log.md.
import { writeFileSync } from "node:fs";
const AGENT = "512c0618-5e2c-47cb-ac47-46bd8a01c905", API = "https://api.bolna.ai";
const headers = { Authorization: `Bearer ${process.env.BOLNA_API_KEY}` };
const get = async (p) => { const r = await fetch(API + p, { headers, signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(`${p} HTTP ${r.status}`); return r.json(); };
const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);
const pct = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? Math.round(s[Math.max(0, Math.ceil(p * s.length) - 1)]) : null; };
const stats = (a) => ({ turns: a.length, median: pct(a, 0.5), p95: pct(a, 0.95), worst: pct(a, 1) });
const list = await get(`/v2/agent/${AGENT}/executions?page_number=1&page_size=50`);
const calls = (list.data ?? list).filter((e) => e.conversation_duration > 0);
const all = [];
const rows = await Promise.all(calls.map(async ({ id }) => {
  const [e, l] = await Promise.all([get(`/executions/${id}`), get(`/executions/${id}/log`)]);
  const lat = e.latency_data ?? {}, by = (c) => new Map((lat[c]?.turns ?? []).map((t) => [t.turn, t]));
  const S = by("transcriber"), L = by("llm"), T = by("synthesizer"), hops = [];
  for (const k of L.keys()) {
    const s = num(S.get(k)?.turn_latency?.map((x) => x.audio_to_text_latency).filter((x) => x !== null).at(-1)), m = num(L.get(k)?.time_to_first_token), t = num(T.get(k)?.time_to_first_token);
    if (![s, m, t].includes(null)) hops.push(s + m + t);
  }
  all.push(...hops);
  const f = (l.data ?? []).filter((x) => x.component === "function_call"), out = [];
  for (const x of f) {
    const name = x.tool_name.replace("custom_task_", "");
    if (x.type === "request") out.push(`${name} ${x.data}`);
    else { let d = {}; try { d = JSON.parse(x.data); } catch {} out.push(`  -> ${d.error ?? (d.rebooked ? "rebooked " + d.new_flight : d.refunded ? "refunded " + d.refund_id : "ok")}`); }
  }
  return { id, started: e.initiated_at ?? e.created_at, provider: e.provider, seconds: e.conversation_duration, cost_cents: e.total_cost, ended: e.telephony_data?.hangup_reason ?? null, status: e.status, bolna_hop_ms: stats(hops), tools: out, transcript: e.transcript };
}));
rows.sort((a, b) => String(a.started).localeCompare(String(b.started)));
for (const { transcript, tools, bolna_hop_ms: h, ...r } of rows) {
  console.log(`\n${r.id} ${r.provider} ${r.started}\n  ${r.seconds}s, ${r.cost_cents} cents, ended: ${r.ended}, hops ms median ${h.median} p95 ${h.p95} worst ${h.worst} (${h.turns} turns)`);
  console.log("  " + (tools.join("\n  ") || "no tool calls"));
  if (process.argv.includes("--text")) console.log(transcript);
}
const total = { calls: rows.length, cost_cents: +rows.reduce((s, r) => s + (r.cost_cents ?? 0), 0).toFixed(2), bolna_hop_ms: stats(all) };
console.log("\nTOTAL", JSON.stringify(total), "\nHop time leaves out the wait to decide the caller has finished, and tool time.");
writeFileSync(new URL("results.json", import.meta.url), JSON.stringify({ total, calls: rows.map(({ transcript, ...r }) => r) }, null, 2) + "\n");
