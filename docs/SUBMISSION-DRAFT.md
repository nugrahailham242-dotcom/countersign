# CounterSign — submission draft (22 Dec 2026, NOT submitted)

Target submit **30 Dec 2026**; deadline 1 Jan 2027 11:59 WIB. Entry is final
once submitted — kang approves the exact text + video before anything is sent.
Character counts are for the form limits seen on the hackathon page (≤1000).

## Project name
CounterSign

## One-line pitch
A two-way service-counter kiosk that lets a Deaf customer sign to staff in ASL
and lets staff reply in signed ASL plus captions — with a confirm-before-
consequence layer, so a recognition error never silently becomes a wrong
prescription, payment, or appointment.

## Short description (≤1000 chars)
At a pharmacy, clinic, or city counter, a missed sentence has real
consequences — and an interpreter is rarely there. CounterSign is a kiosk for
that exact moment. The customer signs to the camera; IRIS 5 turns the signing
into English with a confidence score. Before anything reaches staff, the
kiosk shows what it understood as a large confirm/correct choice, flagging
high-stakes requests (medication, money, appointments) and low-confidence
reads. Only a confirmed request goes to the staff side. Staff type a reply —
or tap a quick-reply phrase — and it is signed back as an ASL avatar video
with captions always on. The session ends with a printable summary and a
one-tap privacy clear that wipes the transcript and stops the camera. Huge
type, high contrast, visual-only alerts, keyboard/touch operation, and a
labelled demo mode make it usable at a real counter and testable by judges
with no camera.

## Which parts are new (≤1000 chars)
Everything in this prototype was built during the submission period
(16–30 Dec 2026): the kiosk UI, the server-side Sign-Speak API v1 proxy
(async translations + generations with polling, key never in the browser),
the intent layer (refill / appointment / payment / directions / emergency),
the confirm-before-consequence flow with confidence and high-stakes flags,
staff quick replies, the printable session summary, and the privacy clear.
No prior codebase was reused; the only third-party services are the
Sign-Speak API itself and standard web platform APIs.

## API integration (≤1000 chars)
Both directions of the Sign-Speak API v1 are used through a small Node server
so the API key stays server-side. Recognition: POST /v1/sign/translations
with model iris.5.view, the recorded/uploaded video as inline base64 with its
real mime type, and a counter-context hint; the server polls the async job
and returns timestamped segments plus whole-request confidence, which the UI
shows per line. Production: POST /v1/sign/generations with model slg.3.md and
avatar v2-subject-1 turns the staff reply into an ASL avatar MP4 shown with
captions. Verified end-to-end 16 and 22 Dec with a produce→recognize loop:
a refill sentence generated as avatar signing was recognized back near-exact
at 0.994 confidence; a second staff phrase was misread ("refill"→"vaccine",
0.51), which is exactly why confirmation is mandatory before staff act.

## Technical verification (≤1000 chars)
Public GitHub repo (link below) contains the full source: server.mjs (API v1
proxy, mock mode clearly labelled when no key is present), public/ kiosk UI,
README with architecture and run instructions, and docs/RULES-NOTES.md with
the verified API behaviour. The live link runs the same code; /api/health
reports whether it is in live or demo mode. API usage on the entrant account
(produce/recognize calls on 16 and 22 Dec) matches the loop tests described
in the README. No API key, credential, or personal video is in the repo.

## Links (fill at submit time)
- Working prototype link: _pending deploy (see docs/DEPLOY.md)_
- Demo video (≤3 min, YouTube/Vimeo unlisted): _pending recording/upload_
- Code repo (public): _pending publish approval_

## Product feedback (draft answers)
- What worked: async v1 jobs with polling were predictable; confidence is
  honest — the one misread we produced came back at 0.51, well below the
  0.994 of clean reads, so a threshold UI is trustworthy.
- What confused us: the portal key only works on /v1 paths while docs still
  show legacy unversioned endpoints (401); Billing showed $0.00 while quota
  (36,000 input-seconds) was active, so credit state was unclear at first.
- Wish list: per-segment confidence in v1 (today it is whole-request), and a
  documented webm mime path for browser MediaRecorder uploads.
