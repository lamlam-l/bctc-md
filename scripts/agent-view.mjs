#!/usr/bin/env node
// Trang web xem trực tiếp nhật ký của các agent OCR. Chỉ đọc file, chạy độc lập với pdf-md.mjs.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { ROOT } from './lib.mjs';
import { TRANSCRIPTS } from './ocr-agents.mjs';

const SRC = path.join(ROOT, 'bctc');
const ID = /^[A-Za-z0-9_-]+$/;
const STALE = 45 * 60_000; // agent bị dừng sau 40 phút, nên im lâu hơn thế là đã chết (kể cả khi pid được dùng lại)
const cache = new Map();   // id -> { size, mtime, summary }

/** Các dòng đã ghi trọn vẹn; dòng đang ghi dở để lần sau. */
const readLines = (file) => fs.readFileSync(file, 'utf8').split('\n').slice(0, -1);
const parse = (line) => { try { return JSON.parse(line); } catch { return null; } };
const tokensOf = (u) => (u?.input_tokens ?? 0) + (u?.cache_creation_input_tokens ?? 0) + (u?.cache_read_input_tokens ?? 0) + (u?.output_tokens ?? 0);

function summarize(file) {
  let meta = null, end = null;
  const usage = new Map(); // mỗi message chỉ tính một lần
  for (const line of readLines(file)) {
    const e = parse(line);
    if (e?.type === 'meta') meta = e;
    else if (e?.type === 'end') end = e;
    else if (e?.type === 'assistant' && e.message?.id) usage.set(e.message.id, tokensOf(e.message.usage));
  }
  if (!meta) return null;
  return {
    symbol: String(meta.symbol ?? ''), file: String(meta.file ?? ''), pages: meta.pages ?? [], try: meta.try, time: meta.time, pid: meta.pid,
    end: end && { time: end.time, ok: Boolean(end.ok), error: end.error, cost: end.cost, tokens: end.tokens, turns: end.turns, denied: end.denied ?? [] },
    liveTokens: [...usage.values()].reduce((a, b) => a + b, 0), liveTurns: usage.size,
  };
}

function alive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; }
}

/** Một dòng của danh sách; null nếu chưa đọc được. Trạng thái tính lại mỗi lần vì phụ thuộc tiến trình. */
function row(id) {
  const file = path.join(TRANSCRIPTS, `${id}.jsonl`);
  let stat, c = cache.get(id);
  try {
    stat = fs.statSync(file);
    if (!c || c.size !== stat.size || c.mtime !== stat.mtimeMs) {
      c = { size: stat.size, mtime: stat.mtimeMs, summary: summarize(file) };
      cache.set(id, c);
    }
  } catch { return null; }
  const s = c.summary;
  if (!s) return null;
  const { end, pid, liveTokens, liveTurns, ...rest } = s;
  const status = end ? (end.ok ? 'ok' : 'failed') : alive(pid) && Date.now() - stat.mtimeMs < STALE ? 'running' : 'interrupted';
  const until = end ? Date.parse(end.time) : status === 'running' ? Date.now() : stat.mtimeMs;
  return {
    id, ...rest, status,
    duration: Math.max(0, until - Date.parse(s.time)) || 0,
    turns: end ? end.turns : liveTurns,
    // Agent bị lỗi giữa chừng không báo token thì lấy số cộng dồn.
    tokens: end?.tokens || liveTokens,
    cost: end ? end.cost : null,
    error: end?.error ?? '',
    denied: end?.denied ?? [],
  };
}

function agents() {
  let names = [];
  try { names = fs.readdirSync(TRANSCRIPTS); } catch { /* chưa có nhật ký nào */ }
  return names.filter((f) => f.endsWith('.jsonl')).map((f) => f.slice(0, -6)).filter((id) => ID.test(id))
    .map(row).filter(Boolean).sort((a, b) => b.id.localeCompare(a.id));
}

// ---------- Trang web (hàm dưới đây chạy trong trình duyệt) ----------
function client() {
  const $ = (id) => document.getElementById(id);
  /** Mọi nội dung đều thành text node: nhật ký lấy từ PDF nên không tin được. */
  function el(tag, props, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) if (v !== undefined && v !== null && v !== false) node.setAttribute(k, v);
    for (const c of children.flat(Infinity)) if (c !== undefined && c !== null && c !== false) node.append(c instanceof Node ? c : String(c));
    return node;
  }
  const num = (v) => Math.round(v || 0).toLocaleString('en-US');
  const usd = (v) => (v === null || v === undefined ? '—' : `$${v.toFixed(4)}`);
  const dur = (ms) => { const s = Math.round(ms / 1000); return s < 60 ? `${s}s` : s < 3600 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${Math.floor(s / 3600)}h ${Math.floor(s / 60) % 60}m`; };
  const when = (t) => (t ? new Date(t).toLocaleString('sv-SE') : '');
  const str = (v) => (typeof v === 'string' ? v : JSON.stringify(v, null, 2) ?? '');
  const badge = (s) => el('span', { class: `badge ${s}` }, s);
  const pdfUrl = (symbol, file, page) => `/pdf/${encodeURIComponent(symbol)}/${encodeURIComponent(file)}${page ? `#page=${page}` : ''}`;
  const live = (a) => a.status === 'running';

  let rows = [], listText = '', view = null, listScroll = 0;

  async function get(url) {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }

  // ----- Danh sách -----
  function option(select, values) {
    const have = new Set([...select.options].map((o) => o.value));
    for (const v of values) if (!have.has(v)) select.append(el('option', { value: v }, v));
  }

  function renderList() {
    option($('company'), [...new Set(rows.map((r) => r.symbol))].sort());
    const company = $('company').value, status = $('status').value;
    const shown = rows.filter((r) => (!company || r.symbol === company) && (!status || r.status === status));
    const sum = (k) => shown.reduce((a, r) => a + (r[k] || 0), 0);
    const count = (s) => shown.filter((r) => r.status === s).length;
    $('totals').textContent = `${shown.length} agents (${count('running')} running, ${count('ok')} ok, ${count('failed')} failed, ${count('interrupted')} interrupted)`
      + ` · ${num(sum('turns'))} turns · ${num(sum('tokens'))} tokens · $${sum('cost').toFixed(2)} · ${dur(sum('duration'))} agent time`;
    $('rows').replaceChildren(...shown.map((r) => {
      const tr = el('tr', { class: 'row' },
        el('td', {}, r.symbol),
        el('td', {}, el('a', { href: `#${r.id}` }, r.file)),
        el('td', { class: 'pages' }, r.pages.join(', ')),
        el('td', { class: 'n' }, r.try),
        el('td', {}, badge(r.status)),
        el('td', {}, when(r.time)),
        el('td', { class: 'n' }, dur(r.duration)),
        el('td', { class: 'n' }, num(r.turns)),
        el('td', { class: 'n', title: live(r) ? 'Input and cache tokens so far; output is counted when the agent ends' : undefined }, `${live(r) ? '≥ ' : ''}${num(r.tokens)}`),
        el('td', { class: 'n' }, usd(r.cost)));
      tr.onclick = () => { location.hash = r.id; };
      return tr;
    }));
    $('empty').hidden = shown.length > 0;
  }

  async function pollList() {
    const data = await get('/api/agents');
    const text = JSON.stringify(data);
    if (text === listText) return;
    listText = text;
    rows = data;
    renderList();
  }

  // ----- Chi tiết -----
  function fold(title, text, { open, cls } = {}) {
    return el('details', { class: cls, open: open ? '' : undefined }, el('summary', {}, title), el('pre', {}, text));
  }
  /** Nội dung dài thì thu gọn. */
  function block(title, text, { cls, error } = {}) {
    const long = text.length > 600 || text.split('\n').length > 12;
    if (long && !error) return fold(`${title} (${num(text.length)} chars)`, text, { cls });
    return el('div', { class: cls }, el('div', { class: 'label' }, title), el('pre', {}, text));
  }

  /** PDF và trang ứng với ảnh thứ index của một lệnh Read. */
  function source(v, call, index) {
    const path = String(call?.input?.file_path ?? '').replaceAll('\\', '/');
    const m = /\/bctc\/([^/]+)\/([^/]+\.pdf)$/i.exec(path) || /^PDF: .*\/bctc\/([^/]+)\/([^/]+?\.pdf)/im.exec(v.prompt);
    const symbol = m ? m[1] : v.meta.symbol, file = m ? m[2] : v.meta.file;
    let page = null;
    if (/\.pdf$/i.test(path)) {
      const first = /^\s*(\d+)/.exec(call.input.pages ?? '');
      if (first) page = Number(first[1]) + index;
    } else {
      const n = /-0*(\d+)\.(?:png|jpe?g)$/i.exec(path) || /(?:^|\/)p0*(\d+)[^/]*\.(?:png|jpe?g)$/i.exec(path);
      if (n) page = Number(n[1]);
    }
    return { symbol, file, page };
  }

  function placeholder(v, call, b, index) {
    const o = b.source?.omitted ?? {};
    const s = source(v, call, index);
    return el('a', { class: 'media', href: pdfUrl(s.symbol, s.file, s.page), target: '_blank', rel: 'noopener' },
      `[${o.mediaType || b.type}, ${num((o.bytes || 0) / 1024)} KB] open ${s.file}${s.page ? ` page ${s.page}` : ''}`);
  }

  function toolResult(v, b) {
    const call = v.calls.get(b.tool_use_id);
    const parts = typeof b.content === 'string' ? [{ type: 'text', text: b.content }] : Array.isArray(b.content) ? b.content : [];
    const box = el('div', { class: `result${b.is_error ? ' error' : ''}` });
    const text = parts.filter((p) => p.type === 'text').map((p) => p.text).join('\n');
    const title = b.is_error ? 'Error' : 'Result';
    if (text) box.append(block(title, text, { error: b.is_error && text.length < 3000 }));
    const media = parts.filter((p) => p.type === 'image' || p.type === 'document');
    if (media.length) box.append(el('div', { class: 'label' }, title), ...media.map((p, i) => placeholder(v, call, p, i)));
    if (!text && !media.length) box.append(block(title, str(b.content ?? '')));
    if (b.is_error) call?.node.classList.add('error');
    if (call) call.node.append(box); else v.steps.append(box);
  }

  function toolCall(v, b) {
    const input = b.input ?? {};
    const short = input.command ?? (input.file_path ? `${input.file_path}${input.pages ? `  (pages ${input.pages})` : ''}` : '');
    const node = el('div', { class: 'step tool' }, el('div', { class: 'head' }, el('b', {}, b.name), ' ', input.description ?? ''));
    if (short) node.append(el('pre', { class: 'cmd' }, short));
    const rest = Object.entries(input).filter(([k]) => !['command', 'file_path', 'pages', 'description'].includes(k));
    for (const [k, x] of rest) node.append(block(k, str(x)));
    v.calls.set(b.id, { input, node });
    v.steps.append(node);
  }

  function addEvent(v, e) {
    if (!e) return;
    const add = (...n) => v.steps.append(...n);
    if (e.type === 'meta') {
      v.meta = e;
      v.prompt = String(e.prompt ?? '');
      add(el('div', { class: 'step prompt' }, el('div', { class: 'head' }, el('b', {}, 'Prompt')), el('pre', {}, v.prompt)));
    } else if (e.type === 'assistant' || e.type === 'user') {
      const content = e.message?.content;
      const blocks = typeof content === 'string' ? [{ type: 'text', text: content }] : Array.isArray(content) ? content : [];
      let media = 0;
      for (const b of blocks) {
        if (b.type === 'tool_use') toolCall(v, b);
        else if (b.type === 'tool_result') toolResult(v, b);
        else if (b.type === 'thinking') { if (b.thinking) add(fold('Thinking', b.thinking, { cls: 'step think' })); }
        else if (b.type === 'text') {
          if (e.type === 'assistant') add(el('div', { class: 'step agent' }, el('div', { class: 'head' }, el('b', {}, 'Agent')), el('pre', {}, b.text)));
          else add(fold('Note to agent', b.text, { cls: 'step note' }));
        } else if (b.type === 'image' || b.type === 'document') add(el('div', { class: 'step' }, placeholder(v, null, b, media++)));
        else add(fold(`Block: ${b.type}`, str(b), { cls: 'step note' }));
      }
    } else if (e.type === 'system' && e.subtype === 'init') {
      add(el('div', { class: 'step note' }, `Session started · ${e.model ?? ''} · tools: ${(e.tools ?? []).join(', ')}`));
    } else if (e.type === 'system' && e.subtype === 'permission_denied') {
      const call = v.calls.get(e.tool_use_id);
      const node = el('div', { class: 'denied' }, `Permission denied: ${e.tool_name ?? ''} — ${e.message ?? ''}`);
      if (call) { call.node.classList.add('error'); call.node.append(node); } else add(el('div', { class: 'step error' }, node));
    } else if (e.type === 'rate_limit_event') {
      const status = e.rate_limit_info?.status;
      if (status && status !== 'allowed') add(fold(`Rate limit: ${status}`, str(e.rate_limit_info), { cls: 'step note' }));
    } else if (e.type === 'result') {
      add(el('div', { class: `step final${e.is_error ? ' error' : ''}` },
        el('div', { class: 'head' }, el('b', {}, e.is_error ? 'Failed' : 'Final result'), ` · ${e.subtype ?? ''}`),
        el('pre', {}, str(e.result ?? e.errors ?? ''))));
    } else if (e.type === 'end') {
      v.ended = true;
      if (!e.ok) add(el('div', { class: 'step error' }, el('div', { class: 'head' }, el('b', {}, 'Error')), el('pre', {}, e.error ?? '')));
      if (e.denied?.length) add(el('div', { class: 'step error' }, el('div', { class: 'head' }, el('b', {}, `Permission denials (${e.denied.length})`)), el('pre', {}, e.denied.join('\n'))));
    } else add(fold(`${e.type}${e.subtype ? ` / ${e.subtype}` : ''}`, str(e), { cls: 'step note' }));
  }

  function renderSummary(a) {
    const item = (label, value) => el('div', {}, el('span', { class: 'label' }, label), value);
    $('summary').replaceChildren(
      el('h2', {}, `${a.symbol} · ${a.file}`),
      el('div', { class: 'facts' },
        item('Status', badge(a.status)),
        item('Pages', el('span', {}, a.pages.map((p) => [el('a', { href: pdfUrl(a.symbol, a.file, p), target: '_blank', rel: 'noopener' }, p), ' ']))),
        item('Try', a.try),
        item('Started', when(a.time)),
        item('Duration', dur(a.duration)),
        item('Turns', num(a.turns)),
        item(live(a) ? 'Tokens (input + cache so far)' : 'Tokens', num(a.tokens)),
        item('Cost', a.cost === null ? 'when it ends' : usd(a.cost))));
  }

  async function pollDetail(v) {
    const data = await get(`/api/agents/${v.id}?from=${v.next}`);
    if (view !== v) return;
    const atBottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 40;
    for (const e of data.events) {
      try { addEvent(v, e); } catch (err) { console.error(err); v.steps.append(fold('Unreadable event', str(e), { cls: 'step note' })); }
    }
    const first = v.next === 0;
    v.next = data.next;
    renderSummary(data.agent);
    if (!first && data.events.length && atBottom) scrollTo(0, document.documentElement.scrollHeight);
  }

  // ----- Điều hướng và cập nhật -----
  function route() {
    const id = location.hash.slice(1);
    if (id && !view) listScroll = scrollY;
    $('list').hidden = Boolean(id);
    $('detail').hidden = !id;
    view = id ? { id, next: 0, calls: new Map(), meta: {}, prompt: '', steps: $('steps') } : null;
    $('steps').replaceChildren();
    $('summary').replaceChildren();
    scrollTo(0, id ? 0 : listScroll);
    tick();
  }

  let timer, busy = false, again = false;
  async function tick() {
    if (busy) { again = true; return; }
    busy = true;
    clearTimeout(timer);
    try {
      if (view) await pollDetail(view); else await pollList();
      $('offline').textContent = '';
    } catch (e) { $('offline').textContent = `Cannot load: ${e.message}`; }
    busy = false;
    timer = setTimeout(tick, again ? 0 : 2000);
    again = false;
  }

  $('company').onchange = renderList;
  $('status').onchange = renderList;
  addEventListener('hashchange', route);
  route();
}

const CSS = `
:root { color-scheme: light dark; --line: #8884; --dim: #888; --ok: #1a7f37; --bad: #cf222e; --run: #0969da; --warn: #9a6700; }
body { margin: 0; padding: 16px 24px 40px; font: 14px/1.45 system-ui, sans-serif; }
h1 { font-size: 18px; margin: 0 0 12px; } h2 { font-size: 16px; margin: 12px 0 8px; overflow-wrap: anywhere; }
[hidden] { display: none !important; }
select { font: inherit; margin-right: 8px; }
#totals { margin: 10px 0; color: var(--dim); }
#offline { color: var(--bad); }
table { border-collapse: collapse; width: 100%; }
th, td { border-bottom: 1px solid var(--line); padding: 5px 8px; text-align: left; vertical-align: top; }
th.n, td.n { text-align: right; white-space: nowrap; }
td.pages { max-width: 220px; }
tr.row { cursor: pointer; } tr.row:hover { background: #8882; }
.badge { padding: 1px 8px; border-radius: 9px; border: 1px solid currentColor; font-size: 12px; white-space: nowrap; }
.ok { color: var(--ok); } .failed { color: var(--bad); } .running { color: var(--run); } .interrupted { color: var(--warn); }
.facts { display: flex; flex-wrap: wrap; gap: 8px 24px; margin-bottom: 12px; }
.label { color: var(--dim); font-size: 12px; margin-right: 6px; }
.step { border: 1px solid var(--line); border-radius: 6px; padding: 8px 10px; margin: 8px 0; }
.step.prompt { border-left: 4px solid var(--dim); }
.step.agent, .step.final { border-left: 4px solid var(--ok); }
.step.tool { border-left: 4px solid var(--run); }
.step.error { border-color: var(--bad); border-left: 4px solid var(--bad); }
.step.note, .step.think { color: var(--dim); }
.result { margin-top: 6px; border-top: 1px dashed var(--line); padding-top: 4px; }
.result.error, .denied { color: var(--bad); }
pre { white-space: pre-wrap; overflow-wrap: anywhere; margin: 4px 0; font: 12.5px/1.45 ui-monospace, Consolas, monospace; }
summary { cursor: pointer; color: var(--dim); }
.media { display: block; margin: 3px 0; }
`;

const HTML = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>OCR agents</title><style>${CSS}</style></head>
<body>
<div id="offline"></div>
<main id="list">
<h1>OCR agents</h1>
<select id="company"><option value="">All companies</option></select>
<select id="status"><option value="">All statuses</option><option>running</option><option>ok</option><option>failed</option><option>interrupted</option></select>
<div id="totals"></div>
<table>
<thead><tr><th>Company</th><th>File</th><th>Pages</th><th class="n">Try</th><th>Status</th><th>Started</th><th class="n">Duration</th><th class="n">Turns</th><th class="n">Tokens</th><th class="n">Cost</th></tr></thead>
<tbody id="rows"></tbody>
</table>
<p id="empty" hidden>No agents to show.</p>
</main>
<main id="detail" hidden>
<a href="#">&larr; All agents</a>
<div id="summary"></div>
<div id="steps"></div>
</main>
<script>(${client.toString()})();</script>
</body>
</html>`;

// ---------- Máy chủ ----------
function send(res, status, type, body, headers = {}) {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers });
  res.end(body);
}
const json = (res, data) => send(res, 200, 'application/json; charset=utf-8', JSON.stringify(data));
const notFound = (res) => send(res, 404, 'text/plain', 'Not found');

function sendPdf(res, symbol, file) {
  let target;
  try {
    symbol = decodeURIComponent(symbol);
    file = decodeURIComponent(file);
    // realpath chặn cả liên kết trỏ ra ngoài bctc/.
    const root = fs.realpathSync(SRC);
    target = fs.realpathSync(path.resolve(root, symbol, file));
    const inside = path.relative(root, target);
    if (!inside || inside.startsWith('..') || path.isAbsolute(inside) || !/\.pdf$/i.test(target) || !fs.statSync(target).isFile()) return notFound(res);
  } catch { return notFound(res); }
  res.writeHead(200, { 'Content-Type': 'application/pdf', 'Content-Length': fs.statSync(target).size, 'X-Content-Type-Options': 'nosniff' });
  fs.createReadStream(target).on('error', () => res.destroy()).pipe(res);
}

function handle(req, res) {
  // Chặn DNS rebinding: chỉ nhận yêu cầu gửi tới máy này.
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(req.headers.host ?? '')) return send(res, 403, 'text/plain', 'Forbidden');
  if (req.method !== 'GET') return send(res, 405, 'text/plain', 'Method not allowed');
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/') {
    return send(res, 200, 'text/html; charset=utf-8', HTML,
      { 'Content-Security-Policy': "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'" });
  }
  if (url.pathname === '/api/agents') return json(res, agents());
  const one = /^\/api\/agents\/([^/]+)$/.exec(url.pathname);
  if (one) {
    const id = one[1], agent = ID.test(id) ? row(id) : null;
    if (!agent) return notFound(res);
    const from = Math.max(0, Math.trunc(Number(url.searchParams.get('from'))) || 0);
    const lines = readLines(path.join(TRANSCRIPTS, `${id}.jsonl`));
    return json(res, { agent, events: lines.slice(from).map(parse), next: lines.length });
  }
  const pdf = /^\/pdf\/([^/]+)\/([^/]+)$/.exec(url.pathname);
  if (pdf) return sendPdf(res, pdf[1], pdf[2]);
  return notFound(res);
}

const port = Number(process.argv[2] ?? 4777);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('LỖI: cổng không hợp lệ. Cách dùng: node scripts/agent-view.mjs [cổng]');
  process.exit(1);
}
const server = http.createServer((req, res) => {
  try { handle(req, res); } catch (e) {
    console.error(`LỖI: ${req.url}: ${e.message}`);
    if (res.headersSent) res.destroy(); else send(res, 500, 'text/plain', 'Error');
  }
});
server.on('error', (e) => {
  console.error(`LỖI: ${e.code === 'EADDRINUSE' ? `cổng ${port} đang được dùng, chọn cổng khác` : e.message}`);
  process.exit(1);
});
server.listen(port, '127.0.0.1', () => console.log(`Xem các agent OCR tại http://127.0.0.1:${port}  (Ctrl+C để dừng)`));
