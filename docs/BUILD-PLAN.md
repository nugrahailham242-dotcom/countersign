# CounterSign — build plan (16 Dec 2026 → deadline 1 Jan 2027 11:59 WIB)

## Status tonight (16 Dec)
- Rules + API docs verified live; notes in docs/RULES-NOTES.md.
- Scaffold working in mock mode: server proxy (key from env only), kiosk UI, intent + confirm layer, staff reply, receipt, privacy clear. Smoke-tested: health/recognize/produce/index all respond.
- Blocked on: kang registration + API activation (his name/email/country + terms acceptance). No API key exists yet; when issued it goes to Secure Vault, never chat/repo.

## Kang's one step tonight
1. Open https://www.sign-speak.com/hackathon → Register: name **Ilham Nugraha**, his own email, country **Indonesia**, accept Official Rules.
2. Then open https://client.sign-speak.com, sign in with the same email, accept API terms, confirm $100 credit, create/copy API key into Secure Vault flow (parent agent to arrange capture; never paste in chat).
3. Tell Janu "udah daftar" — build switches to real API same day.

## Build schedule (Muse, no PC needed from kang)
- **17–19 Dec:** Real-API integration once key lands: test recognize-sign with avatar-generated sample video (produce → recognize loop, no human footage needed), tune model choice (iris.5.view default; gaze for accuracy pass), BATCH polling fallback, error/empty states, confidence thresholds.
- **20–22 Dec:** Deploy live link (free, stays up through 5 Jan judging), public GitHub repo, accessibility pass (keyboard-only flow, contrast, reduced motion, captions), judge demo path with sample video upload.
- **23–27 Dec:** Polish story: pharmacy refill scenario end-to-end, receipt print view, staff quick-reply phrases, privacy clear verification. Record demo video script (≤3 min, English captions, no copyrighted material); kang uploads to his YouTube unlisted (or approves upload route).
- **28–30 Dec:** Submission text drafted (pitch, description ≤1000 chars, what's new, API integration, technical verification, feedback), final live-link + repo check, dry-run form fill. Submit target **30 Dec**, one day before deadline — entry is final, no last-minute edits.
- **31 Dec–1 Jan 11:59 WIB:** Buffer only. Confirm submission receipt.
- **5–6 Jan:** Watch email for potential-winner notice; affidavit due within 1 business day if selected. W-8BEN + wire details only if asked.

## Risks / unknowns
- API portal/docs "coming soon" labels on hackathon page vs live docs — verify portal + credit balance right after registration.
- Recognition quality on non-native/demo signing: mitigate with avatar-generated test input, hint parameter, confirm layer, and honest confidence display. Never claim accuracy we did not measure.
- Live hosting must stay free and up through 5 Jan; pick a no-cost host and verify the link from outside before submitting.
- Demo video needs kang's YouTube upload step; schedule it before 30 Dec, not deadline day.
- Credit is $100 per live rules (older snippets said 100 minutes + $100 on submit) — confirm in portal; budget test calls accordingly.

## Update 16 Dec night — real API connected
- Kang registered, activated portal, created Secret API key, stored in Secure Vault (`custom.sign-speak`). Billing still shows $0.00, but the key works on API v1 and usage shows a 36,000 input-second rolling quota. Support email draft remains optional for the $100 credit display; build is unblocked.
- Legacy endpoints reject this key (401 invalid API key). CounterSign server + connector helper now use async v1 translations/generations with polling. Produce→recognize loop verified near-exact at 0.994 confidence.
- Next: 17–19 Dec tune recognition on longer demo clips, error/empty states, confidence thresholds; then deploy live link (env key injection) 20–22 Dec as planned.

## Update 22 Dec — polish + deploy-ready, live loop re-verified
- Registration + API activation already done 16 Dec (key in Secure Vault); re-verified 22 Dec: usage 200, quota 18.716/36,000 input-seconds after today's tests, iris.5.* models active. No reminder needed.
- Real API through CounterSign server (helper mode): produce "Your refill will be ready in fifteen minutes. Please wait here." (3.475s) → recognize misread "refill" as "vaccine", confidence 0.512. Confirm-before-consequence layer is load-bearing; demo input must use the proven refill sentence (0.994).
- Polish shipped locally: staff quick-reply phrases, print summary view, privacy clear without reload (stops camera), camera/network error states, real mime_type passthrough (webm recordings no longer mislabelled mp4; helper gained --mime), body/text size limits, honest demo-mode labelling.
- Deploy-ready: package.json, .gitignore, render.yaml (free tier, key via dashboard env only). Submission draft (all ≤1000-char fields verified) in docs/SUBMISSION-DRAFT.md; demo script in docs/DEMO-SCRIPT.md; blockers/steps in docs/DEPLOY.md.
- Still missing: live link + public repo (need kang approval to publish under his accounts + kang pasting env key into host dashboard — Muse cannot extract it from Secure Vault), demo video record/upload, final submit approval. Target submit 30 Dec unchanged.
- Demo sentence bench 22 Dec (produce→recognize, iris.5.view): refill/blood-pressure 0.994 near-exact; appointment tomorrow morning 0.994 exact; medicine cost 0.994 near-exact. Use these as demo inputs.
