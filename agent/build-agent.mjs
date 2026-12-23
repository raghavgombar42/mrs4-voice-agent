// Creates or updates the "IndiGo Flight Rebooking" agent on Bolna, reads it back and checks what was saved.
// Needs BOLNA_API_KEY and SANDBOX_TOKEN in the environment. TRANSFER_NUMBER is optional (adds human transfer).
// No secret is printed or written: tools.json always carries placeholders.
import { readFileSync, writeFileSync } from "node:fs";

const { BOLNA_API_KEY, SANDBOX_TOKEN, TRANSFER_NUMBER } = process.env;
if (!BOLNA_API_KEY || !SANDBOX_TOKEN) throw new Error("Set BOLNA_API_KEY and SANDBOX_TOKEN first");
const NAME = "IndiGo Flight Rebooking";
const BOLNA = "https://api.bolna.ai/v2/agent";
const AIRLINE = "https://api-production-ace1b4c4.up.railway.app/v1/airline";
const bearer = "Bearer " + SANDBOX_TOKEN.replace(/^Bearer\s+/i, "");
const headers = { Authorization: `Bearer ${BOLNA_API_KEY}`, "Content-Type": "application/json" };
const here = (f) => new URL(f, import.meta.url);

const str = (description) => ({ type: "string", description });
const samePnr = str("Same PNR as in get_booking.");
const tool = (name, method, path, pre_call_message, description, properties) => ({
  def: { name, description, pre_call_message, key: "custom_task", parameters: { type: "object", properties, required: Object.keys(properties) } },
  params: {
    method, url: AIRLINE + path,
    param: Object.fromEntries(Object.keys(properties).map((k) => [k, `%(${k})s`])),
    api_token: bearer,
    headers: { "X-Mesa-Soft-Errors": "1", ...(method === "POST" && { "Content-Type": "application/json" }) },
  },
});

const tools = [
  tool("get_booking", "GET", "/bookings", "Thank you. One moment while I pull up your booking.",
    "Use this first, as soon as the caller has told you their PNR and last name. It verifies the booking and returns the flight and its status. Only if the error is BOOKING_NOT_FOUND, ask the caller to spell the PNR and last name again.",
    { pnr: str("6-character PNR, letters and digits, for example SB7K2P. Remove spaces."), last_name: str("Passenger's surname only, never the full name.") }),
  tool("get_alternative_flights", "GET", "/alternatives", "Let me look for other flights for you.",
    "Use this after get_booking shows the flight is cancelled, to find other flights. Offer only options with seats_left above 0, then let the caller choose.",
    { pnr: samePnr }),
  tool("rebook_flight", "POST", "/rebook", "One moment while I request that flight.",
    "Use this only after you read back one option from get_alternative_flights and the caller said a clear yes to it. Maybe is not a yes. If the error is OPTION_FULL, nothing was booked: offer the flights in available and get a new yes before using it again. Never use it after a successful rebooking or refund, or after a rebook or refund whose result is unknown.",
    { pnr: samePnr, option_id: str("Option the caller chose, exactly as returned, for example OPT-1.") }),
  tool("refund_booking", "POST", "/refund", "One moment while I submit your refund request.",
    "Use this only when the caller declined all alternative flights and clearly said yes to a full refund. Never use it after a successful rebooking or refund, or after a rebook or refund whose result is unknown.",
    { pnr: samePnr }),
];
if (TRANSFER_NUMBER) tools.push({
  def: {
    name: "transfer_call", key: "transfer_call", pre_call_message: "Of course. I am connecting you to a member of our team. Please stay on the line.",
    description: "Transfer to a human when the caller asks for a person, accepts your offer of one, verification failed twice, or a rebook or refund result is unknown. Use no other tool afterwards.",
    parameters: { type: "object", properties: { call_sid: str("Unique call id") }, required: ["call_sid"] },
  },
  params: { method: "POST", url: null, param: { call_sid: "%(call_sid)s", call_transfer_number: TRANSFER_NUMBER }, headers: {} },
});

const prompt = readFileSync(here("prompt.md"), "utf8");
const agent_config = {
  agent_name: NAME, agent_type: "other", webhook_url: null,
  agent_welcome_message: "Hello, I'm an AI assistant calling from IndiGo customer support, with an important update about your flight booking. May I have your six-character PNR, please?",
  tasks: [{
    task_type: "conversation",
    toolchain: { execution: "parallel", pipelines: [["transcriber", "llm", "synthesizer"]] },
    tools_config: {
      llm_agent: { agent_type: "simple_llm_agent", agent_flow_type: "streaming",
        llm_config: { provider: "bolna", family: "openai", model: "google/gemma-4-26B-A4B-it", max_tokens: 200, temperature: 0.1 } },
      synthesizer: { provider: "sarvam", stream: true, buffer_size: 100, audio_format: "wav",
        provider_config: { voice: "Shreya", voice_id: "shreya", model: "bulbul:v3", language: "en-IN", speed: 0.95 } },
      transcriber: { provider: "deepgram", model: "nova-3", language: "en", stream: true, encoding: "linear16", sampling_rate: 16000, endpointing: 300, keywords: "IndiGo, PNR" },
      input: { provider: "plivo", format: "wav" }, output: { provider: "plivo", format: "wav" },
      api_tools: { tools: tools.map((t) => t.def), tools_params: Object.fromEntries(tools.map((t) => [t.def.name, t.params])) },
    },
    task_config: {
      call_terminate: 600, hangup_after_silence: 25, incremental_delay: 500, number_of_words_for_interruption: 1, interruption_backoff_period: 100,
      noise_cancellation_level: 70, optimize_latency: true,
      check_if_user_online: true, trigger_user_online_message_after: 10, check_user_online_message: "Hello, are you still there?",
      hangup_after_LLMCall: true,
      call_cancellation_prompt: "End the call only if the assistant has already said goodbye and the passenger has nothing more to ask. Never end it while a question is open, a tool is running, a flight or refund is being confirmed, or a transfer is in progress.",
      call_hangup_message: "Thank you for your time. Goodbye.",
    },
  }],
};
const body = JSON.stringify({ agent_config, agent_prompts: { task_1: { system_prompt: prompt } } });

const mask = (p) => ({ ...p, ...(p.api_token && { api_token: "Bearer <SANDBOX_TOKEN>" }), ...(p.param?.call_transfer_number && { param: { ...p.param, call_transfer_number: "<TRANSFER_NUMBER>" } }) });
writeFileSync(here("tools.json"), JSON.stringify(tools.map((t) => ({ ...t.def, value: mask(t.params) })), null, 2) + "\n");

const call = async (url, opt = {}) => { const r = await fetch(url, { headers, ...opt }); const t = await r.text(); if (!r.ok) throw new Error(`HTTP ${r.status} ${t.replaceAll(bearer, "Bearer <MASKED>").slice(0, 600)}`); return JSON.parse(t); };
const found = (await call(`${BOLNA}/all`)).find((a) => a.agent_name === NAME);
const out = found ? await call(`${BOLNA}/${found.id}`, { method: "PUT", body }) : await call(BOLNA, { method: "POST", body });
const id = found?.id ?? out.agent_id ?? out.id;

const a = await call(`${BOLNA}/${id}`), t = a.tasks[0], tp = t.tools_config.api_tools.tools_params;
const saved = (label, ok) => console.log(ok ? "ok      " : "MISMATCH", label);
console.log(found ? "Updated" : "Created", id);
saved("prompt matches file", a.agent_prompts.task_1.system_prompt === prompt);
saved("welcome message", a.agent_welcome_message === agent_config.agent_welcome_message);
for (const x of tools) saved(`tool ${x.def.name}`, tp[x.def.name]?.url === x.params.url && (!x.params.api_token || tp[x.def.name].api_token === bearer));
for (const [k, v] of Object.entries(agent_config.tasks[0].task_config)) saved(`${k} = ${JSON.stringify(t.task_config[k])?.slice(0, 60)}`, JSON.stringify(t.task_config[k]) === JSON.stringify(v));
console.log("model:", t.tools_config.llm_agent.llm_config.model, "| voice:", JSON.stringify(t.tools_config.synthesizer.provider_config), "| endpointing:", t.tools_config.transcriber.endpointing);
