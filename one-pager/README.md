# IndiGo flight rebooking voice agent: one page

**What it does.** Calls a passenger whose flight is cancelled, checks PNR and surname, offers flights with free seats, then rebooks or refunds during the call after a clear yes. If it cannot help, it gives the reason, refers them to customer support and ends the call.

**Built with.** Bolna, Deepgram nova-3 (hearing), Gemma 4 26B (thinking), Sarvam bulbul v3 (speaking), and four tools on Mesa's sandbox airline API: get_booking, get_alternative_flights, rebook_flight, refund_booking.

| Try it | |
|---|---|
| Call page | https://raghavgombar42.github.io/mrs4-voice-agent/ |
| Demo recording | https://raghavgombar42.github.io/mrs4-voice-agent/docs/demo-call.mp3 |
| Agent ID | `512c0618-5e2c-47cb-ac47-46bd8a01c905` |

**Results, MEASURED on 23 December 2026**
- 11 of 22 cases run by voice, 10 passed on their latest run. 10 cases have not been run, and 1 ran by text only.
- 6 of 6 booking changes came after a clear yes.
- Final voice, two calls (V9, V10): silence before a reply, median 1.5 s, worst 3.2 s. 7 cents a call.

**Known limits**
- PNR letters can be misheard (B, D and P). On V12 this stopped a real passenger being verified, and it made three lookups instead of two.
- English only, web calls only, mock data. No live transfer to a person.

**In this folder:** [prompt](prompt.md), [tool JSON](tools.json) with keys replaced by placeholders, and the [test log](test-log.md). They are copies of the files in `agent/` and `evals/`.

Student case study by Raghav Gombar, Mesa School of Business. Not affiliated with or endorsed by IndiGo.
