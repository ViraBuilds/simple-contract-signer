/* ============================================================
   Simple Contract Signer — app.js
   Plain JavaScript, no dependencies, no build step.
   All data stays in the browser (localStorage + URL hash links).
   ============================================================ */
'use strict';

/* ------------------------------------------------------------
   Constants & templates
   ------------------------------------------------------------ */

var STORAGE_KEY = 'simple-contract-signer:v1';

var TEMPLATES = {
  freelance: {
    label: 'Freelance Service Agreement',
    terms: [
      'This Freelance Service Agreement ("Agreement") is made between {{partyA}} ("Service Provider") and {{partyB}} ("Client").',
      '1. Services. The Service Provider will perform the following work: {{scope}}.',
      '2. Schedule. Work will begin on {{start}} and will be delivered no later than {{end}}, unless both parties agree in writing to a new schedule.',
      '3. Fees and payment. The Client will pay a total fee of {{amountCurrency}} for the services described above. Payment is due within 14 days of the delivery date, unless the parties agree otherwise in writing.',
      '4. Revisions. The fee includes up to two rounds of reasonable revisions. Additional revisions or new scope will be quoted separately and confirmed in writing before the work continues.',
      '5. Intellectual property. On full payment, the Service Provider grants the Client the finished deliverables described above. The Service Provider keeps the right to show the work in a portfolio.',
      '6. Cancellation. Either party may end this Agreement with written notice. The Client will pay for all work completed up to the cancellation date.',
      '7. Independence. The Service Provider is an independent contractor, not an employee, partner or agent of the Client.',
      '8. General. This Agreement is the entire agreement between the parties about the work above, and any changes to it must be made in writing and signed by both parties.'
    ].join('\n\n')
  },
  nda: {
    label: 'Simple NDA',
    terms: [
      'This Non-Disclosure Agreement ("Agreement") is made between {{partyA}} ("Disclosing Party") and {{partyB}} ("Receiving Party").',
      '1. Confidential information. "Confidential Information" means any non-public business, technical, financial, product, customer or personal information that the Disclosing Party shares with the Receiving Party, in any form, and that is marked as confidential or that a reasonable person would understand to be confidential.',
      '2. Purpose. The Receiving Party will receive Confidential Information only in order to evaluate or carry out the following: {{scope}}.',
      '3. Obligations. The Receiving Party will (a) use Confidential Information only for the purpose above, (b) not share it with anyone else without written permission, except people who genuinely need it and who agree to keep it confidential, and (c) protect it with at least reasonable care.',
      '4. Exclusions. These duties do not apply to information that is or becomes public through no fault of the Receiving Party, that the Receiving Party already knew without a duty of confidentiality, that was independently developed, or that was lawfully received from someone else.',
      '5. Time period. These duties last for 2 years from the date Confidential Information is first shared, unless the parties agree otherwise in writing.',
      '6. No license and no obligation. Sharing Confidential Information does not grant any license or transfer any ownership, and does not require either party to enter into any further deal.',
      '7. General. This Agreement is the entire understanding between the parties on this subject, and any changes to it must be made in writing and signed by both parties.'
    ].join('\n\n')
  },
  design: {
    label: 'Website / Design Service Agreement',
    terms: [
      'This Website & Design Service Agreement ("Agreement") is made between {{partyA}} ("Designer") and {{partyB}} ("Client").',
      '1. Project. The Designer will create the following for the Client: {{scope}}.',
      '2. Materials. The Client will supply text, images, brand assets and access needed for the project, and confirms it has the right to use them. The Designer will flag anything that looks unclear before using it.',
      '3. Schedule. Work will begin on {{start}}, and final files will be delivered by {{end}}, unless both parties agree in writing to a new schedule. Delays caused by missing Client materials will move the delivery date accordingly.',
      '4. Fees and payment. The Client will pay a total fee of {{amountCurrency}}. Payment is due as follows: [e.g. 50% upfront, 50% on delivery — edit this line to match your deal].',
      '5. Revisions. The fee includes up to two rounds of consolidated revisions per deliverable. Extra revisions or new features will be quoted separately and confirmed in writing.',
      '6. Ownership and license. On full payment, the Client owns the final approved deliverables. The Designer keeps preliminary drafts that were not delivered to the Client, and may show the finished work in a portfolio unless the Client asks otherwise in writing.',
      '7. Hosting, domains and third-party services. Third-party services (hosting, domains, fonts, plugins) are billed to and owned by the Client. The Designer is not responsible for third-party outages or price changes.',
      '8. Cancellation. Either party may end this Agreement with written notice. The Client will pay for work completed and expenses incurred up to the cancellation date.',
      '9. General. This Agreement is the entire agreement about this project, and any changes to it must be made in writing and signed by both parties.'
    ].join('\n\n')
  },
  blank: {
    label: 'Blank / Custom',
    terms: [
      'This agreement ("Agreement") is made between {{partyA}} ("Party A") and {{partyB}} ("Party B").',
      '1. What is agreed.\nDescribe the deal here. For example: {{scope}}',
      '2. Payment.\n{{amountCurrency}}, due on [add your payment terms].',
      '3. Dates.\nStarts on {{start}} and ends / is delivered by {{end}}.',
      '4. Other terms.\nAdd anything else you both agree on: confidentiality, revisions, cancellation, who owns the work, how disputes are handled, and which country\u2019s law applies.',
      '[Edit or delete this scaffold freely \u2014 the printed document shows exactly what you keep here.]'
    ].join('\n\n')
  }
};

/* ------------------------------------------------------------
   Pure helpers (also used by Node-based unit tests)
   ------------------------------------------------------------ */

function blankState() {
  return {
    version: 1,
    template: null,
    title: '',
    partyA: { name: '', email: '' },
    partyB: { name: '', email: '' },
    scope: '',
    amount: '',
    currency: '',
    start: '',
    end: '',
    terms: '',
    sigA: null,
    sigB: null,
    completedAt: null,
    completedHash: null
  };
}

function sampleState() {
  var now = new Date();
  var start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  var end = new Date(start.getTime() + 35 * 86400000);
  var iso = function (d) {
    return d.getFullYear() + '-' +
      String(d.getMonth() + 1).padStart(2, '0') + '-' +
      String(d.getDate()).padStart(2, '0');
  };
  var yesterday = new Date(Date.now() - 86400000).toISOString();
  var s = blankState();
  s.template = 'freelance';
  s.title = 'Freelance Service Agreement — Winter Campaign Website';
  s.partyA = { name: 'Alex Rivera', email: 'alex@riveradesign.example' };
  s.partyB = { name: 'Morgan Chen', email: 'morgan@acmestudio.example' };
  s.scope = 'Design and build a five-page marketing website for the winter campaign, including a responsive layout, a contact form and basic search-engine setup. Two revision rounds are included.';
  s.amount = '2,400';
  s.currency = 'USD';
  s.start = iso(start);
  s.end = iso(end);
  s.terms = TEMPLATES.freelance.terms;
  s.sigA = { mode: 'typed', value: 'Alex Rivera', at: yesterday };
  s.sigB = null;
  s.completedAt = null;
  s.completedHash = null;
  return s;
}

function fmtDate(v) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v || '')) return '';
  var parts = v.split('-').map(Number);
  var dt = new Date(parts[0], parts[1] - 1, parts[2]);
  try {
    return dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  } catch (e) {
    return v;
  }
}

function fmtDateTime(iso) {
  if (!iso) return '';
  var dt = new Date(iso);
  if (isNaN(dt.getTime())) return '';
  try {
    return dt.toLocaleString('en-GB', {
      day: 'numeric', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  } catch (e) {
    return iso;
  }
}

function fillTemplate(text, s) {
  var map = {
    title: s.title || 'Untitled agreement',
    partyA: s.partyA.name || 'Party A',
    partyB: s.partyB.name || 'Party B',
    partyAEmail: s.partyA.email || '',
    partyBEmail: s.partyB.email || '',
    scope: s.scope || 'the project or purpose described by the parties',
    amountCurrency: [s.amount, s.currency].filter(Boolean).join(' ') || '[amount]',
    amount: s.amount || '[amount]',
    currency: s.currency || '',
    start: fmtDate(s.start) || '[start date]',
    end: fmtDate(s.end) || '[end date]'
  };
  return String(text).replace(/\{\{(\w+)\}\}/g, function (m, key) {
    return Object.prototype.hasOwnProperty.call(map, key) ? map[key] : m;
  });
}

/* Canonical content string hashed with SHA-256. Fixed key order.
   Deliberately excludes completedAt / completedHash so the recorded
   fingerprint can be compared against the content later. */
function canonicalContent(s) {
  var o = {
    version: 1,
    template: s.template,
    title: s.title,
    partyAName: s.partyA.name,
    partyAEmail: s.partyA.email,
    partyBName: s.partyB.name,
    partyBEmail: s.partyB.email,
    scope: s.scope,
    amount: s.amount,
    currency: s.currency,
    start: s.start,
    end: s.end,
    terms: s.terms,
    sigA: s.sigA,
    sigB: s.sigB
  };
  return JSON.stringify(o);
}

/* Pure-JS SHA-256 (fallback for non-secure contexts where
   crypto.subtle is unavailable). Verified against Node's
   crypto in tests. */
function sha256HexFallback(bytes) {
  var K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ]);
  var H = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
  ]);
  var l = bytes.length;
  var bits = l * 8;
  var bitLenLo = bits >>> 0;
  var bitLenHi = Math.floor(bits / 4294967296);
  var padded = new Uint8Array(((l + 9 + 63) >> 6) << 6);
  padded.set(bytes);
  padded[l] = 0x80;
  var dv = new DataView(padded.buffer);
  dv.setUint32(padded.length - 8, bitLenHi);
  dv.setUint32(padded.length - 4, bitLenLo);
  var w = new Uint32Array(64);
  function rotr(x, n) { return ((x >>> n) | (x << (32 - n))) >>> 0; }
  for (var off = 0; off < padded.length; off += 64) {
    var t;
    for (t = 0; t < 16; t++) w[t] = dv.getUint32(off + t * 4);
    for (t = 16; t < 64; t++) {
      var a15 = w[t - 15], a2 = w[t - 2];
      var s0 = rotr(a15, 7) ^ rotr(a15, 18) ^ (a15 >>> 3);
      var s1 = rotr(a2, 17) ^ rotr(a2, 19) ^ (a2 >>> 10);
      w[t] = (w[t - 16] + s0 + w[t - 7] + s1) >>> 0;
    }
    var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
    for (t = 0; t < 64; t++) {
      var S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      var ch = (e & f) ^ (~e & g);
      var t1 = (h + S1 + ch + K[t] + w[t]) >>> 0;
      var S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      var maj = (a & b) ^ (a & c) ^ (b & c);
      var t2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0;
      d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
  }
  var out = '';
  for (var i = 0; i < 8; i++) out += H[i].toString(16).padStart(8, '0');
  return out;
}

/* UTF-8 safe base64url (chunked to avoid call-stack limits) */
function bytesToB64Url(bytes) {
  var bin = '';
  var CH = 0x8000;
  for (var i = 0; i < bytes.length; i += CH) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64UrlToBytes(s) {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  var bin = atob(s);
  var out = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function encodeShareLink(s) {
  var json = JSON.stringify(s);
  return '#doc=' + bytesToB64Url(new TextEncoder().encode(json));
}

function decodeShareLink(hash) {
  var m = /#doc=([A-Za-z0-9\-_]+)/.exec(hash || '');
  if (!m) return { error: 'No document payload found in the link.' };
  try {
    var json = new TextDecoder().decode(b64UrlToBytes(m[1]));
    var obj = JSON.parse(json);
    var clean = sanitizeState(obj);
    if (!clean) return { error: 'The decoded document did not have the expected structure.' };
    return { state: clean };
  } catch (e) {
    return { error: 'The document payload in this link is corrupted or incomplete.' };
  }
}

function sanitizeState(o) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
  function str(v, max) {
    return typeof v === 'string' ? v.slice(0, max || 300) : '';
  }
  function party(v) {
    if (!v || typeof v !== 'object') return { name: '', email: '' };
    return { name: str(v.name, 200), email: str(v.email, 200) };
  }
  function sig(v) {
    if (!v || typeof v !== 'object') return null;
    if (v.mode === 'drawn' &&
        typeof v.dataUrl === 'string' &&
        v.dataUrl.length < 500000 &&
        /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(v.dataUrl)) {
      return { mode: 'drawn', dataUrl: v.dataUrl, at: typeof v.at === 'string' ? v.at : null };
    }
    if (v.mode === 'typed' && typeof v.value === 'string' && v.value.length <= 200 && v.value.length > 0) {
      return { mode: 'typed', value: v.value, at: typeof v.at === 'string' ? v.at : null };
    }
    return null;
  }
  var s = blankState();
  s.template = (typeof o.template === 'string' && TEMPLATES[o.template]) ? o.template : null;
  s.title = str(o.title, 300);
  s.scope = str(o.scope, 20000);
  s.amount = str(o.amount, 100);
  s.currency = str(o.currency, 30);
  s.start = /^\d{4}-\d{2}-\d{2}$/.test(o.start || '') ? o.start : '';
  s.end = /^\d{4}-\d{2}-\d{2}$/.test(o.end || '') ? o.end : '';
  s.terms = typeof o.terms === 'string' ? o.terms.slice(0, 100000) : '';
  s.partyA = party(o.partyA);
  s.partyB = party(o.partyB);
  s.sigA = sig(o.sigA);
  s.sigB = sig(o.sigB);
  s.completedAt = typeof o.completedAt === 'string' ? o.completedAt : null;
  s.completedHash = /^[0-9a-f]{64}$/.test(o.completedHash || '') ? o.completedHash : null;
  return s;
}

/* ------------------------------------------------------------
   DOM layer (browser only)
   ------------------------------------------------------------ */

if (typeof document !== 'undefined') {

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var state = blankState();
  var readonlyMode = false;
  var currentHash = null;
  var hashSeq = 0;
  var saveTimer = null;
  var hashTimer = null;
  var SIG_INK = '#16213a';

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  /* ---------- field bindings ---------- */

  var FIELD_BINDINGS = [
    ['f-title', function (s, v) { s.title = v; }],
    ['f-pa-name', function (s, v) { s.partyA.name = v; }],
    ['f-pa-email', function (s, v) { s.partyA.email = v; }],
    ['f-pb-name', function (s, v) { s.partyB.name = v; }],
    ['f-pb-email', function (s, v) { s.partyB.email = v; }],
    ['f-scope', function (s, v) { s.scope = v; }],
    ['f-amount', function (s, v) { s.amount = v; }],
    ['f-currency', function (s, v) { s.currency = v; }],
    ['f-start', function (s, v) { s.start = v; }],
    ['f-end', function (s, v) { s.end = v; }],
    ['f-terms', function (s, v) { s.terms = v; }]
  ];

  function wireFields() {
    FIELD_BINDINGS.forEach(function (pair) {
      var input = $('#' + pair[0]);
      input.addEventListener('input', function () {
        pair[1](state, input.value);
        refresh();
      });
    });
  }

  function syncEditor() {
    FIELD_BINDINGS.forEach(function (pair) {
      var input = $('#' + pair[0]);
      var v;
      switch (pair[0]) {
        case 'f-title': v = state.title; break;
        case 'f-pa-name': v = state.partyA.name; break;
        case 'f-pa-email': v = state.partyA.email; break;
        case 'f-pb-name': v = state.partyB.name; break;
        case 'f-pb-email': v = state.partyB.email; break;
        case 'f-scope': v = state.scope; break;
        case 'f-amount': v = state.amount; break;
        case 'f-currency': v = state.currency; break;
        case 'f-start': v = state.start; break;
        case 'f-end': v = state.end; break;
        case 'f-terms': v = state.terms; break;
      }
      if (input.value !== v) input.value = v;
    });
    $$('.tpl-btn').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.template === state.template));
    });
    syncSignatureUI('sigA');
    syncSignatureUI('sigB');
  }

  /* ---------- signatures ---------- */

  function canvasFor(party) { return party === 'sigA' ? $('#canvas-a') : $('#canvas-b'); }
  function wrapFor(party) { return party === 'sigA' ? $('#canvas-a').parentElement : $('#canvas-b').parentElement; }
  function typedInputFor(party) { return party === 'sigA' ? $('#typed-a') : $('#typed-b'); }
  function statusFor(party) { return party === 'sigA' ? $('#sig-status-a') : $('#sig-status-b'); }

  function paintBlankCanvas(canvas) {
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = SIG_INK;
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }

  function setupCanvas(party) {
    var canvas = canvasFor(party);
    paintBlankCanvas(canvas);
    var drawing = false;
    var last = null;
    function pos(e) {
      var r = canvas.getBoundingClientRect();
      return {
        x: (e.clientX - r.left) * (canvas.width / Math.max(r.width, 1)),
        y: (e.clientY - r.top) * (canvas.height / Math.max(r.height, 1))
      };
    }
    function stroke(a, b) {
      var ctx = canvas.getContext('2d');
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    canvas.addEventListener('pointerdown', function (e) {
      if (readonlyMode) return;
      e.preventDefault();
      drawing = true;
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      last = pos(e);
      stroke(last, last);
      wrapFor(party).classList.add('has-ink');
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!drawing) return;
      var p = pos(e);
      stroke(last, p);
      last = p;
    });
    function finish() {
      if (!drawing) return;
      drawing = false;
      state[party] = {
        mode: 'drawn',
        dataUrl: canvas.toDataURL('image/png'),
        at: new Date().toISOString()
      };
      onSignatureChanged(party);
    }
    canvas.addEventListener('pointerup', finish);
    canvas.addEventListener('pointercancel', finish);
  }

  function drawDataUrlToCanvas(canvas, dataUrl) {
    paintBlankCanvas(canvas);
    var img = new Image();
    img.onload = function () {
      var ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
    };
    img.src = dataUrl;
  }

  function syncSignatureUI(party) {
    var sig = state[party];
    var canvas = canvasFor(party);
    var wrap = wrapFor(party);
    var input = typedInputFor(party);
    var status = statusFor(party);
    if (!sig) {
      paintBlankCanvas(canvas);
      wrap.classList.remove('has-ink');
      input.value = '';
      status.classList.remove('signed');
      status.textContent = 'Not signed yet.';
    } else if (sig.mode === 'drawn') {
      drawDataUrlToCanvas(canvas, sig.dataUrl);
      wrap.classList.add('has-ink');
      status.classList.add('signed');
      status.textContent = 'Signed (drawn) \u00b7 ' + fmtDateTime(sig.at);
    } else {
      paintBlankCanvas(canvas);
      wrap.classList.remove('has-ink');
      input.value = sig.value;
      status.classList.add('signed');
      status.textContent = 'Signed (typed) \u00b7 \u201c' + sig.value + '\u201d \u00b7 ' + fmtDateTime(sig.at);
    }
    var who = party === 'sigA' ? $('#sig-who-a') : $('#sig-who-b');
    var name = party === 'sigA' ? state.partyA.name : state.partyB.name;
    who.textContent = name ? '\u2014 ' + name : '';
    var tabDraw = $('.sig-tab[data-party="' + party + '"][data-mode="draw"]');
    var tabType = $('.sig-tab[data-party="' + party + '"][data-mode="type"]');
    var mode = sig ? sig.mode : 'draw';
    var activeMode = (mode === 'typed') ? 'type' : 'draw';
    $$('.sig-pane[data-pane^="' + party + '"]').forEach(function (pane) {
      pane.hidden = pane.dataset.pane !== party + '-' + activeMode;
    });
    tabDraw.setAttribute('aria-selected', String(activeMode === 'draw'));
    tabType.setAttribute('aria-selected', String(activeMode === 'type'));
  }

  var completing = false;

  /* Set completedAt/completedHash once both signatures exist.
     The hash is computed asynchronously, so content may change while it is
     in flight: commit only if the content is identical to the snapshot taken
     at compute start; otherwise retry with a fresh snapshot. */
  function maybeComplete() {
    if (completing) return;
    if (!state.sigA || !state.sigB || state.completedAt) return;
    completing = true;
    var snap = canonicalContent(state);
    computeHashHex().then(function (hex) {
      completing = false;
      if (!state.sigA || !state.sigB || state.completedAt) return;
      if (canonicalContent(state) !== snap) { maybeComplete(); return; }
      state.completedAt = new Date().toISOString();
      state.completedHash = hex;
      refresh();
    }).catch(function () { completing = false; });
  }

  function onSignatureChanged(party) {
    var both = !!state.sigA && !!state.sigB;
    if (!both) {
      state.completedAt = null;
      state.completedHash = null;
    }
    syncSignatureUI(party);
    maybeComplete();
    refresh();
  }

  function wireSignatures() {
    ['sigA', 'sigB'].forEach(function (party) {
      setupCanvas(party);
      $$('.sig-tab[data-party="' + party + '"]').forEach(function (tab) {
        tab.addEventListener('click', function () {
          var target = tab.dataset.mode === 'type' ? 'type' : 'draw';
          $$('.sig-pane[data-pane^="' + party + '"]').forEach(function (pane) {
            pane.hidden = pane.dataset.pane !== party + '-' + target;
          });
          $$('.sig-tab[data-party="' + party + '"]').forEach(function (t) {
            t.setAttribute('aria-selected', String(t.dataset.mode === target));
          });
        });
      });
      $('.sig-clear[data-party="' + party + '"]').addEventListener('click', function () {
        if (readonlyMode) return;
        state[party] = null;
        onSignatureChanged(party);
      });
      var applyBtn = $('.sig-apply[data-party="' + party + '"]');
      applyBtn.addEventListener('click', function () {
        if (readonlyMode) return;
        var input = typedInputFor(party);
        var name = input.value.trim();
        if (!name) {
          // Applying an empty name clears the signature
          if (state[party]) {
            state[party] = null;
            onSignatureChanged(party);
          }
          input.focus();
          return;
        }
        state[party] = {
          mode: 'typed',
          value: name.slice(0, 200),
          at: new Date().toISOString()
        };
        onSignatureChanged(party);
      });
    });
  }

  /* ---------- hashing ---------- */

  function sha256Hex(str) {
    var bytes = new TextEncoder().encode(str);
    if (typeof window.crypto !== 'undefined' && window.crypto.subtle) {
      return window.crypto.subtle.digest('SHA-256', bytes).then(function (digest) {
        return Array.prototype.map.call(new Uint8Array(digest), function (b) {
          return b.toString(16).padStart(2, '0');
        }).join('');
      });
    }
    return Promise.resolve(sha256HexFallback(bytes));
  }

  function computeHashHex() {
    return sha256Hex(canonicalContent(state));
  }

  function scheduleHash() {
    clearTimeout(hashTimer);
    hashTimer = setTimeout(function () {
      var seq = ++hashSeq;
      computeHashHex().then(function (hex) {
        if (seq !== hashSeq) return;
        currentHash = hex;
        updateDocStatusExtras();
      }).catch(function () { /* ignore */ });
    }, 250);
  }

  function updateDocStatusExtras() {
    var note = $('#mismatch-note');
    if (!note) return;
    var mismatch = !!(state.completedHash && currentHash && currentHash !== state.completedHash);
    note.hidden = !mismatch;
    if (mismatch) {
      note.textContent = 'Note: the content has changed since the fingerprint above was recorded. ' +
        'Fingerprint of the content as it stands now: ' + currentHash;
    }
  }

  /* ---------- document rendering ---------- */

  function metaRow(label, value) {
    var tr = el('tr');
    var th = el('th', null, label);
    var td = el('td', null, value || '\u2014');
    tr.appendChild(th);
    tr.appendChild(td);
    return tr;
  }

  function partyCell(party, fallback) {
    var p = state[party];
    var name = p.name || fallback;
    return p.email ? name + ' \u00b7 ' + p.email : name;
  }

  function renderDocument() {
    var doc = $('#document');
    doc.textContent = '';

    doc.appendChild(el('h2', 'doc-title', state.title || 'Untitled agreement'));

    var meta = el('table', 'doc-meta');
    var tbody = el('tbody');
    tbody.appendChild(metaRow('Party A', partyCell('partyA', 'Party A')));
    tbody.appendChild(metaRow('Party B', partyCell('partyB', 'Party B')));
    var amountCurrency = [state.amount, state.currency].filter(Boolean).join(' ');
    tbody.appendChild(metaRow('Payment', amountCurrency || '\u2014'));
    tbody.appendChild(metaRow('Start date', fmtDate(state.start) || '\u2014'));
    tbody.appendChild(metaRow('End / delivery', fmtDate(state.end) || '\u2014'));
    if (state.scope && state.terms.indexOf('{{scope}}') === -1) {
      tbody.appendChild(metaRow('Scope', state.scope));
    }
    meta.appendChild(tbody);
    doc.appendChild(meta);

    var terms = el('div', 'doc-terms');
    var filled = state.terms
      ? fillTemplate(state.terms, state)
      : '(No terms written yet \u2014 add your terms in the editor.)';
    filled.split(/\n{2,}/).forEach(function (block) {
      var p = el('p');
      block.split('\n').forEach(function (line, i) {
        if (i > 0) p.appendChild(document.createElement('br'));
        p.appendChild(document.createTextNode(line));
      });
      terms.appendChild(p);
    });
    doc.appendChild(terms);

    var sigs = el('div', 'doc-sigs');
    sigs.appendChild(renderSigBlock('sigA', 'Party A'));
    sigs.appendChild(renderSigBlock('sigB', 'Party B'));
    doc.appendChild(sigs);

    var bothSigned = !!state.sigA && !!state.sigB;
    if (bothSigned) {
      var box = el('div', 'doc-status signed');
      var head = el('p', 'status-head');
      var check = el('span', 'status-check', '\u2713');
      check.setAttribute('aria-hidden', 'true');
      head.appendChild(check);
      head.appendChild(document.createTextNode('Signed by both parties'));
      box.appendChild(head);
      box.appendChild(el('p', null, 'Completed ' + fmtDateTime(state.completedAt) + ', as recorded by both parties in this browser.'));
      var hashLine = el('div', 'hash-line');
      hashLine.appendChild(el('span', 'hash-label', 'Document fingerprint (SHA-256)'));
      var code = el('code', 'hash-code', state.completedHash || '(computing\u2026)');
      hashLine.appendChild(code);
      box.appendChild(hashLine);
      box.appendChild(el('p', 'mismatch-note', '')).id = 'mismatch-note';
      box.appendChild(el('p', 'tamper-note',
        'This fingerprint is a SHA-256 hash of the document content and both signatures, computed locally in the browser. ' +
        'It lets both parties confirm they hold an identical copy of the document and that the content has not changed since the timestamp above. ' +
        'It is a tamper-evidence aid only \u2014 it is not a certified audit trail and it does not verify anyone\u2019s identity.'));
      doc.appendChild(box);
    } else {
      var pending = el('div', 'doc-status pending');
      var unsigned = [];
      if (!state.sigA) unsigned.push(state.partyA.name || 'Party A');
      if (!state.sigB) unsigned.push(state.partyB.name || 'Party B');
      pending.appendChild(el('p', 'status-head', 'Waiting for signature: ' + unsigned.join(' and ')));
      var signedOne = null;
      if (state.sigA && !state.sigB) signedOne = ['sigA', 'Party A'];
      if (!state.sigA && state.sigB) signedOne = ['sigB', 'Party B'];
      if (signedOne) {
        var sig = state[signedOne[0]];
        pending.appendChild(el('p', null, signedOne[1] + ' signed on ' + fmtDateTime(sig.at) + (sig.mode === 'typed' ? ' (typed)' : ' (drawn)') + '.'));
      }
      pending.appendChild(el('p', 'tamper-note',
        'The completion timestamp and SHA-256 document fingerprint appear here once both parties have signed.'));
      doc.appendChild(pending);
    }
    updateDocStatusExtras();
  }

  function renderSigBlock(party, fallbackLabel) {
    var block = el('div', 'sig-block');
    var p = state[party];
    var label = p && p.name ? p.name : fallbackLabel;
    block.appendChild(el('p', 'sig-role', fallbackLabel + (p && p.name ? ' \u2014 ' + p.name : '')));
    var render = el('div', 'sig-render');
    if (p && p.mode === 'drawn') {
      var img = document.createElement('img');
      img.className = 'doc-sig-img';
      img.alt = 'Hand-drawn signature of ' + label;
      img.src = p.dataUrl;
      render.appendChild(img);
    } else if (p && p.mode === 'typed') {
      var span = el('span', 'doc-sig-typed', p.value);
      render.appendChild(span);
    } else {
      render.appendChild(el('span', 'doc-sig-empty', '\u2014 not signed \u2014'));
    }
    block.appendChild(render);
    block.appendChild(el('p', 'sig-name', label));
    if (p && p.at) {
      block.appendChild(el('p', 'sig-date',
        'Signed on ' + fmtDateTime(p.at) + (p.mode === 'typed' ? ' (typed name)' : ' (drawn)')));
    } else {
      block.appendChild(el('p', 'sig-date', 'Not signed yet'));
    }
    return block;
  }

  /* ---------- persistence ---------- */

  function saveNow() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      var status = $('#autosave-status');
      status.classList.remove('error');
      var t = new Date();
      status.textContent = 'Saved locally in this browser \u00b7 ' +
        t.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    } catch (e) {
      var st = $('#autosave-status');
      st.classList.add('error');
      st.textContent = 'Autosave failed \u2014 browser storage is blocked (private mode?). Export JSON as a backup.';
    }
  }

  function scheduleSave() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 400);
  }

  function loadSaved() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return sanitizeState(JSON.parse(raw));
    } catch (e) {
      return null;
    }
  }

  /* ---------- refresh pipeline ---------- */

  function refresh() {
    maybeComplete();
    renderDocument();
    scheduleSave();
    scheduleHash();
  }

  function syncAll() {
    syncEditor();
    renderDocument();
    scheduleHash();
    saveNow();
  }

  /* ---------- templates ---------- */

  function applyTemplate(key, opts) {
    if (!TEMPLATES[key]) return;
    if (!opts || !opts.silent) {
      if (state.terms && !window.confirm('Apply the \u201c' + TEMPLATES[key].label + '\u201d template?\n\nThis replaces the current terms text. Details (parties, dates, payment) are kept.')) {
        return;
      }
    }
    state.template = key;
    state.terms = TEMPLATES[key].terms;
    syncEditor();
    refresh();
  }

  /* ---------- share link ---------- */

  function openShareDialog() {
    var link = location.href.split('#')[0] + encodeShareLink(state);
    var area = $('#share-link');
    area.value = link;
    var note = $('#share-length-note');
    if (link.length > 20000) {
      note.hidden = false;
      note.textContent = 'This link is ' + link.toLocaleString('en-GB') + ' characters long. Browsers accept it, but some chat apps, QR tools or email clients truncate long URLs \u2014 if the link arrives broken, use Export JSON instead.';
    } else {
      note.hidden = true;
    }
    var dlg = $('#share-dialog');
    if (typeof dlg.showModal === 'function') dlg.showModal();
    else dlg.setAttribute('open', '');
  }

  function copyShareLink() {
    var area = $('#share-link');
    var btn = $('#btn-copy-link');
    function done(ok) {
      var old = btn.textContent;
      btn.textContent = ok ? 'Copied \u2713' : 'Select & copy manually';
      setTimeout(function () { btn.textContent = 'Copy link'; }, 2200);
      void old;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(area.value).then(function () { done(true); }, function () { fallback(); });
    } else {
      fallback();
    }
    function fallback() {
      area.focus();
      area.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      done(ok);
    }
  }

  /* ---------- JSON export / import ---------- */

  function exportJSONString() {
    return JSON.stringify(state, null, 2);
  }

  function exportJSON() {
    var blob = new Blob([exportJSONString()], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'simple-contract-agreement.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function importJSONText(text) {
    var parsed;
    try {
      parsed = JSON.parse(text);
    } catch (e) {
      return { error: 'That file is not valid JSON.' };
    }
    var clean = sanitizeState(parsed);
    if (!clean) return { error: 'That file does not look like a simple-contract-signer export.' };
    return { state: clean };
  }

  /* ---------- read-only view ---------- */

  function enterReadonly() {
    readonlyMode = true;
    $('#editor').hidden = true;
    $('.topbar-actions').hidden = true;
    $('#readonly-bar').hidden = false;
    var result = decodeShareLink(location.hash);
    if (result.error) {
      state = blankState();
      renderDocument();
      var warn = $('#ro-warning');
      warn.hidden = false;
      warn.textContent = result.error + ' If you followed a shared link, ask the sender to re-share it (or send the JSON export instead).';
      return;
    }
    state = result.state;
    renderDocument();
    scheduleHash();
    var warn = $('#ro-warning');
    var bothSigned = !!state.sigA && !!state.sigB;
    if (bothSigned && state.completedHash) {
      computeHashHex().then(function (hex) {
        currentHash = hex;
        updateDocStatusExtras();
        if (hex !== state.completedHash) {
          warn.hidden = false;
          warn.textContent = 'Fingerprint mismatch: this copy\u2019s content does not match the fingerprint recorded when it was signed. Treat this document with caution \u2014 the fingerprint is tamper-evidence, not tamper-proof.';
        }
      }).catch(function () { /* ignore */ });
    }
  }

  function exitReadonlyToEditor() {
    if (!window.confirm('Open this shared agreement as an editable copy in your browser?\n\nThis replaces your current local draft (your previous draft is not recoverable).')) {
      return;
    }
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
    history.replaceState(null, '', location.pathname + location.search);
    readonlyMode = false;
    $('#editor').hidden = false;
    $('.topbar-actions').hidden = false;
    $('#readonly-bar').hidden = true;
    $('#ro-warning').hidden = true;
    syncAll();
  }

  /* ---------- top bar wiring ---------- */

  function wireTopbar() {
    $('#btn-sample').addEventListener('click', function () {
      if (state.title || state.terms || state.sigA || state.sigB) {
        if (!window.confirm('Replace the current agreement with the filled-in sample?')) return;
      }
      state = sampleState();
      syncAll();
    });

    $('#btn-fresh').addEventListener('click', function () {
      if (!window.confirm('Clear everything and start a fresh agreement?\n\nThe current document (including signatures) will be removed from this browser.')) return;
      state = blankState();
      syncAll();
    });

    $('#btn-export').addEventListener('click', exportJSON);

    $('#btn-import').addEventListener('click', function () {
      $('#import-file').click();
    });

    $('#import-file').addEventListener('change', function () {
      var file = this.files && this.files[0];
      this.value = '';
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        var result = importJSONText(String(reader.result));
        if (result.error) { window.alert(result.error); return; }
        if (!window.confirm('Load this agreement into the editor?\n\nIt replaces the current document in this browser.')) return;
        state = result.state;
        syncAll();
      };
      reader.readAsText(file);
    });

    $('#btn-share').addEventListener('click', openShareDialog);
    $('#btn-copy-link').addEventListener('click', copyShareLink);
    $('#btn-close-share').addEventListener('click', function () {
      var dlg = $('#share-dialog');
      if (typeof dlg.close === 'function') dlg.close();
      else dlg.removeAttribute('open');
    });

    $('#btn-print').addEventListener('click', function () { window.print(); });
    $('#btn-print-ro').addEventListener('click', function () { window.print(); });
    $('#btn-edit-copy').addEventListener('click', exitReadonlyToEditor);

    $$('.tpl-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyTemplate(btn.dataset.template);
      });
    });
  }

  /* ---------- init ---------- */

  function init() {
    wireFields();
    wireSignatures();
    wireTopbar();

    if (location.hash.indexOf('#doc=') === 0) {
      enterReadonly();
      return;
    }

    var saved = loadSaved();
    if (saved) {
      state = saved;
    } else {
      state = sampleState();
    }
    syncAll();
  }

  init();

  /* test hooks (harmless in production, used by automated tests) */
  window.__scs = {
    getState: function () { return state; },
    setState: function (s) { state = sanitizeState(s) || blankState(); syncAll(); },
    isReadonly: function () { return readonlyMode; },
    applyTemplate: applyTemplate,
    encodeShareLink: encodeShareLink,
    decodeShareLink: decodeShareLink,
    canonicalContent: function () { return canonicalContent(state); },
    sha256Hex: sha256Hex,
    computeHashHex: computeHashHex,
    fillTemplate: fillTemplate,
    exportJSONString: exportJSONString,
    importJSONText: importJSONText,
    TEMPLATES: TEMPLATES,
    refresh: refresh
  };
}

/* Node exports for unit tests */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    TEMPLATES: TEMPLATES,
    blankState: blankState,
    sampleState: sampleState,
    fmtDate: fmtDate,
    fmtDateTime: fmtDateTime,
    fillTemplate: fillTemplate,
    canonicalContent: canonicalContent,
    sha256HexFallback: sha256HexFallback,
    bytesToB64Url: bytesToB64Url,
    b64UrlToBytes: b64UrlToBytes,
    encodeShareLink: encodeShareLink,
    decodeShareLink: decodeShareLink,
    sanitizeState: sanitizeState
  };
}
