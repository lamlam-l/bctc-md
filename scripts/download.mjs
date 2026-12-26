#!/usr/bin/env node
// Tải BCTC trong company_list.json về bctc/<MÃ>/. Chạy --help để xem cách dùng.
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { DEFAULT_JSON, HEADERS, PERIODS, ROOT, SCOPES, baseName, errText, isSymbol, mutate, pool, readJson, reportId, sleep, sniffExt } from './lib.mjs';
import { isArchive, unpack } from './unpack.mjs';

const HELP = `
node scripts/download.mjs [tùy chọn]
  --symbols TCB,FPT     chỉ tải các mã này
  --from-year 2025      từ năm      --to-year 2026   đến năm
  --periods CN,6T       chỉ các kỳ: ${PERIODS.join(' ')}
  --scope HN            chỉ hợp nhất (HN) hoặc riêng (R)
  --limit 20            tải tối đa n file
  --concurrency 3       số file tải song song
  --dry-run             chỉ đếm, không tải
  --unpack              không tải, chỉ giải nén các file .zip/.rar/.7z đã có
  --file <json>  --out <thư mục>
File nén tải về được tự giải nén ra cùng thư mục, file nén gốc vẫn giữ.
Ctrl+C để dừng; chạy lại sẽ tải tiếp phần còn thiếu.
Báo cáo có downloaded: true được bỏ qua, kể cả khi file đã bị xóa khỏi bctc/ (chủ động xóa cho nhẹ).`;

const { values: o } = parseArgs({
  options: {
    file: { type: 'string', default: DEFAULT_JSON }, out: { type: 'string', default: path.join(ROOT, 'bctc') },
    symbols: { type: 'string' }, periods: { type: 'string' }, scope: { type: 'string' },
    'from-year': { type: 'string' }, 'to-year': { type: 'string' }, limit: { type: 'string' },
    concurrency: { type: 'string', default: '3' }, 'dry-run': { type: 'boolean' }, unpack: { type: 'boolean' }, help: { type: 'boolean', short: 'h' },
  },
});
if (o.help) { console.log(HELP); process.exit(0); }

const die = (m) => { console.error(`LỖI: ${m}`); process.exit(1); };
const num = (k, dflt) => {
  if (o[k] === undefined) return dflt;
  const n = Number(o[k]);
  return Number.isInteger(n) && n > 0 ? n : die(`--${k} phải là số nguyên dương`);
};
const set = (v) => v && new Set(v.toUpperCase().split(',').map((s) => s.trim()));
const symbols = set(o.symbols), periods = set(o.periods), scopes = set(o.scope);
for (const p of periods ?? []) if (!PERIODS.includes(p)) die(`--periods không hợp lệ: ${p}`);
for (const s of scopes ?? []) if (!SCOPES.includes(s)) die(`--scope không hợp lệ: ${s}`);
const from = num('from-year', 0), to = num('to-year', 9999), limit = num('limit', Infinity), concurrency = num('concurrency', 3);

let data;
try { data = readJson(o.file); } catch (e) { die(`không đọc được ${o.file}: ${e.message}`); }
for (const s of symbols ?? []) if (!data.companies.some((c) => c.symbol === s)) die(`không có mã ${s} trong danh sách`);

const companies = data.companies.filter((c) => isSymbol(c.symbol) && (!symbols || symbols.has(c.symbol)));

if (o.unpack) {
  let ok = 0, bad = 0;
  for (const { symbol } of companies) {
    const dir = path.join(o.out, symbol);
    // Bỏ qua file có "__": đó là file đã giải nén ra.
    const names = fs.existsSync(dir) ? fs.readdirSync(dir) : [];
    // Đã giải nén rồi thì thôi: file có thể đã được đổi tên (scripts/rename.mjs), giải nén lại sẽ bị trùng.
    const unpacked = (n) => names.some((x) => x.startsWith(`${path.basename(n, path.extname(n))}__`));
    for (const f of names.filter((n) => isArchive(n) && !n.includes('__') && !unpacked(n))) {
      if (o['dry-run']) { console.log(`${symbol}/${f}`); continue; }
      try { console.log(`✓ ${symbol}/${f}: ${(await unpack(path.join(dir, f))).length} file`); ok++; }
      catch (e) { console.log(`✗ ${symbol}/${f}: ${errText(e)}`); bad++; }
    }
  }
  console.log(`Đã giải nén ${ok}, lỗi ${bad}`);
  process.exit(bad ? 1 : 0);
}

let already = 0;
let queue = [];
for (const c of companies) for (const r of c.reports ?? []) {
  if (r.year < from || r.year > to || (periods && !periods.has(r.period)) || (scopes && !scopes.has(r.scope))) continue;
  if (!Number.isInteger(r.year) || !PERIODS.includes(r.period) || !SCOPES.includes(r.scope)) { console.warn(`Bỏ qua mục sai định dạng: ${c.symbol} ${reportId(r)}`); continue; }
  if (r.downloaded === true) already++; // cố ý không kiểm tra file còn trên đĩa: người dùng có thể đã xóa cho nhẹ
  else queue.push({ symbol: c.symbol, r });
}
const pending = queue.length;
queue = queue.slice(0, limit);
console.log(`Công ty: ${companies.length} | đã tải trước đó: ${already} | còn thiếu: ${pending} | lần này tải: ${queue.length}`);
if (o['dry-run']) process.exit(0);

fs.mkdirSync(o.out, { recursive: true });
for (const c of companies) fs.mkdirSync(path.join(o.out, c.symbol), { recursive: true });

// ---- hiển thị ----
const tty = process.stdout.isTTY;
const start = Date.now();
const active = new Map();
let done = 0, okCount = 0, bytes = 0, stopping = false, fatal = null;
const failed = [];
const unpackFailed = [];
const mb = (n) => `${(n / 1048576).toFixed(1)}MB`;
const clock = (s) => (Number.isFinite(s) ? `${Math.floor(s / 3600)}h${String(Math.floor(s / 60) % 60).padStart(2, '0')}m${String(Math.floor(s) % 60).padStart(2, '0')}s` : '--');
function draw() {
  if (!tty) return;
  const sec = (Date.now() - start) / 1000;
  const line = `[${done}/${queue.length}] ${Math.floor((done / (queue.length || 1)) * 100)}% | ${mb(bytes)} | ${mb(bytes / sec)}/s | còn ~${clock(done ? (sec / done) * (queue.length - done) : NaN)} | `
    + [...active].map(([n, a]) => `${n} ${a.total ? `${Math.floor((a.got / a.total) * 100)}%` : mb(a.got)}`).join(', ');
  process.stdout.write(`\r\x1b[2K${line.slice(0, (process.stdout.columns || 100) - 1)}`);
}
function log(m) { if (tty) process.stdout.write('\r\x1b[2K'); console.log(m); draw(); }

// ---- ghi trạng thái theo lô, luôn đọc lại JSON mới nhất trước khi ghi ----
let updates = [];
let flushing = Promise.resolve();
function flush() {
  flushing = flushing.then(async () => {
    if (!updates.length) return;
    const batch = updates;
    updates = [];
    try {
      await mutate(o.file, (d) => {
        const idx = new Map(d.companies.map((c) => [c.symbol, new Map(c.reports.map((r) => [reportId(r), r]))]));
        for (const { symbol, id } of batch) {
          const r = idx.get(symbol)?.get(id);
          if (r) r.downloaded = true;
        }
      });
    } catch (e) {
      updates = batch.concat(updates); // giữ lại để thử ở lần ghi sau
      log(`! Chưa ghi được JSON, sẽ thử lại: ${e.message}`);
    }
  });
  return flushing;
}

async function fetchTo(url, part, a) {
  const ctl = new AbortController();
  let timer;
  const alive = () => { clearTimeout(timer); timer = setTimeout(() => ctl.abort(new DOMException('timeout', 'TimeoutError')), 60_000); };
  let fh;
  try {
    alive();
    const res = await fetch(url, { headers: HEADERS, signal: ctl.signal });
    if (!res.ok) throw Object.assign(new Error(`HTTP ${res.status}`), { permanent: res.status < 500 && res.status !== 429 });
    a.total = res.headers.get('content-encoding') ? 0 : Number(res.headers.get('content-length')) || 0;
    fh = await fs.promises.open(part, 'w');
    let head = Buffer.alloc(0);
    for await (const chunk of res.body ?? []) {
      alive();
      if (head.length < 1024) head = Buffer.concat([head, chunk]);
      await fh.writeFile(chunk);
      a.got += chunk.length;
      bytes += chunk.length;
    }
    if (a.total && a.got !== a.total) throw new Error('file tải về bị thiếu');
    const ext = sniffExt(head, url);
    if (!ext) throw Object.assign(new Error('không phải file tài liệu'), { permanent: true });
    return ext;
  } finally {
    clearTimeout(timer);
    await fh?.close();
  }
}

async function downloadOne({ symbol, r }) {
  if (stopping) return;
  const name = baseName(symbol, r);
  const part = path.join(o.out, symbol, `${name}.part`);
  const a = { got: 0, total: 0 };
  active.set(name, a);
  let error = 'không có link';
  let result = null;
  outer: for (const url of [r.url, r.backup_url].filter(Boolean)) {
    for (let t = 0; t < 3; t++) {
      if (t) await sleep(2000 * t);
      if (stopping) break outer;
      a.got = 0;
      try {
        const file = `${name}.${await fetchTo(url, part, a)}`;
        fs.renameSync(part, path.join(o.out, symbol, file));
        result = { file, url };
        break outer;
      } catch (e) {
        error = errText(e);
        if (e.code === 'ENOSPC') { fatal = 'hết dung lượng ổ đĩa'; stopping = true; break outer; }
        if (e.permanent) break;
      }
    }
  }
  fs.rmSync(part, { force: true });
  active.delete(name);
  if (!result && stopping) return;
  done++;
  const n = `[${done}/${queue.length}]`;
  if (result) {
    okCount++;
    updates.push({ symbol, id: reportId(r) });
    log(`${n} ✓ ${symbol}/${result.file} (${mb(a.got)})${result.url === r.url ? '' : ' [link dự phòng]'}`);
    if (isArchive(result.file)) {
      try { log(`  giải nén ${result.file}: ${(await unpack(path.join(o.out, symbol, result.file))).length} file`); }
      catch (e) { unpackFailed.push(`${symbol}/${result.file}: ${errText(e)}`); }
    }
  } else {
    failed.push(`${name}: ${error}`);
    log(`${n} ✗ ${name}: ${error}`);
  }
  if (updates.length >= 20) await flush();
}

process.on('SIGINT', () => {
  if (stopping) process.exit(130);
  stopping = true;
  log('Đang dừng: chờ các file đang tải xong rồi lưu (Ctrl+C lần nữa để thoát ngay)...');
});
const drawTimer = setInterval(draw, 500);
const saveTimer = setInterval(flush, 15_000);
await pool(queue, concurrency, downloadOne);
clearInterval(drawTimer);
clearInterval(saveTimer);
await flush();
if (updates.length) await flush();

if (tty) process.stdout.write('\r\x1b[2K');
console.log(`\n${stopping ? 'Đã dừng' : 'Xong'}: tải được ${okCount}, lỗi ${failed.length}, ${mb(bytes)}, ${clock((Date.now() - start) / 1000)}`);
if (failed.length) console.log(`File lỗi (chạy lại để thử lại, hoặc dùng skill bctc-update để tìm link khác):\n${failed.map((f) => `  - ${f}`).join('\n')}`);
if (unpackFailed.length) console.log(`Chưa giải nén được (file nén vẫn còn, thử lại bằng --unpack):\n${unpackFailed.map((f) => `  - ${f}`).join('\n')}`);
if (fatal) console.error(`LỖI: ${fatal}`);
if (updates.length) console.error(`LỖI: ${updates.length} trạng thái chưa ghi được vào JSON`);
if (failed.length || fatal || updates.length) process.exitCode = 1;
