# CounterSign — IRIS 5 Hackathon prototype

**One-line pitch:** A two-way service-counter kiosk that lets a Deaf customer sign to staff in ASL and lets staff reply in signed ASL plus captions — with a confirm-before-consequence safety layer, so a recognition error never silently becomes a wrong prescription, payment, or appointment.

## Why this concept (mapped to judging criteria)

| Criterion | Weight | How CounterSign answers it |
|---|---:|---|
| Meaningful impact on the Deaf community | 30% | Pharmacies, clinics and city counters are where a missed sentence has real consequences and where interpreters are rarely present. CounterSign targets that exact moment, not generic chat. |
| Technical implementation | 25% | Uses both directions of the Sign-Speak API: IRIS 5 `recognize-sign` (ASL → English, caption regions + confidence) and `produce-sign` (English → ASL avatar video). Server-side proxy keeps the API key off the client. |
| Innovation and creativity | 20% | "Confirm before consequence": low-confidence or high-stakes phrases (medication, money, dates) are never acted on directly — the kiosk shows the understood intent as large confirm/correct chips and only proceeds after the customer confirms. Structured intent cards (refill, appointment, pay, directions) turn free signing into a completable task. |
| Accessibility and UX | 15% | Built for the counter: huge type, high contrast, visual-only alerts (no audio cues), keyboard/touch operable, captions always on, plain-language staff side, privacy mode that clears the transcript. |
| Demonstration | 10% | One 3-minute story: refill request signed → recognized with confidence → confirm chip → staff reply typed → avatar signs it back with captions → printed-style summary receipt. |

## Architecture

```
Browser kiosk (public/)                Node server (server.mjs)
┌────────────────────────┐   POST      ┌──────────────────────────┐
│ Camera record / upload │ ──────────▶ │ /api/recognize           │──▶ api.sign-speak.com/recognize-sign
│ Staff reply box        │ ──────────▶ │ /api/produce             │──▶ api.sign-speak.com/produce-sign
│ Intent + confirm chips │             │ v1 async + polling       │
│ Transcript + receipt   │             │ mock mode without key    │
└────────────────────────┘             └──────────────────────────┘
```

- `SIGN_SPEAK_API_KEY` is read from the server environment only. It is never sent to the browser, never committed, and never printed. For the hackathon the key must live in the Secure Vault and be injected at run/deploy time.
- Without a key the server runs in **mock mode** with clearly-labelled sample responses, so the UX can be built and demoed before API activation. Mock responses are marked `mock: true` in the UI.

## MVP (must ship)

1. Record from camera (or upload a video file) → send to `/api/recognize` → show English transcript with per-sentence caption regions and confidence.
2. Intent detection over the transcript (refill / appointment / payment / directions / emergency) with confirm/correct chips; nothing is "sent to staff" until confirmed.
3. Staff reply box → `/api/produce` → ASL avatar video + caption text side by side.
4. Session summary receipt + one-tap privacy clear.
5. Judge-friendly demo mode: sample flow that works with no camera and no key (mock), plus real API path when the key is present.

## Stretch

- WebRTC live recognition (IRIS continuous mode) instead of record-then-send.
- Speech-to-text for the staff side so staff can just talk.
- Multilingual staff captions; appointment form auto-fill from confirmed intents.
- Feedback loop: customer correction sent via Sign-Speak feedback endpoint.

## Run locally

```bash
node server.mjs            # mock mode, http://localhost:8787
SIGN_SPEAK_VIA_HELPER=1 node server.mjs  # real API v1 via Muse connector helper (local dev)
SIGN_SPEAK_API_KEY=... node server.mjs   # real API v1 at deploy (key via Secure Vault injection only)
```

## Submission checklist (from official rules)

- [x] Registered (name/email/country + accept rules) — done by kang 16 Dec
- [x] API access activated, key in Secure Vault, v1 loop verified 16 Dec (Billing balance still $0.00, quota 36,000 input-seconds; $100 credit display unconfirmed)
- [ ] Live link free for judges through 5 Jan 2027
- [ ] Demo video ≤3 min, public/unlisted YouTube or Vimeo, English or ASL
- [ ] Project name, one-line pitch, description, what's new, API integration explanation
- [ ] Technical verification: public repo link
- [ ] Submit before **1 Jan 2027 11:59 WIB** (31 Dec 2026 23:59 ET) — entry is final once submitted
