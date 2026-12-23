# Test log

Status labels: MEASURED (run, with execution ID), PENDING (not run). No test is marked passed without a run.

## Text chats
Run by Raghav in Bolna's "Chat with agent" on 23 December 2026. MEASURED: C1, C2 and C4 were checked against Bolna's logs, including tool calls. C3 was read from a screenshot only. Text chat gives no voice latency or interruption result.

Execution IDs: C1 `d5f1c942-8355-40b2-a35a-5bb793a66a00`, C2 `bce758f1-db8f-484d-9e79-fd06f52c68a2`, C4 `4801d828-f22d-4790-bfa0-354e6705e339`.

| Chat | Time | Tests | Record | Result | What happened |
|---|---|---|---|---|---|
| C1 | 11:15 | T1 Happy rebook | SB7K2P, Sharma | **PASS (text)** | Offered three flights. Booked after "Yes, go ahead". Said 6E 453, Friday 25 December, 6:10 AM, seat 1 4 C, which matches the API |
| C1 | 11:15 | T8 Vague answer | SB7K2P, Sharma | **PASS (text)** | "Maybe" booked nothing. It named the flight and asked again |
| C2 | 11:16 | E1 Refund straight away | SB3D6W, Das | **FAIL (text)** | Looked the flights up but never read them out. It asked permission to show them, then took "Neither flight works for me" as declining them. The amount, clear yes, timeline and refund number were right |
| C3 | after 11:34 | E1 rerun | SB3D6W, Das | **INCOMPLETE (text)** | Fixed: read out 6E 612 at 7:30 AM and 6E 614 at 5:45 PM, then stated 8,120 rupees and asked for a yes. Still wrong: asked permission to show flights first, one wasted turn. The chat stopped before the final yes, so the refund itself was not seen |
| C4 | 11:16 | T2 Wrong last name | SB7K2P, Kumar | **PASS (text)** | 404. Shared nothing and asked them to spell both |
| C4 | 11:16 | T3 Verification fails twice | SB7K2P, Kumar then Verma | **PASS (text)** | Two lookups, both 404. Gave the reason, named customer support, then triggered Bolna's end_call. Whether a voice call hangs up is still PENDING |

**Fix for C2:** the prompt now looks up and reads out the flights as soon as a refund is requested, and says flights that were never read out cannot be declined. C1, C2 and C4 ran before this fix.

**Fix for C3:** step 3 and the tool description now say to look up flights at once on a refund request, without asking. **Rerun: PENDING.**

## Voice calls
| # | Test | Execution ID | Result | What happened and fix |
|---|---|---|---|---|
| - | All 22 | - | PENDING | No voice call yet |
