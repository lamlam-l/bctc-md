#!/usr/bin/env node
// Đổi tên các file giải nén trong bctc/ sang tên chuẩn: <báo cáo>__<LOẠI>_<NGÔN NGỮ>[_<số>].<đuôi>
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { ROOT, isSymbol, pool, writeFileList } from './lib.mjs';
import { isArchive } from './unpack.mjs';

const HELP = `
node scripts/rename.mjs plan <MÃ> [MÃ...] | all   lập kế hoạch, KHÔNG đổi tên
node scripts/rename.mjs apply                     đổi tên theo kế hoạch, bỏ qua mục còn "check"
node scripts/rename.mjs undo <MÃ> [MÃ...] | all   trả lại tên gốc theo nhật ký
Kế hoạch: .bctc-work/rename/plan.json, nhật ký: .bctc-work/rename/log.jsonl`;

const run = promisify(execFile);
const SRC = path.join(ROOT, 'bctc'), OUT = path.join(ROOT, 'bctc-md'), OCR = path.join(ROOT, '.bctc-work', 'ocr');
const DIR = path.join(ROOT, '.bctc-work', 'rename'), PLAN = path.join(DIR, 'plan.json'), LOG = path.join(DIR, 'log.jsonl');
const TYPES = ['BCTC', 'GIAITRINH', 'CBTT', 'KHAC'], LANGS = ['VI', 'EN'];
const NAME = /^([A-Z0-9]+_(?:Q[1-4]|Q[13]SX|6T|9T|CN)-\d{4}_(?:HN|R))__(.+)$/;
const STANDARD = new RegExp(`^(?:${TYPES.join('|')})_(?:${LANGS.join('|')})(?:_\\d+)?$`);
const die = (m) => { console.error(`LỖI: ${m}`); process.exit(1); };

function symbolsFrom(args) {
  const list = [...new Set(args.flatMap((a) => a.split(',')).map((s) => s.trim().toUpperCase()).filter(Boolean))];
  if (!list.length) die('phải có ít nhất một mã công ty, hoặc all');
  if (list.length === 1 && list[0] === 'ALL') return fs.readdirSync(SRC).filter((s) => isSymbol(s) && fs.statSync(path.join(SRC, s)).isDirectory());
  return list.filter((s) => {
    if (isSymbol(s) && fs.existsSync(path.join(SRC, s))) return true;
    console.log(`✗ ${s}: không có thư mục bctc/${s}`);
    process.exitCode = 1;
    return false;
  });
}

/** Đoán loại và ngôn ngữ từ tên gốc; null nếu tên không cho biết. */
function guess(original, symbol) {
  const plain = original.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase()
    .replace(/^\d+_[a-z0-9]+_\d{4}_\d+_\d+_[0-9a-f]{7}_/, '').replace(/^m88_\d{8}_/, '');
  const tokens = plain.split(/[^a-z0-9]+/).filter((t) => t && t !== symbol.toLowerCase());
  const s = tokens.join('');
  const has = (...t) => t.some((x) => tokens.includes(x));
  const viWords = /giaitrinh|baocao|congbo|congvan|uyquyen|bctc|tienganh|tiengviet|hopnhat|congtyme|riengle/;
  const enWords = /expla|financ|finacial|statement|disclos|notice|report|authorization|consolidated|separate/;
  let type = null;
  if (/giaitrinh|expla/.test(s) || has('gt')) type = 'GIAITRINH';
  else if (/uyquyen|authorization/.test(s)) type = 'KHAC';
  else if (/baocaotaichinh|bctc|bckt|financialstatement|finacialstate|financialreport/.test(s) || has('fs')) type = 'BCTC';
  else if (/cbtt|congbo|disclos|congvan/.test(s) || has('cv')) type = 'CBTT';
  const vi = has('vi', 'vn', 'tv', 'vie', 'envn', 'vien', 'tvta') || tokens.some((t) => /^\d*viet/.test(t)) || /tiengviet/.test(s);
  const en = has('en', 'eng') || tokens.some((t, i) => (t === 'ta' && tokens[i + 1] !== 'i') || /^\d*eng/.test(t)) || /tienganh/.test(s);
  // Có cả hai dấu hiệu là file song ngữ, tính là tiếng Việt.
  const lang = vi ? 'VI' : en ? 'EN' : enWords.test(s) ? 'EN' : viWords.test(s) ? 'VI' : null;
  const mixed = type === 'BCTC' && /cbtt|congbo|disclos/.test(s);
  const hn = /hopnhat|consol/.test(s), r = /rieng|congtyme|ctyme|separate|parent/.test(s);
  const scope = hn && !r ? 'HN' : r && !hn ? 'R' : null;
  return { type, lang, mixed, scope };
}

function writePlan(rows) {
  fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(PLAN, rows.length ? `[\n${rows.map((r) => ` ${JSON.stringify(r)}`).join(',\n')}\n]\n` : '[]\n');
}

async function plan(args) {
  const items = [];
  let done = 0;
  for (const symbol of symbolsFrom(args)) for (const f of fs.readdirSync(path.join(SRC, symbol)).sort()) {
    const ext = path.extname(f), m = NAME.exec(path.basename(f, ext));
    if (!m || isArchive(f)) continue;
    if (STANDARD.test(m[2])) { done++; continue; }
    items.push({ file: `${symbol}/${f}`, report: m[1], ...guess(m[2], symbol), pages: null });
  }
  await pool(items, 8, async (it) => {
    if (!/\.pdf$/i.test(it.file)) return;
    try { it.pages = Number(/^Pages:\s+(\d+)/m.exec((await run('pdfinfo', [path.join(SRC, it.file)], { windowsHide: true, timeout: 60_000 })).stdout)?.[1]) || null; } catch { /* để null, sẽ báo bên dưới */ }
  });
  const groups = Map.groupBy(items, (it) => it.report);
  for (const it of items) {
    // Công văn kèm báo cáo và công văn đứng riêng trùng dấu hiệu "cbtt ... bctc": phân biệt bằng số trang.
    if (it.mixed && it.pages && it.pages <= 5) it.type = 'CBTT';
  }
  const seen = (it) => groups.get(it.report).filter((x) => x.type === it.type && x.lang === it.lang && path.extname(x.file).toLowerCase() === path.extname(it.file).toLowerCase()).length;
  for (const it of items) {
    const why = [];
    if (!it.type) why.push('không rõ loại');
    if (!it.lang) why.push('không rõ ngôn ngữ');
    if (!/\.pdf$/i.test(it.file)) why.push('không phải PDF');
    else if (!it.pages) why.push('không đọc được PDF');
    else if (it.type === 'BCTC' && it.pages < 10) why.push('BCTC mà ít trang');
    else if (it.type && it.type !== 'BCTC' && it.pages > 10) why.push('công văn mà nhiều trang');
    if (it.scope && !it.report.endsWith(`_${it.scope}`)) why.push(`tên gốc ghi ${it.scope}, khác phạm vi báo cáo`);
    if (it.type && it.lang && seen(it) > 1) why.push('trùng loại và ngôn ngữ với file khác');
    it.check = why.join('; ');
  }
  const rows = items.map(({ file, type, lang, pages, check }) => ({ file, type, lang, pages, check }));
  writePlan(rows);
  const doubt = rows.filter((r) => r.check);
  console.log(`Đã chuẩn: ${done} | cần đổi: ${rows.length} | chắc chắn: ${rows.length - doubt.length} | phải kiểm tra: ${doubt.length}`);
  for (const r of doubt.slice(0, 60)) console.log(`? ${r.file}\n    ${r.type}_${r.lang}, ${r.pages ?? '?'} trang: ${r.check}`);
  if (doubt.length > 60) console.log(`... và ${doubt.length - 60} mục nữa`);
  console.log('Kế hoạch: .bctc-work/rename/plan.json');
}

/** Đổi tên file gốc cùng .md và thư mục OCR tạm tương ứng. Kiểm tra hết trước khi đổi để không dở dang. */
function move(symbol, from, to) {
  const stem = (f) => path.basename(f, path.extname(f));
  const pairs = [[path.join(SRC, symbol, from), path.join(SRC, symbol, to)]];
  if (/\.pdf$/i.test(from)) {
    pairs.push([path.join(OUT, symbol, `${stem(from)}.md`), path.join(OUT, symbol, `${stem(to)}.md`)]);
    pairs.push([path.join(OCR, symbol, stem(from)), path.join(OCR, symbol, stem(to))]);
  }
  const todo = pairs.filter(([a], i) => i === 0 || fs.existsSync(a));
  if (!fs.existsSync(todo[0][0])) throw new Error('không còn file');
  for (const [, b] of todo) if (fs.existsSync(b)) throw new Error(`đã có ${path.relative(ROOT, b)}`);
  const moved = [];
  try {
    for (const [a, b] of todo) { fs.renameSync(a, b); moved.push([a, b]); }
  } catch (e) {
    for (const [a, b] of moved.reverse()) fs.renameSync(b, a);
    throw e;
  }
  if (todo.some(([a]) => a.startsWith(OUT + path.sep))) writeFileList(symbol);
}

function apply() {
  if (!fs.existsSync(PLAN)) die('chưa có kế hoạch, chạy plan trước');
  let rows;
  try { rows = JSON.parse(fs.readFileSync(PLAN, 'utf8')); } catch (e) { die(`plan.json sai định dạng: ${e.message}`); }
  let ok = 0;
  const left = [];
  for (const r of rows) {
    const [symbol, file, ...rest] = String(r.file).split('/');
    const ext = path.extname(file ?? ''), m = NAME.exec(path.basename(file ?? '', ext));
    const fail = (why) => left.push({ r, why });
    if (!isSymbol(symbol) || !m || rest.length) { fail('tên file sai'); continue; }
    if (r.check) { fail(r.check); continue; }
    if (!TYPES.includes(r.type) || !LANGS.includes(r.lang)) { fail(`type phải là ${TYPES.join('/')}, lang phải là ${LANGS.join('/')}`); continue; }
    const taken = new Set(fs.readdirSync(path.join(SRC, symbol)).map((f) => f.toLowerCase()));
    const base = `${m[1]}__${r.type}_${r.lang}`;
    let to = base + ext.toLowerCase();
    for (let i = 2; taken.has(to.toLowerCase()); i++) to = `${base}_${i}${ext.toLowerCase()}`;
    try {
      move(symbol, file, to);
      fs.appendFileSync(LOG, `${JSON.stringify({ symbol, from: file, to })}\n`);
      ok++;
    } catch (e) { fail(e.message); }
  }
  console.log(`Đã đổi tên ${ok}, chưa đổi ${left.length}`);
  for (const { r, why } of left) console.log(`- ${r.file}: ${why}`);
  writePlan(left.map((x) => x.r)); // chỉ giữ mục chưa đổi, để sửa rồi chạy lại
  if (left.length) process.exitCode = 1;
}

function undo(args) {
  const symbols = new Set(symbolsFrom(args));
  const rows = fs.existsSync(LOG) ? fs.readFileSync(LOG, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];
  const keep = [];
  let ok = 0;
  for (const r of rows.reverse()) {
    if (!symbols.has(r.symbol)) { keep.push(r); continue; }
    try { move(r.symbol, r.to, r.from); ok++; } catch (e) { keep.push(r); console.log(`✗ ${r.symbol}/${r.to}: ${e.message}`); process.exitCode = 1; }
  }
  if (rows.length) fs.writeFileSync(LOG, keep.reverse().map((r) => `${JSON.stringify(r)}\n`).join(''));
  console.log(`Đã trả lại tên gốc cho ${ok} file`);
}

const [cmd, ...args] = process.argv.slice(2);
if (cmd === 'plan') await plan(args);
else if (cmd === 'apply') apply();
else if (cmd === 'undo') undo(args);
else { console.log(HELP); if (cmd && !/^(-h|--help)$/.test(cmd)) process.exitCode = 1; }
