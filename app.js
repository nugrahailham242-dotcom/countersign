'use strict';
const $ = (id) => document.getElementById(id);
const receipt = [];
let stream = null, recorder = null, chunks = [], pendingIntent = null;

const INTENTS = [
  { id: 'emergency', label: 'Emergency help', highStakes: true, re: /\b(emergency|help me|pain|hurt|bleeding|allergic|allergy)\b/i },
  { id: 'refill', label: 'Prescription refill', highStakes: true, re: /\b(refill|prescription|medicine|medication|pharmacy)\b/i },
  { id: 'appointment', label: 'Appointment', highStakes: true, re: /\b(appointment|schedule|book|doctor|visit)\b/i },
  { id: 'payment', label: 'Payment / price', highStakes: true, re: /\b(pay|price|cost|bill|card|cash|dollars?)\b/i },
  { id: 'directions', label: 'Directions', highStakes: false, re: /\b(where|bathroom|exit|floor|room|directions?)\b/i },
];

function addReceipt(who, text) {
  if (!receipt.length) $('receipt').innerHTML = '';
  receipt.push({ who, text });
  const li = document.createElement('li');
  li.textContent = `${who}: ${text}`;
  $('receipt').appendChild(li);
}

function regionsFrom(data) {
  const pred = data?.prediction;
  const flat = Array.isArray(pred?.[0]) ? pred[0] : (Array.isArray(pred) ? pred : []);
  return flat.map((r) => ({
    text: r.text || r.prediction || '',
    conf: typeof r.confidence === 'number' ? Math.exp(r.confidence) : null,
  })).filter((r) => r.text);
}

function showTranscript(regions, mock) {
  const box = $('transcript');
  box.innerHTML = '';
  if (mock) box.innerHTML = '<p class="mock-note">Demo mode — this is a labelled sample, not a real recognition. Live IRIS 5 results appear when the server runs with the API key.</p>';
  for (const r of regions) {
    const p = document.createElement('p');
    p.className = 'line';
    p.textContent = r.text;
    if (r.conf !== null) {
      const s = document.createElement('span');
      s.className = 'conf' + (r.conf < 0.8 ? ' low' : '');
      s.textContent = ` ${Math.round(r.conf * 100)}% sure`;
      p.appendChild(s);
    }
    box.appendChild(p);
  }
  const full = regions.map((r) => r.text).join(' ');
  const minConf = Math.min(...regions.map((r) => r.conf ?? 1));
  const intent = INTENTS.find((i) => i.re.test(full)) || { id: 'general', label: 'General request', highStakes: false };
  pendingIntent = { ...intent, text: full, minConf };
  $('intentText').textContent = `${intent.label} — “${full}”` +
    (intent.highStakes ? '  (high-stakes: confirmation required)' : '') +
    (minConf < 0.8 ? '  (we are not fully sure — please check)' : '');
  $('intentBox').hidden = false;
  $('confirmBtn').focus();
}

const DEMO_RECOGNITION = { mock: true, prediction: [[
  { text: 'Hello, I need to refill my prescription.', confidence: Math.log(0.91) },
  { text: 'It is for blood pressure medicine.', confidence: Math.log(0.74) },
]] };

async function recognize(base64, mimeType) {
  $('transcript').innerHTML = '<p class="line">Reading your signing… this can take up to a minute.</p>';
  $('intentBox').hidden = true;
  let r, data;
  try {
    r = await fetch('/api/recognize', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ payload: base64, mime_type: mimeType || 'video/mp4' }),
    });
    data = await r.json().catch(() => ({}));
  } catch { data = DEMO_RECOGNITION; r = { ok: true }; }
  if (!r.ok) { data = DEMO_RECOGNITION; }
  const regions = regionsFrom(data);
  if (!regions.length) {
    $('transcript').innerHTML = '<p class="line">We could not read that signing yet. Please sign a full sentence, a little slower, facing the camera.</p>';
    return;
  }
  showTranscript(regions, data.mock);
}

function blobToBase64(blob) {
  return new Promise((resolve) => {
    const fr = new FileReader();
    fr.onload = () => resolve(String(fr.result).split(',')[1]);
    fr.readAsDataURL(blob);
  });
}

$('camBtn').onclick = async () => {
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
  } catch {
    $('transcript').innerHTML = '<p class="line">Camera is blocked or unavailable. You can upload a video instead, or try the demo flow.</p>';
    return;
  }
  $('preview').srcObject = stream;
  $('recBtn').disabled = false;
  $('camBtn').disabled = true;
  $('recBtn').focus();
};

$('recBtn').onclick = () => {
  if (recorder?.state === 'recording') { recorder.stop(); $('recBtn').textContent = '● Record signing'; return; }
  chunks = [];
  recorder = new MediaRecorder(stream);
  recorder.ondataavailable = (e) => chunks.push(e.data);
  recorder.onstop = async () => {
    const blob = new Blob(chunks, { type: recorder.mimeType });
    recognize(await blobToBase64(blob), (recorder.mimeType || 'video/webm').split(';')[0]);
  };
  recorder.start();
  $('recBtn').textContent = '■ Stop and send';
};

$('fileInput').onchange = async (e) => {
  const f = e.target.files[0];
  if (f) recognize(await blobToBase64(f), f.type || 'video/mp4');
};

$('demoBtn').onclick = () => recognize('demo');

$('confirmBtn').onclick = () => {
  if (!pendingIntent) return;
  const inbox = $('staffInbox');
  inbox.innerHTML = '';
  const p = document.createElement('p');
  p.className = 'confirmed';
  p.textContent = `✓ Confirmed by customer — ${pendingIntent.label}: “${pendingIntent.text}”`;
  inbox.appendChild(p);
  addReceipt('Customer (signed, confirmed)', pendingIntent.text);
  $('intentBox').hidden = true;
  pendingIntent = null;
};

$('correctBtn').onclick = () => { $('intentBox').hidden = true; pendingIntent = null; $('recBtn').focus(); };

const QUICK_REPLIES = [
  'Your refill will be ready in fifteen minutes.',
  'Please show me your prescription or ID card.',
  'Your appointment is confirmed for tomorrow at ten in the morning.',
  'The total is twelve dollars. You can pay by card or cash.',
  'Please wait here. We will call your number on the screen.',
  'I am sorry, that medicine is out of stock today.',
];
for (const phrase of QUICK_REPLIES) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'chip';
  b.textContent = phrase;
  b.onclick = () => { $('replyText').value = phrase; $('replyBtn').focus(); };
  $('quickReplies').appendChild(b);
}

$('replyBtn').onclick = async () => {
  const text = $('replyText').value.trim();
  if (!text) { $('avatarCaption').textContent = 'Type a reply first, or pick a quick reply above.'; return; }
  $('replyBtn').disabled = true;
  $('avatarCaption').textContent = 'Signing your reply… this can take up to a minute.';
  try {
    const r = await fetch('/api/produce', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ english: text }),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) data = { mock: true, english: text };
    if (data.videoUrl || data.videoBase64) {
      $('avatarVideo').src = data.videoUrl || `data:video/mp4;base64,${data.videoBase64}`;
      $('avatarVideo').play().catch(() => {});
    }
    $('avatarCaption').textContent = text + (data.mock ? '  (demo mode — live avatar video appears when the server has the API key)' : '');
    addReceipt('Staff (signed back)', text);
  } catch {
    $('avatarCaption').textContent = text + '  (demo mode — live avatar video appears when the server has the API key)';
    addReceipt('Staff (signed back)', text);
  } finally {
    $('replyBtn').disabled = false;
  }
};

$('printBtn').onclick = () => window.print();

$('clearBtn').onclick = () => {
  // Privacy clear without reload: stop camera, wipe transcript/receipt/reply.
  if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; }
  $('preview').srcObject = null;
  $('camBtn').disabled = false;
  $('recBtn').disabled = true;
  $('transcript').innerHTML = '';
  $('intentBox').hidden = true;
  pendingIntent = null;
  $('staffInbox').innerHTML = '<p class="empty">Confirmed customer requests appear here.</p>';
  $('replyText').value = '';
  $('avatarVideo').removeAttribute('src');
  $('avatarVideo').load();
  $('avatarCaption').textContent = '';
  receipt.length = 0;
  $('receipt').innerHTML = '<li class="empty">Cleared. Nothing from the last session is kept on this page.</li>';
};

fetch('/api/health').then((r) => r.json()).then((h) => {
  $('mode').textContent = h.mock ? 'Demo mode — sample recognition is clearly labelled. Live IRIS 5 runs when the server has the API key.' : 'Live mode — IRIS 5 connected.';
}).catch(() => { $('mode').textContent = 'Demo mode — sample recognition is clearly labelled. Live IRIS 5 runs when the server has the API key (see repo + demo video).'; });
