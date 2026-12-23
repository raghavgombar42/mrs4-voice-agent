# Decisions

| Decision | Why | What we gave up |
|---|---|---|
| Ask before reading out other flights | Gives a stressed passenger a turn after bad news, and avoids the model announcing a lookup it never makes (seen in practice) | One extra turn |
| Before verification, say only "an important update about your flight booking" | The pack asks for the reason for the call and for no data before verification. This does both | The caller does not hear "cancelled" straight away |
| Send only the surname | "Neha Sharma" returns 404, "Sharma" works (tested) | Nothing |
| Soft-errors header on every tool | Errors arrive as readable text, so each can have its own reply. Works on the live API, not mentioned in the pack | Relies on an extra Mesa feature |
| Neutral waiting lines for rebook and refund | "I am moving you to that flight now" sounds finished even when the flight is full | A little warmth |
| One successful change per call, but a full flight allows another try | After a 409 nothing was booked, so a different flight with a new yes is safe | Nothing |
| Unknown result blocks both rebook and refund | A retry could act twice, and a refund after a hidden rebooking would be both | The passenger must contact support |
| Speech recognition boosts only "IndiGo" and "PNR" | Boosting the test surnames would make our tests look better than real calls | Surnames may be misheard more often; the agent asks for spelling |
| Gemma 4, not GPT-4.1 mini | GPT-4.1 mini stops on Bolna on 31 Dec 2026. Gemma 4 made 6 of 6 correct tool calls in the practice build | Smaller model |
| Interrupt after 1 word, linear delay 500 ms | The practice agent talked over the caller and jumped in on pauses | A cough may stop it; slightly slower replies |
| Simulated handoff: say the reason, refer to customer support, end the call | Mesa's team said Transfer Call is not required, and Bolna's docs describe it only for phone and SIP calls. A false "I'm transferring you" would be worse than an honest referral | The passenger has to contact support themselves |
| End the call at once if the passenger is driving | Safety comes before finishing the task | That passenger must contact support later |
| A refund needs the flights read out first, even if the passenger opens with "refund me" | The pack allows a refund only after all options are declined. Looking flights up silently is not offering them | A slightly longer refund call |
| On a refund request, read the flights out without asking permission | Test chat C2 failed: the agent asked "may I show you", never showed them, and refunded | The passenger hears flights they may not want |
| The agent has a name, Shreya, and says it is an AI in its first sentence | A name is warmer. Saying it is an AI keeps trust, since it can rebook or refund | A slightly longer greeting |
| Two words to interrupt, not one | "Okay" was breaking the agent's sentences | A one-word interruption may be missed, except "stop" and "wait" |
| Spell sound-alike letters with words after a failed lookup | D was heard as B on two calls and locked out a real passenger | One extra turn, only after a miss |
| Simran voice, not Shreya | Bolna lists the Shreya voice under news. Sarvam describes Simran as rich and mature | Not yet compared by listeners |
| The passenger can speak over the goodbye and cancel the hang-up | On call V9 the agent hung up before the passenger could ask for a person. Bolna's docs list no fixed pause after a goodbye | Background speech could keep a call open, at most twice |
| Agent frozen on 23 December with a known PNR problem | On call V12 a misheard PNR led to three lookups. A late, untested change could have broken flows that pass | Some callers must repeat or spell their PNR |
| No knowledge base, Telegram, email or second language | The pack does not ask for them | Breadth |
| Public web-call page instead of Bolna's Share link | The Share link asked for a login in a private window | A small page to maintain |
