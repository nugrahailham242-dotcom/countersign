// CounterSign server — static files + Sign-Speak API v1 proxy.
// Verified 16 Dec 2026: the hackathon key works on https://api.sign-speak.com/v1
// with X-API-Key (async sign/translations + sign/generations). The legacy
// unversioned /recognize-sign and /produce-sign reject this key (401).
// Key sources, in order:
//   1. SIGN_SPEAK_API_KEY env (deploy-time injection, never in repo/browser)
//   2. SIGN_SPEAK_VIA_HELPER=1 — local dev through the Muse connector helper
//      (credential stays in Secure Vault, surrogate exchange only)
// Without either, runs in clearly-labelled mock mode.
import { createServer } from 'node:http';
import { readFile, writeFile, mkdtemp } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), 'public');
const PORT = process.env.PORT || 8787;
const API_KEY = process.env.SIGN_SPEAK_API_KEY || '';
const VIA_HELPER = process.env.SIGN_SPEAK_VIA_HELPER === '1';
const HELPER = process.env.SIGN_SPEAK_HELPER ||
  `${process.env.HOME}/workspace/custom-connectors/custom.sign-speak/bin/signspeak_api.py`;
const API_BASE = 'https://api.sign-speak.com/v1';
const MOCK = !API_KEY && !VIA_HELPER;
const MODE = API_KEY ? 'env-key' : VIA_HELPER ? 'connector-helper' : 'mock';

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) });
  res.end(body);
}

const MAX_BODY_BYTES = 30 * 1024 * 1024; // ~22 MB video as base64

async function readJson(req) {
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > MAX_BODY_BYTES) throw new Error('body too large');
    chunks.push(c);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function apiV1(method, path, payload) {
  const r = await fetch(`${API_BASE}/${path}`, {
    method,
    headers: { 'X-API-Key': API_KEY, 'Content-Type': 'application/json' },
    body: payload ? JSON.stringify(payload) : undefined,
  });
  return { status: r.status, data: await r.json().catch(() => ({})) };
}

async function pollJob(kind, id) {
  for (let i = 0; i < 36; i++) {
    const out = await apiV1('GET', `sign/${kind}/${id}`);
    if (out.status >= 300 || ['completed', 'failed', 'cancelled'].includes(out.data.status)) return out;
    await sleep(5000);
  }
  return { status: 202, data: { id, status: 'still_running' } };
}

function runHelper(args) {
  return new Promise((resolve) => {
    execFile('python3', [HELPER, ...args], { timeout: 240000 }, (err, stdout) => {
      try { resolve(JSON.parse(stdout)); }
      catch { resolve({ http_status: 502, result: { error: String(err || 'helper failed') } }); }
    });
  });
}

// Normalise v1 translation to the UI's prediction regions.
function normalizeTranslation(t) {
  const segments = (t.segments || []).map((s) => ({
    text: s.text || '',
    timestamp_start_sec: s.start ?? null,
    timestamp_end_sec: s.end ?? null,
    // UI expects log-confidence; v1 confidence is whole-request 0-1.
    confidence: typeof t.confidence === 'number' && t.confidence > 0 ? Math.log(t.confidence) : null,
  })).filter((s) => s.text);
  if (!segments.length && t.text) {
    segments.push({ text: t.text, timestamp_start_sec: null, timestamp_end_sec: null,
      confidence: typeof t.confidence === 'number' && t.confidence > 0 ? Math.log(t.confidence) : null });
  }
  return { prediction: [segments], text: t.text ?? '', confidence: t.confidence ?? null,
           status: t.status, usage: t.usage ?? null, error: t.error ?? null };
}

const MOCK_RECOGNITION = {
  mock: true,
  prediction: [[
    { text: 'Hello, I need to refill my prescription.', timestamp_start_sec: 0.4, timestamp_end_sec: 3.1, confidence: Math.log(0.91) },
    { text: 'It is for blood pressure medicine.', timestamp_start_sec: 3.4, timestamp_end_sec: 5.8, confidence: Math.log(0.74) },
  ]],
};

async function recognize(body) {
  if (MOCK || body.payload === 'demo') return { status: 200, data: MOCK_RECOGNITION };
  if (VIA_HELPER) {
    const dir = await mkdtemp(join(tmpdir(), 'countersign-'));
    const file = join(dir, 'input.mp4');
    await writeFile(file, Buffer.from(body.payload, 'base64'));
    const out = await runHelper(['recognize', '--video', file, '--model', body.model || 'iris.5.view',
                                 '--mime', body.mime_type || 'video/mp4']);
    if (out.http_status >= 300) return { status: out.http_status, data: out.result };
    return { status: 200, data: normalizeTranslation(out.result) };
  }
  const created = await apiV1('POST', 'sign/translations', {
    model: body.model || 'iris.5.view',
    input: { data: body.payload, mime_type: body.mime_type || 'video/mp4' },
    hint: body.hint || 'Customer at a pharmacy or service counter.',
  });
  if (created.status >= 300 || !created.data.id) return created;
  const done = await pollJob('translations', created.data.id);
  if (done.status >= 300) return done;
  return { status: 200, data: normalizeTranslation(done.data) };
}

async function produce(body) {
  if (MOCK) return { status: 200, data: { mock: true, english: body.english, note: 'Avatar video appears here once the API key is active.' } };
  let gen;
  if (VIA_HELPER) {
    const out = await runHelper(['produce', '--english', body.english]);
    if (out.http_status >= 300) return { status: out.http_status, data: out.result };
    gen = out.result;
  } else {
    const created = await apiV1('POST', 'sign/generations', {
      model: body.model || 'slg.3.md',
      input: { text: body.english },
      avatar: body.avatar || 'v2-subject-1',
    });
    if (created.status >= 300 || !created.data.id) return created;
    const done = await pollJob('generations', created.data.id);
    if (done.status >= 300) return done;
    gen = done.data;
  }
  if (gen.status === 'completed' && gen.output?.url) {
    return { status: 200, data: { videoUrl: gen.output.url, duration_sec: gen.output.duration_sec ?? null,
                                  segments: gen.segments || [], usage: gen.usage ?? null } };
  }
  return { status: 502, data: { error: 'generation not completed', generation_status: gen.status, detail: gen.error ?? null } };
}

async function handleApi(req, res, url) {
  const body = await readJson(req).catch(() => null);
  if (!body) return sendJson(res, 400, { error: 'invalid JSON body' });
  try {
    if (url.pathname === '/api/recognize') {
      if (!body.payload) return sendJson(res, 400, { error: 'payload (base64 video) required' });
      const out = await recognize(body);
      return sendJson(res, out.status, out.data);
    }
    if (url.pathname === '/api/produce') {
      if (!body.english || typeof body.english !== 'string') return sendJson(res, 400, { error: 'english text required' });
      if (body.english.length > 500) return sendJson(res, 400, { error: 'english text too long (max 500 chars)' });
      const out = await produce(body);
      return sendJson(res, out.status, out.data);
    }
  } catch (err) {
    return sendJson(res, 502, { error: 'upstream failure', detail: String(err?.message || err) });
  }
  return sendJson(res, 404, { error: 'unknown endpoint' });
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  try {
    if (url.pathname === '/api/health') return sendJson(res, 200, { ok: true, mock: MOCK, mode: MODE, api: 'v1' });
    if (url.pathname.startsWith('/api/') && req.method === 'POST') return await handleApi(req, res, url);
    const rel = url.pathname === '/' ? 'index.html' : normalize(url.pathname).replace(/^\/+/, '');
    const file = join(ROOT, rel);
    if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
    const data = await readFile(file);
    res.writeHead(200, { 'Content-Type': MIME[extname(file)] || 'application/octet-stream' });
    res.end(data);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('not found');
  }
});

server.listen(PORT, () => console.log(`CounterSign on http://localhost:${PORT} (${MODE} mode, Sign-Speak API v1)`));
