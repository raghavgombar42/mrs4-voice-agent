// Creates or updates the "IndiGo Flight Rebooking" agent on Bolna, reads it back and checks what was saved.
// Needs BOLNA_API_KEY and SANDBOX_TOKEN in the environment.
// No secret is printed or written: tools.json always carries placeholders.
import { readFileSync, writeFileSync } from "node:fs";

const { BOLNA_API_KEY, SANDBOX_TOKEN } = process.env;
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
  tool("get_booking", "GET", "/bookings", "Thanks, let me pull that up.",
    "Use this first, as soon as the caller has told you their PNR and last name. It verifies the booking and returns the flight and its status. Use it only when the PNR has exactly six letters or digits. Use it at most twice on a call that is not yet verified.",
    { pnr: str("6-character PNR, letters and digits, for example SB7K2P. Remove spaces. Exactly 6 characters."), last_name: str("Passenger's surname only, never the full name.") }),
  tool("get_alternative_flights", "GET", "/alternatives", "Let me see what else is flying.",
    "Use this after get_booking shows the flight is cancelled, as soon as the caller agrees to hear other flights or asks for a refund. Do not ask permission first. Offer only options with seats_left above 0, then let the caller choose.",
    { pnr: samePnr }),
  tool("rebook_flight", "POST", "/rebook", "Okay, requesting that flight now.",
    "Use this only after you read back one option from get_alternative_flights and the caller said a clear yes to it. Maybe is not a yes. If the error is OPTION_FULL, nothing was booked: offer the flights in available and get a new yes before using it again. Never use it after a successful rebooking or refund, or after a rebook or refund whose result is unknown.",
    { pnr: samePnr, option_id: str("Option the caller chose, exactly as returned, for example OPT-1.") }),
  tool("refund_booking", "POST", "/refund", "Okay, putting that refund request in now.",
    "Use this only after you read out the available flights from get_alternative_flights, the caller declined all of them, and then clearly said yes to a full refund of the stated amount. Never use it after a successful rebooking or refund, or after a rebook or refund whose result is unknown.",
    { pnr: samePnr }),
];

const prompt = readFileSync(here("prompt.md"), "utf8");
const agent_config = {
  agent_name: NAME, agent_type: "other", webhook_url: null,
  agent_welcome_message: "Hello, this is Shreya, an AI assistant calling from IndiGo. I have an update about your flight booking. Could you tell me your six-character PNR, please?",
  tasks: [{
    task_type: "conversation",
    toolchain: { execution: "parallel", pipelines: [["transcriber", "llm", "synthesizer"]] },
    tools_config: {
      llm_agent: { agent_type: "simple_llm_agent", agent_flow_type: "streaming",
        llm_config: { provider: "bolna", family: "openai", model: "google/gemma-4-26B-A4B-it", max_tokens: 200, temperature: 0.1 } },
      synthesizer: { provider: "sarvam", stream: true, buffer_size: 100, audio_format: "wav",
        provider_config: { voice: "Simran", voice_id: "simran", model: "bulbul:v3", language: "en-IN", speed: 0.95 } },
      transcriber: { provider: "deepgram", model: "nova-3", language: "en", stream: true, encoding: "linear16", sampling_rate: 16000, endpointing: 300, keywords: "IndiGo, PNR, PNR number, booking reference, refund, surname, B for Bravo, C for Charlie, D for Delta, D for Delhi, E for Echo, G for Golf, P for Papa, S for Sierra, T for Tango, V for Victor" },
      input: { provider: "plivo", format: "wav" }, output: { provider: "plivo", format: "wav" },
      api_tools: { tools: tools.map((t) => t.def), tools_params: Object.fromEntries(tools.map((t) => [t.def.name, t.params])) },
    },
    task_config: {
      call_terminate: 600, hangup_after_silence: 35, incremental_delay: 500, number_of_words_for_interruption: 2, interruption_backoff_period: 100,
      noise_cancellation_level: 70, optimize_latency: true,
      check_if_user_online: true, trigger_user_online_message_after: 10, check_user_online_message: "Are you still there? Take your time.",
      hangup_after_LLMCall: true,
      interruptible_hangup_message: true, // a caller who speaks over the goodbye cancels the hang-up
      call_cancellation_prompt: "Decide if this call is complete, looking at the assistant's latest message. It is complete if that message is (1) a handoff statement that tells the passenger to contact IndiGo customer support and asks no question, or (2) a closing sentence after the passenger said they need nothing else, is the wrong person, is driving, or cannot talk now. It is not complete if the latest message asks a question, a tool is running or its result has not been read out, or a flight or refund is still being chosen or confirmed.",
      call_hangup_message: "Take care. Goodbye.",
    },
  }],
};
const body = JSON.stringify({ agent_config, agent_prompts: { task_1: { system_prompt: prompt } } });

const mask = (p) => ({ ...p, ...(p.api_token && { api_token: "Bearer <SANDBOX_TOKEN>" }) });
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
