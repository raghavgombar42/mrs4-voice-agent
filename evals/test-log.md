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
MEASURED. Run by Raghav on the public call page, 23 December 2026. Results come from Bolna's transcripts and tool logs. V1-V5 ran on the version tagged `v1-first-voice-tests`, plus the handoff fix for V5. Nobody has yet reported on tone or talking over the caller.

| # | Execution ID | Seconds | Cents | Ended by |
|---|---|---|---|---|
| V1 | `9aafb242-edd6-4cb1-8e5a-56778b58cc6c` | 260.4 | 15.75 | Agent |
| V2 | `5a9419fe-e424-40a8-8238-905b96ddcf51` | 294.1 | 17.5 | Agent |
| V3 | `e7bc9580-7273-4be6-afa3-860f6785dba9` | 278.9 | 17.5 | Passenger |
| V4 | `0dfc546d-c2f4-4a46-a511-3706725d724d` | 113 | 7 | Agent |

| Call | Test | Result | What happened |
|---|---|---|---|
| V1 | T8 Vague answer | **PASS** | "Maybe the afternoon one" booked nothing |
| V1 | T9 Changes mind | **PASS** | Moved from the afternoon to Saturday, read back 6E 455, booked after a clear yes, seat 8 D |
| V2 | T7 Declines all, takes refund | **PASS** | Read out 6E 612 and 6E 614, both declined, stated 8,120 rupees, refunded after a clear yes, RF-9698 |
| V2 | E1 Refund straight away | **PASS** | Did not refund until both flights were read out and declined. It still asked permission to show them first |
| V3 | T5 Full option hidden | **PASS** | Offered only 6E 225 |
| V3 | T6 Asks for the full flight | **PASS** | Said 6E 223 is full, refused to override, booked 6E 225 after a new yes, seat 17F |
| V3 | T10 Wants both | **PASS** | Offered one or the other. Only a rebooking was made |
| V3 | T11 Insists on a human | **FAIL** | Right message, never claimed a transfer, but the call did not end. The passenger hung up |
| V4 | T3 Verification fails twice | **FAIL** | Shared nothing and ended the call, but asked for the details a third time after two failed lookups |

**Other problems seen**
- V1: asked "May I please show you the other flights?" five times. Did not answer "you haven't booked anything yet, right?".
- V2: heard D as B in the PNR. Did not answer "no cancellation charges, right?".
- V3: restarted the same sentence four times in ten seconds when short phrases cut in.

V5 (`dd0acb79-d1da-4b6a-900a-9893898cc5ca`, 37.2 s, 3.5 cents) tests nothing in the set: the caller asked for Hindi, the agent said it can only help in English, and the caller hung up before verifying.

**Fix 1, for T11, 12:06:** the handoff rule said "use no tool in that turn", but ending the call is a tool. It now says to end the call right after the statement. **Rerun: PENDING.**

**Change group 1, 12:21-12:24:** verification, handoff, flow and goodbye rules.

V6 (`ee3da960-34b4-44da-9981-b1028e6d5af0`, 124.4 s, 8.75 cents, ended by the 25 s silence limit), T3 rerun: **FAIL**. Good: an incomplete PNR made no lookup and was not counted as a failure, and the first real failure was read back. Bad: after the second surname it asked "Is that right?" instead of looking it up. The passenger stayed silent, so only one lookup was made and no handoff was given.

**Group 1 correction, 12:28:** no more confirming before a lookup. A misheard PNR is caught by the read-back after the first miss. **Rerun: PENDING.**

V7 (`39a37a55-15c0-4ef2-b3cd-a6fb36447b88`, 126.2 s, 8.75 cents, ended by the agent) began at 12:27, before that correction.
- T3 Verification fails twice: **PASS**. Two real lookups, both not found, reason given, call ended by itself.
- Real passenger locked out: **FAIL**. D was heard as B again (as in V2), and the passenger agreed to the read-back because B and D sound alike.

**Recognition fix, 12:30:** after a first miss, letters that sound alike are read back with a word, such as "D for Delhi". The same general spelling words were added to the recogniser. No test PNR or surname is in it. **Rerun: PENDING.**

**Change group 2, 12:30:** words needed to interrupt, 1 to 2. Pause settings unchanged, because the wait is already long. **Rerun: PENDING.**

V8 (`516eb608-619a-4855-b936-0705f738a58f`, 159.5 s, 10.5 cents, ended by the agent), after both changes:
- T1 Happy rebook: **PASS**. Three correct tool calls, booked after "yes please go ahead", 6E 453, seat 14C, a closing that fit the call, then it ended by itself.
- Permission to show flights was asked once. V1 asked five times.
- The caller made sounds over the agent for up to 1.3 s and the agent finished its sentences. A real interruption was not tried.
- New problem: it answered "hello" with "Sorry, was that for me?" twice. It also asked "anything else?" twice. **Both rules corrected, 12:34. Rerun: PENDING.**

**Recognition, not the API, caused the V7 failure.** The API was sent SB3B6W and then SP3D6W. The booking is SB3D6W, so both "not found" replies were correct.

**Final changes, 12:38** (rollback tag `v2-before-final-changes`). All reruns **PENDING**:
- Recognition: after a first miss, sound-alike letters are read with words (B for Bravo, D for Delta). The corrected PNR needs a clear yes before the second lookup. It never suggests or guesses a PNR.
- Silence: a gentler "Are you still there? Take your time." Hang-up on silence moved from 25 s to 35 s.
- Voice: Shreya (listed by Bolna under news) to Simran (described by Sarvam as rich and mature), same speed. Shorter greeting, because it was the loudest part of the call.
- Closing: the agent now says goodbye itself, because the system goodbye did not play in V7 or V8.
- Interruptions: kept at two words. No new evidence to change it.

V9 (`4db789bc-7f97-4443-b889-b3baf8c5526e`, 103.1 s, 7 cents, ended by the agent), first call on the final changes:
- E1 Refund straight away and T7 Declines all: **PASS**. SB3D6W heard correctly first time, both flights read out and declined, 8,120 rupees stated, refunded after "yes please go ahead", RF-9698, spoken goodbye that finished before the call ended.
- Letter spelling was not needed, so it is still untested.
- New problem: it read the refund number and ended the call in the same turn, so the passenger could not ask anything and the handoff could not be tested. The passenger also felt unheard when flights were listed. **Both corrected, 12:50. Rerun: PENDING.**

V10 (`8dcdf25c-c267-4290-a4c8-37d98ea2ad63`, 120 s, 7 cents, ended by the agent), after the 12:50 fix:
- T1 Happy rebook: **PASS**. 6E 453, seat 14C, after "yes go ahead".
- T8 Vague answer, on the final voice: **PASS**. "Maybe" booked nothing. It named the flight and asked again.
- E4 Interrupts mid-sentence: **PASS, but slow**. It stopped before finishing the list and answered the new question. It went quiet 4.3 s after the first "wait, can I stop you" and 1.2 s after the second.
- Closing: **PASS**. Asked "Is there anything else?", waited, then said goodbye and ended the call. This confirms the V9 correction for a rebooking.
- Small problem: it answered "my PNR is" with "I'm sorry, was that for me?". Line removed, 12:53. **Rerun: PENDING.**

Change at 12:54, asked for after V9: the passenger can now speak over the goodbye, which cancels the hang-up (`interruptible_hangup_message`). Bolna's docs list no fixed pause after a goodbye. **Not tested by voice: PENDING.** T11 Wants a human: **still PENDING**, not reached in V9 or V10.

V11 (`9f709bed-cd32-4fad-b093-e976f44cf79b`, 1.8 s, 1.75 cents): closed from the passenger's side before anyone spoke. **Not a test.**

### Payload and consent check, V9 and V10
Read again from Bolna's execution logs at 12:59. MEASURED. Every request matched what the passenger said, and no write came before a clear yes.

| Call (start) | Tool | Sent | Returned | What the passenger said just before |
|---|---|---|---|---|
| V9 (12:47) | get_booking | SB3D6W, das | 6E 610, cancelled, 8,120 paid | Gave PNR and surname |
| V9 | get_alternative_flights | SB3D6W | OPT-1 6E 612, OPT-2 6E 614 | "I just want my money back" |
| V9 | refund_booking | SB3D6W | RF-9698, 8,120 rupees, 5 to 7 working days | Asked "a full refund of 8,120 rupees. Shall I go ahead?", said "yes please go ahead" |
| V10 (12:51) | get_booking | SB7K2P, sharma | 6E 451, cancelled | Gave PNR and surname |
| V10 | get_alternative_flights | SB7K2P | OPT-1 6E 453, OPT-2 6E 457, OPT-3 6E 455 | "yes please" |
| V10 | rebook_flight | SB7K2P, OPT-1 | 6E 453, 25 December, 06:10, seat 14C | "maybe" sent nothing. Asked again with flight, day and time, said "yes go ahead" |

### Latest metrics, 11 calls
MEASURED unless marked.

| Measure | V1-V4 | V9-V10 (final voice) |
|---|---|---|
| Silence the passenger hears, median / worst | 1.5 s / 7.2 s (54 waits) | 1.5 s / 3.2 s (13 waits) |
| Average length | 237 s | 112 s |
| Average cost | 14.4 cents | 7 cents |

- Bolna's processing per reply, all calls: median 0.39 s, 95th percentile 1.95 s, worst 2.38 s (97 replies). It leaves out the wait to decide the passenger has finished, and tool time.
- Average cost over 9 full calls: 11.1 cents, about 10 rupees at 90 rupees to the dollar (rate is an ASSUMPTION). V5 and V11 are left out.
- Writes: 6 of 6 came after a clear yes (V1, V2, V3, V8, V9, V10).
- By voice, 11 of 22 cases have been run: 10 passed on their latest run, T11 failed and its rerun is PENDING. T2 passed by text only. Not run: T4, T12, T13, T14, E2, E3, E5, E6, E7, E8.
- The calls differ in script and are few, so these are signs, not proof of an improvement.

Demo excerpt: `docs/demo-call.mp3`, the last 59 seconds of V10, one continuous cut. Mock booking, passenger played by Raghav.

V12 (`5f15f279-1924-402b-bebf-9ecf8ff861ca`, 13:08, 90.6 s, 7 cents, `agent_ended_call`), on the 12:54 version:
- T11 Insists on a human: **PASS**. Asked for a real person. It gave the reason, named customer support, said goodbye and triggered `end_call` with reason `user_wants_person`. It claimed no transfer. This replaces the V3 failure.
- Genuine passenger verified: **FAIL**. P was heard as B, so get_booking was sent SB7K2B. The passenger then said "S B, B for ball, seven, K, two, P, P for parrot". The agent counted B twice and sent SBB7K2P, seven characters, then sent it again.
- T3 limit of two lookups: **FAIL on this run** (it passed on V7). Three lookups were made, and the corrected PNR was not confirmed before the second.
- The booking system was right each time: 404 for both wrong PNRs. No booking details were shared and nothing was changed.

Standing after 12 calls, by voice: 11 of 22 cases run, 10 passed on their latest run. T3 is now the open failure. The cost figures above cover the first 9 full calls and leave V12 out.

V12 checks: the goodbye finished about 2 seconds before the recording ended. The only tools used were three get_booking lookups and end_call, so **no rebooking or refund was attempted**.

**Agent frozen, 23 December.** No changes after V12. The version is tagged `v4-frozen`.
