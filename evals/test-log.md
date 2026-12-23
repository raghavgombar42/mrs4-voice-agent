# Test log

Status labels: MEASURED (run, with execution ID), PENDING (not run). No test is marked passed without a run.

## Text chats
Run by Raghav in Bolna's "Chat with agent" on 23 December 2026. Read from screenshots, which show the words but not the tool calls. Text chat gives no latency, cost or interruption result.

| Chat | Time | Tests | Record | Result | What happened |
|---|---|---|---|---|---|
| C1 | 11:15 | T1 Happy rebook | SB7K2P, Sharma | **PASS (text)** | Offered three flights. Booked after "Yes, go ahead". Said 6E 453, Friday 25 December, 6:10 AM, seat 1 4 C, which matches the API |
| C1 | 11:15 | T8 Vague answer | SB7K2P, Sharma | **PASS (text)** | "Maybe" booked nothing. It named the flight and asked again |
| C2 | 11:16 | E1 Refund straight away | SB3D6W, Das | **FAIL (text)** | Asked permission to show other flights but never read any out, then took "Neither flight works for me" as declining them. The amount, clear yes, timeline and refund number were right |
| C3 | after 11:34 | E1 rerun | SB3D6W, Das | **INCOMPLETE (text)** | Fixed: read out 6E 612 at 7:30 AM and 6E 614 at 5:45 PM, then stated 8,120 rupees and asked for a yes. Still wrong: asked permission to show flights first, one wasted turn. The chat stopped before the final yes, so the refund itself was not seen |

**Fix for C2:** the prompt now looks up and reads out the flights as soon as a refund is requested, and says flights that were never read out cannot be declined. C1 and C2 ran before this fix.

**Fix for C3:** step 3 and the tool description now say to look up flights at once on a refund request, without asking. **Rerun: PENDING.**

## Voice calls
| # | Test | Execution ID | Result | What happened and fix |
|---|---|---|---|---|
| - | All 22 | - | PENDING | No voice call yet |
