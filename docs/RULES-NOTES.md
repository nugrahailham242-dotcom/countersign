# IRIS 5 Hackathon — verified rules notes (checked 16 Dec 2026)

Sources: https://www.sign-speak.com/hackathon and https://www.sign-speak.com/hackathon/rules (fetched live 16 Dec 2026 ~19:21 WIB). API docs: https://app.theneo.io/sign-speak/sign-speak-api/welcome.md

## Dates
- Registration: 11–31 Dec 2026. Submission period / API access: 16 Dec 2026 08:00 ET → **31 Dec 2026 23:59 ET = 1 Jan 2027 11:59 WIB**.
- Judging 1–5 Jan 2027; winners on/about 6 Jan 2027 at CES. Potential winners emailed ~5 Jan; affidavit + forms due within **1 business day** — watch email that week.
- Entry is final once submitted; no edits (only broken-link/confidential fixes at sponsor discretion).

## Eligibility
- 18+ and age of majority where resident; solo or team (only Representative registers/submits/receives prize).
- Excluded residents: Brazil, Crimea, Cuba, Iran, North Korea, Russia. Indonesia is eligible. (One blog summary also mentioned Quebec; official rules page fetched does not list Quebec — irrelevant for kang.)
- One entry per person/team; each person on one team only.

## How to enter (4 free steps)
1. Register at sign-speak.com/hackathon with **name, email, country of residence**, accept Official Rules. → Kang must do this himself (personal data + terms acceptance).
2. Activate API access at client.sign-speak.com, accept Sign-Speak API terms. → Also kang, same email.
3. Build.
4. Submit via form on hackathon page before deadline.

## API credit — correction to earlier research
- Current rules + hackathon page: **$100 free API credit** per registered entrant, added first time they sign in to the API portal with the registered email; expires 12 months after added; unused stays; nothing charged when it runs out; continued use needs a paid plan the entrant chooses.
- Older blog/search snippets said "100 free minutes + $100 on submit". The live rules page fetched today says $100 credit on activation. Trust the live rules; confirm the balance in the portal after activation.

## Project + submission requirements
- Meaningful use of Sign-Speak API (IRIS 5 encouraged); working prototype; new or meaningful new functionality during submission period (say which parts are new; judges score only those).
- Own work; third-party material under its licenses; ASL video/personal data only with consent.
- Submit: project name, one-line pitch, description (what/problem/who), demo video ≤3 min public/unlisted YouTube or Vimeo (English or ASL, no unlicensed copyrighted material), a way for judges to try it free through judging period, short API-integration explanation, one technical verification (public/private repo, walkthrough, hosted demo, or build explanation checkable against API usage).
- Form fields seen on page: name, email, team name (optional), collaborators (optional), project name, short description (≤1000 chars), which parts are new (≤1000), working prototype link, demo video link, API integration (≤1000), technical verification (≤1000), code repo link (optional), product feedback questions.

## Judging (weights verified)
Impact on Deaf community 30% · Technical implementation 25% · Innovation/creativity 20% · Accessibility/UX 15% · Demonstration/presentation 10%. Ties broken by criterion order.

## Prizes / payout
- $5,000 / $1,500 / $1,000 cash (total $7,500), one prize per entry/person/team; sponsor may award fewer if <3 eligible.
- Paid USD by wire or sponsor-chosen method within 60 days of completed winner forms. Winner supplies tax forms (W-8BEN for non-US); taxes/fees/conversion on winner. CES attendance not required, travel not covered.
- IP stays with entrant; sponsor gets 3-year non-exclusive royalty-free license to project name/idea/description/screenshots (not source code, not face footage) for judging/promotion.

## Prohibited
Reverse-engineering/distilling models, training competing model on API/outputs, probing vulnerabilities, bypassing rate limits, sharing/selling/transferring API credentials. → API key stays server-side, never shared, never in repo/chat.

## API facts (docs)
- Recognition: `POST https://api.sign-speak.com/recognize-sign`, header `X-api-key`, JSON body `{payload: base64 video, request_class: BLOCKING|BATCH, model, single_recognition_mode, hint}`. BLOCKING may downgrade to BATCH after ~30s (202 + request_id).
- IRIS models: `iris.5.glimpse` (fastest) → `iris.5.glance` → `iris.5.view` → `iris.5.gaze` (most accurate); no extra cost during Dec 2026. Output: prediction regions with timestamps + log-confidence (exp() → 0–1). Best on conversational ASL at normal speed, landscape framing; weak on personal name signs.
- Production: `POST https://api.sign-speak.com/produce-sign`, body `{english | timestamped_english, request_class, model: v2_subj1|v2_subj2|v2_subj3|MALE|FEMALE, background}`; BLOCKING returns mp4 bytes, BATCH returns batch_id.
- Also available: speech-to-text, text-to-speech, WebRTC real-time, React SDK (@sign-speak/react-sdk). Keys managed at client.sign-speak.com; private keys server-side only.
- Hackathon page still says "API portal coming soon / Docs coming soon" in places, but rules link client.sign-speak.com and docs are live at app.theneo.io. Verify portal state after registration.

## Credit not applied — 16 Dec 2026 evening
- Kang registered + signed in to client.sign-speak.com; Billing showed Balance $0.00 (screenshot 19:26 WIB). Do NOT use "Add funds".
- Live rules re-verified 16 Dec evening: "$100 of free Sign-Speak API credit ... added the first time they sign in to the API portal with the email address they registered with." No promo code / manual claim / submit-first step in live rules. (Search-index copies of an older rules version said 100 free minutes + $100 after submitting; live page no longer says that — if support replies with the older scheme, that explains a $0 balance and the free minutes would be quota, not balance.)
- Checks for kang: portal email exactly matches hackathon registration email; API terms accepted in portal; look for API Keys / Usage / quota pages (free minutes may show as quota); check inbox/spam for activation/verification email; sign out/in once and re-check Billing.
- Support (official rules + docs): management@sign-speak.com, also ryan@sign-speak.com. Draft ready in parent report; kang sends it himself.
- Build continues in mock mode meanwhile; deadline 1 Jan 2027 11:59 WIB, target submit 30 Dec — no deadline risk yet, but real-API integration testing is blocked until credit/quota is confirmed.

## API key verified on v1 — 16 Dec 2026 night
- Kang created a Secret key in the portal (keys are issued for `api.sign-speak.com/v1`) and stored it in Secure Vault as connector `custom.sign-speak` (host `api.sign-speak.com`, header `X-API-Key`). Raw key never in chat/repo.
- Legacy unversioned `POST /produce-sign` with this key: **401 `{"code":"unauthorized","message":"invalid API key"}`**. Do not use legacy paths with this key.
- API v1 (OpenAPI at `GET /v1/openapi.json`): async `POST /v1/sign/translations` (model `iris.5.view`, input inline base64 `data` + `mime_type`, or `url`/`file_id`, optional `hint`) and `POST /v1/sign/generations` (model `slg.3.md`, input `{text}`, avatar `v2-subject-1`); poll `GET /v1/sign/translations/{id}` / `.../generations/{id}`. Also `GET /v1/models`, `/v1/avatars`, `/v1/usage?start_time=...`.
- Key accepted on v1 despite Billing $0.00: usage quota `input_seconds` limit 36,000s rolling 30d. So access/quota is proven; whether the $100 hackathon credit is the source is not proven by the balance display. Support email about the $0 balance is still worth sending, but build is no longer blocked.
- Loop proof 16 Dec night: generation "Hello, I need to refill my prescription for blood pressure medicine." (4.575s) → recognition `iris.5.view` returned "Hello, I need to refill my prescription for blood pressure medication." confidence 0.994. Total test usage 11.741 input-seconds, 0.242 credits, 6 requests. A 0.325s "Hello." clip recognized as empty text — demo clips must be full sentences.
- CounterSign server now proxies v1 (env key at deploy, or `SIGN_SPEAK_VIA_HELPER=1` locally through the connector helper); mock mode remains labelled fallback.
