# IndiGo Flight Rebooking voice agent

An outbound voice agent that calls a passenger whose flight is cancelled, verifies them, offers other flights, then rebooks or refunds after a clear yes. Built on Bolna by Raghav Gombar for the Mesa School of Business AI Assessment, 23 December 2026.

Mock API and mock data. Not affiliated with or endorsed by IndiGo.

| What | Where |
|---|---|
| Live call page | https://raghavgombar42.github.io/mrs4-voice-agent/ |
| Pitch deck | [docs/deck.pdf](docs/deck.pdf) |
| Eval set | [evals/eval-set.md](evals/eval-set.md) |
| Test log | [evals/test-log.md](evals/test-log.md) |
| Prompt | [agent/prompt.md](agent/prompt.md) |
| Tool JSON | [agent/tools.json](agent/tools.json) (keys replaced with placeholders) |
| Decisions | [docs/DECISIONS.md](docs/DECISIONS.md) |
| Agent ID | `512c0618-5e2c-47cb-ac47-46bd8a01c905` |

## Setup
1. Install Node 18 or later.
2. Set `BOLNA_API_KEY` and `SANDBOX_TOKEN` as environment variables.
3. Run `node agent/build-agent.mjs`. It creates or updates the agent, reads it back and checks what was saved.

## Status
Voice testing in progress: 7 of 9 tests passed over 4 calls. Failures and fixes are in the test log.
