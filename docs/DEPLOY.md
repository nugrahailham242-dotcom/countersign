# Deploy + repo — what's ready, what needs kang (22 Dec 2026)

## Ready now (no spend)
- `render.yaml` blueprint: free Render web service, `node server.mjs`,
  health check `/api/health`, `SIGN_SPEAK_API_KEY` marked `sync: false`
  (value set in dashboard, never in repo).
- `package.json` start script, `.gitignore` covers `.env*` and video files.
- Repo contents verified secret-free 22 Dec (no key/token strings; the key
  lives only in Secure Vault `custom.sign-speak`).

## The one hard constraint
A live link with **real** IRIS 5 needs the API key in the host's environment.
Muse cannot extract the raw key from Secure Vault, and must not. So either:
1. **Kang pastes the key himself** into the host dashboard env var
   (`SIGN_SPEAK_API_KEY`) — one step on his device, key never in chat; or
2. Deploy in demo mode (labelled sample flow) and let the demo video +
   repo carry the real-API proof. Weaker for judges.

Option 1 is strongly preferred. Free tier must stay up through judging
(5 Jan 2027); note free hosts may sleep — first judge load can be slow,
which the UI's "can take up to a minute" copy already covers.

## Steps needing kang's approval (posting under his accounts)
1. Publish public GitHub repo `countersign` under nugrahailham242-dotcom.
2. Create the free host account/service (or approve Muse driving it in the
   browser with secure login) and paste the env key (option 1 above).
3. Upload demo video unlisted to his YouTube.
4. Approve final submission text + submit (target 30 Dec).

Nothing above has been done yet — no repo published, no deploy, no submit.
