#!/usr/bin/env node
// Hỗ trợ skill bctc-pdf-to-md: liệt kê PDF chưa chuyển, quét OCR tự động và ghép các trang đã OCR thành file .md.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { ROOT, isSymbol, pool, writeFileList } from './lib.mjs';
import { isArchive } from './unpack.mjs';
import { openOcr, fingerprint, isSame, difference } from './ocr.mjs';
import { findClaude, runAgent, stopAll } from './ocr-agents.mjs';

const HELP = `
node scripts/pdf-md.mjs todo <MÃ> [MÃ...]   liệt kê PDF chưa có .md, số trang và thư mục tạm
node scripts/pdf-md.mjs scan <MÃ> [MÃ...]   OCR tự động mọi PDF, tìm trang giống nhau, đặt trang mẫu vào thư mục tạm
node scripts/pdf-md.mjs ocr  <MÃ> [MÃ...]   làm trọn gói: scan, giao trang cho các agent bctc-ocr, ghép từng file, in tóm tắt
node scripts/pdf-md.mjs join <file.pdf>     kiểm tra đủ trang rồi ghép thành bctc-md/<MÃ>/<tên>.md, cập nhật files.txt
node scripts/pdf-md.mjs cost [MÃ...]        token, chi phí OCR đã dùng và dự toán cho các trang còn lại (không ghi mã: mọi mã đã có nhật ký)
node scripts/pdf-md.mjs list <MÃ> [MÃ...]   ghi lại bctc-md/<MÃ>/files.txt, liệt kê tên mọi file .md trong thư mục
Mỗi trang nằm ở <thư mục tạm>/pNNN.md; dòng đầu là <!-- mô tả trang -->, phần sau là nội dung.`;

const run = promisify(execFile);
const SRC = path.join(ROOT, 'bctc'), OUT = path.join(ROOT, 'bctc-md'), WORK = path.join(ROOT, '.bctc-work', 'ocr'), SCAN = path.join(ROOT, '.bctc-work', 'scan');
const LOG = path.join(ROOT, '.bctc-work', 'ocr-log');
const MAX_WORDS = 40; // mô tả trang nên dưới số từ này; dài hơn chỉ cảnh báo
const BATCH = 8;      // số trang tối đa mỗi agent: nhiều hơn thì prompt vượt 100.000 token, Haiku đắt gấp 5
const WORKERS = 6;    // số agent chạy cùng lúc
const TRIES = 3;      // số lần giao tối đa cho một nhóm trang
const die = (m) => { console.error(`LỖI: ${m}`); process.exit(1); };
const rel = (p) => path.relative(ROOT, p).replaceAll('\\', '/');
const pageFile = (n) => `p${String(n).padStart(3, '0')}.md`;

function paths(symbol, file) {
  const name = path.basename(file, path.extname(file));
  return { pdf: path.join(SRC, symbol, file), md: path.join(OUT, symbol, `${name}.md`), work: path.join(WORK, symbol, name) };
}

async function countPages(pdf) {
  const { stdout } = await run('pdfinfo', [pdf], { windowsHide: true, timeout: 60_000 });
  const n = Number(/^Pages:\s+(\d+)/m.exec(stdout)?.[1]);
  if (!n) throw new Error('không đọc được số trang');
  return n;
}

/** Đọc một trang; ném lỗi nếu thiếu hoặc sai định dạng. */
function readPage(work, n) {
  const file = path.join(work, pageFile(n));
  if (!fs.existsSync(file)) throw new Error('thiếu');
  const text = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').trim();
  const m = /^<!--([^\n]*?)-->[ \t]*(?:\n([\s\S]*))?$/.exec(text);
  const summary = m?.[1].trim();
  if (!summary) throw new Error('dòng đầu phải là <!-- mô tả trang -->');
  const body = (m[2] ?? '').trim();
  if (!body) throw new Error('không có nội dung (trang trắng thì ghi *(Trang trống)*)');
  if (/^ {0,3}([-_*])[ \t]*(?:\1[ \t]*){2,}$/m.test(body)) throw new Error('có đường kẻ ngang trong nội dung, chỉ được dùng ở cuối trang');
  return { summary, body, words: summary.split(/\s+/).length };
}

function checkPages(work, total) {
  const pages = [], bad = [];
  for (let n = 1; n <= total; n++) {
    try { pages.push(readPage(work, n)); } catch (e) { bad.push(`trang ${n}: ${e.message}`); }
  }
  return { pages, bad };
}

/** File _EN đã có file _VI cùng báo cáo và cùng loại thì không cần làm. */
const isExtraEn = (f, files) => /_EN\.pdf$/i.test(f) && files.some((x) => x.toUpperCase() === f.toUpperCase().replace(/_EN\.PDF$/, '_VI.PDF'));

function parseSymbols(args) {
  const symbols = [...new Set(args.flatMap((a) => a.split(',')).map((s) => s.trim().toUpperCase()).filter(Boolean))];
  if (!symbols.length) die('phải có ít nhất một mã công ty, ví dụ: /bctc-pdf-to-md FPT VCB');
  return symbols;
}

async function todo(args) {
  const symbols = parseSymbols(args);
  const items = [];
  for (const symbol of symbols) {
    const dir = path.join(SRC, symbol);
    if (!isSymbol(symbol) || !fs.existsSync(dir)) { console.log(`✗ ${symbol}: không có thư mục bctc/${symbol}`); process.exitCode = 1; continue; }
    const files = fs.readdirSync(dir).sort();
    const pdfs = files.filter((f) => /\.pdf$/i.test(f));
    const extra = pdfs.filter((f) => isExtraEn(f, pdfs));
    const left = pdfs.filter((f) => !extra.includes(f) && !fs.existsSync(paths(symbol, f).md));
    if (extra.length) console.log(`${symbol}: bỏ qua ${extra.length} file _EN đã có bản _VI`);
    console.log(`${symbol}: ${pdfs.length} PDF, đã có .md ${pdfs.length - left.length}, cần làm ${left.length}`);
    for (const f of files.filter(isArchive)) {
      const base = `${path.basename(f, path.extname(f))}__`;
      if (!files.some((x) => x.startsWith(base))) console.log(`  ! ${f} chưa giải nén: node scripts/download.mjs --unpack --symbols ${symbol}`);
    }
    items.push(...left.map((f) => paths(symbol, f)));
  }
  await pool(items, 8, async (it) => {
    try { it.total = await countPages(it.pdf); it.left = checkPages(it.work, it.total).bad.length; } catch (e) { it.error = e.message.split('\n')[0]; }
  });
  for (const it of items) {
    if (it.error) { console.log(`\n✗ ${rel(it.pdf)}\n  không đọc được PDF: ${it.error}`); process.exitCode = 1; continue; }
    fs.mkdirSync(it.work, { recursive: true });
    console.log(`\n- ${rel(it.pdf)}\n  số trang: ${it.total}, còn phải OCR: ${it.left}\n  thư mục tạm: ${rel(it.work)}`);
  }
}

/** Các trang đã xong của một PDF, lấy từ .md đã ghép hoặc từ thư mục tạm. */
function donePages({ md, work }, total) {
  const pages = new Map();
  if (fs.existsSync(md)) {
    const [toc, ...rest] = fs.readFileSync(md, 'utf8').replace(/\r\n/g, '\n').split('\n___\n');
    const summary = new Map([...toc.matchAll(/^- Trang (\d+): (.+)$/gm)].map((m) => [Number(m[1]), m[2]]));
    for (const part of rest) {
      const m = /^([\s\S]*)\n\nTrang (\d+)\s*$/.exec(part);
      if (m) pages.set(Number(m[2]), { summary: summary.get(Number(m[2])) ?? '', body: m[1].trim() });
    }
    return pages;
  }
  for (let n = 1; n <= total; n++) try { pages.set(n, readPage(work, n)); } catch { /* chưa xong */ }
  return pages;
}

/** Trả về các trang mẫu cần OCR trước: [{ pdf, pages }]. */
async function scan(args) {
  const symbols = parseSymbols(args), need = [];
  const ocr = await openOcr().catch((e) => die(e.message));
  for (const symbol of symbols) {
    const dir = path.join(SRC, symbol);
    if (!isSymbol(symbol) || !fs.existsSync(dir)) { console.log(`✗ ${symbol}: không có thư mục bctc/${symbol}`); process.exitCode = 1; continue; }
    const docs = [], pages = [];
    for (const f of fs.readdirSync(dir).filter((x, _, all) => /\.pdf$/i.test(x) && !isExtraEn(x, all)).sort()) {
      const doc = { file: f, ...paths(symbol, f), scan: path.join(SCAN, symbol, path.basename(f, path.extname(f))) };
      try { doc.total = await countPages(doc.pdf); } catch (e) { console.log(`✗ ${rel(doc.pdf)}: ${e.message.split('\n')[0]}`); process.exitCode = 1; continue; }
      docs.push(doc);
      fs.mkdirSync(doc.scan, { recursive: true });
      doc.done = donePages(doc, doc.total);
      for (let n = 1; n <= doc.total; n++) pages.push({ doc, n, txt: path.join(doc.scan, pageFile(n).replace('.md', '.txt')) });
    }
    const left = pages.filter((p) => !fs.existsSync(p.txt));
    console.log(`${symbol}: ${docs.length} PDF, ${pages.length} trang, cần quét ${left.length}`);
    let n = 0;
    await pool(left, Math.max(1, Math.floor(os.cpus().length * 0.6)), async (p) => {
      try {
        const text = await ocr(p.doc.pdf, p.n);
        fs.writeFileSync(`${p.txt}.tmp`, text);
        fs.renameSync(`${p.txt}.tmp`, p.txt);
      } catch (e) { console.log(`  ✗ ${p.doc.file} trang ${p.n}: ${e.message.split('\n')[0]}`); process.exitCode = 1; }
      if (++n % 100 === 0) console.log(`  đã quét ${n}/${left.length}`);
    });

    // Gom trang giống nhau; trang đã OCR xong được chọn làm mẫu trước.
    const groups = [];
    const ready = pages.filter((p) => fs.existsSync(p.txt)).map((p) => ({ ...p, fp: fingerprint(fs.readFileSync(p.txt, 'utf8')) }));
    ready.sort((a, b) => b.doc.done.has(b.n) - a.doc.done.has(a.n));
    for (const p of ready) {
      const g = groups.find((x) => isSame(x[0].fp, p.fp));
      if (g) g.push(p); else groups.push([p]);
    }
    const first = new Map(), reuse = new Map();
    for (const [head, ...others] of groups) {
      const todo = others.filter((p) => !p.doc.done.has(p.n));
      if (!todo.length) continue;
      const src = head.doc.done.get(head.n);
      if (!src) { first.set(head.doc, [...(first.get(head.doc) ?? []), head.n]); continue; }
      for (const p of todo) {
        const d = difference(p.fp, head.fp);
        const show = (w) => w.join(' ') || '(không)';
        fs.mkdirSync(p.doc.work, { recursive: true });
        fs.writeFileSync(path.join(p.doc.work, pageFile(p.n).replace('.md', '.mau.md')),
          `<!-- MẪU: ${head.doc.file} trang ${head.n}. Bản quét trang này có thêm: ${show(d.here)} | trang mẫu có thêm: ${show(d.there)} -->\n<!-- ${src.summary} -->\n\n${src.body}\n`);
        reuse.set(p.doc, [...(reuse.get(p.doc) ?? []), p.n]);
      }
    }
    const list = (m) => docs.filter((d) => m.has(d)).map((d) => `  - ${rel(d.pdf)}: trang ${m.get(d).sort((a, b) => a - b).join(', ')}`).join('\n') || '  (không có)';
    console.log(`Bản quét: ${rel(path.join(SCAN, symbol))}/<tên>/pNNN.txt`);
    console.log(`Trang mẫu cần OCR trước:\n${list(first)}`);
    console.log(`Trang đã có mẫu pNNN.mau.md để tái sử dụng:\n${list(reuse)}`);
    for (const [doc, ns] of first) need.push({ pdf: doc.pdf, pages: ns });
  }
  return need;
}

async function join(arg) {
  if (!arg) die('thiếu đường dẫn file PDF');
  const pdf = path.resolve(ROOT, arg);
  const [symbol, file, ...rest] = path.relative(SRC, pdf).split(path.sep);
  if (!isSymbol(symbol) || !file || rest.length || !/\.pdf$/i.test(file) || !fs.existsSync(pdf)) die(`không phải file bctc/<MÃ>/<tên>.pdf: ${arg}`);
  try { console.log(await joinPdf(symbol, file)); } catch (e) { die(e.message); }
}

async function joinPdf(symbol, file) {
  const { pdf, md, work } = paths(symbol, file);
  if (fs.existsSync(md)) { writeFileList(symbol); return `Đã có ${rel(md)}, giữ nguyên`; }
  const total = await countPages(pdf);
  const { pages, bad } = checkPages(work, total);
  if (bad.length) throw new Error(`chưa ghép được ${file} (${bad.length}/${total} trang lỗi):\n${bad.map((b) => `  - ${b}`).join('\n')}`);
  const toc = pages.map((p, i) => `- Trang ${i + 1}: ${p.summary}`).join('\n');
  const body = pages.map((p, i) => `${p.body}\n\nTrang ${i + 1}\n\n___\n`).join('\n');
  fs.mkdirSync(path.dirname(md), { recursive: true });
  const tmp = path.join(work, 'joined.tmp');
  fs.writeFileSync(tmp, `## **nội dung trang**\n\n${toc}\n\n___\n\n${body}`);
  fs.renameSync(tmp, md); // có .md nghĩa là đã xong trọn vẹn
  writeFileList(symbol);
  try { fs.rmSync(work, { recursive: true, force: true, maxRetries: 5 }); } catch { /* đã ghép xong, dọn sau */ }
  const long = pages.flatMap((p, i) => (p.words >= MAX_WORDS ? [i + 1] : []));
  return `✓ ${rel(md)} (${total} trang)${long.length ? `, mô tả từ ${MAX_WORDS} từ trở lên ở trang ${long.join(', ')} (không cần sửa)` : ''}`;
}

/** Chia đều thành các nhóm không quá BATCH trang, tránh nhóm cuối chỉ có 1-2 trang. */
function split(pages) {
  const k = Math.ceil(pages.length / BATCH);
  return Array.from({ length: k }, (_, i) => pages.slice(Math.floor((i * pages.length) / k), Math.floor(((i + 1) * pages.length) / k)));
}

/** Đọc dòng `NHÃN: 3, 7 (lý do)` trong câu trả lời của agent; null nếu không có dòng đó. */
function field(text, label) {
  const v = new RegExp(`^[\\s*\`-]*${label}[*\`]*:[*\`]*(.*)$`, 'mi').exec(text)?.[1].trim();
  if (v === undefined) return null;
  return /^không(?![\p{L}\p{N}])/iu.test(v) ? '' : v;
}
const pageList = (v) => [...new Set((v ?? '').replace(/\([^)]*\)/g, '').match(/\d+/g)?.map(Number) ?? [])];

/** Cộng token và chi phí của các agent trong nhật ký, từ thời điểm since (mặc định: tất cả). */
function spent(symbols, since = '') {
  const s = { agents: 0, tokens: 0, cost: 0, pages: 0, unknown: 0 }, pages = new Set();
  for (const symbol of symbols) {
    const file = path.join(LOG, `${symbol}.jsonl`);
    if (!fs.existsSync(file)) continue;
    for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
      let e;
      try { e = JSON.parse(line); } catch { continue; } // dòng trống hoặc ghi dở
      if (e.time < since) continue;
      s.agents++; s.tokens += e.tokens; s.cost += e.cost;
      if (!e.tokens) s.unknown++;
      if (e.done) for (const n of e.pages) pages.add(`${e.file}:${n}`); // trang làm lại chỉ tính một lần
    }
  }
  s.pages = pages.size;
  return s;
}
const usd = (v, d = 2) => `$${v.toFixed(d)}`;
const million = (v) => `${(v / 1e6).toFixed(2)} triệu token`;
const showSpent = (s) => `${s.agents} agent, ${s.pages} trang, ${million(s.tokens)}, ~${usd(s.cost)}`
  + (s.pages ? ` (mỗi trang ~${Math.round(s.tokens / s.pages).toLocaleString('en-US')} token, ~${usd(s.cost / s.pages, 4)})` : '')
  + (s.unknown ? `; ${s.unknown} agent bị ngắt, không rõ token` : '');

async function cost(args) {
  const logged = fs.existsSync(LOG) ? fs.readdirSync(LOG).filter((f) => f.endsWith('.jsonl')).map((f) => f.slice(0, -6)).sort() : [];
  const symbols = args.length ? parseSymbols(args) : logged;
  const all = spent(logged);
  let left = 0;
  for (const symbol of symbols) {
    const dir = path.join(SRC, symbol);
    if (!isSymbol(symbol) || !fs.existsSync(dir)) { console.log(`✗ ${symbol}: không có thư mục bctc/${symbol}`); process.exitCode = 1; continue; }
    let n = 0;
    const pdfs = fs.readdirSync(dir).filter((f, _, list) => /\.pdf$/i.test(f) && !isExtraEn(f, list) && !fs.existsSync(paths(symbol, f).md));
    await pool(pdfs, 8, async (f) => {
      const p = paths(symbol, f);
      try { const total = await countPages(p.pdf); n += checkPages(p.work, total).bad.length; } catch (e) { console.log(`✗ ${rel(p.pdf)}: ${e.message.split('\n')[0]}`); process.exitCode = 1; }
    });
    left += n;
    console.log(`${symbol}: đã dùng ${showSpent(spent([symbol]))}; còn ${n} trang`);
  }
  if (symbols.length > 1) console.log(`Tổng đã dùng: ${showSpent(spent(symbols))}`);
  if (!all.pages) console.log('Chưa có nhật ký OCR nào để dự toán.');
  else for (const [name, n] of [[`${left} trang còn lại`, left], ['mỗi 1.000 trang', 1000]]) {
    if (n) console.log(`Dự toán ${name}: ~${million((n * all.tokens) / all.pages)}, ~${usd((n * all.cost) / all.pages)} (theo trung bình ${all.pages} trang đã làm)`);
  }
  console.log('Chi phí quy theo giá API, chỉ gồm các agent OCR, chưa gồm agent chính.');
}

async function ocr(args) {
  const symbols = parseSymbols(args), started = new Date().toISOString();
  let claude;
  try { claude = findClaude(); } catch (e) { die(e.message); }
  fs.mkdirSync(LOG, { recursive: true });
  const lock = path.join(LOG, 'running.pid');
  const old = fs.existsSync(lock) ? Number(fs.readFileSync(lock, 'utf8')) : 0;
  if (old) { let alive = true; try { process.kill(old, 0); } catch { alive = false; } if (alive) die(`lệnh ocr khác đang chạy (pid ${old}). Nếu không phải, xóa ${rel(lock)}`); }
  fs.writeFileSync(lock, String(process.pid));
  process.on('exit', () => { stopAll(); fs.rmSync(lock, { force: true }); });
  for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(sig, () => process.exit(1));

  const notes = [];           // điều cần báo người dùng
  const redone = new Set();   // trang đã được chép lại một lần
  let stop = '', idle = 0;    // idle: số agent liên tiếp hỏng mà không xong trang nào

  /** Giao một nhóm trang, tự giao lại phần còn thiếu, sai định dạng hoặc cần chép lại. */
  async function work({ symbol, file, total, pages, dir }) {
    const { pdf } = paths(symbol, file), slash = (p) => p.replaceAll('\\', '/');
    const failed = (list) => list.flatMap((n) => { try { readPage(dir, n); return []; } catch (e) { return [{ n, why: e.message }]; } });
    let reread = [];
    for (let t = 1; t <= TRIES && !stop; t++) {
      const bad = failed(pages);
      if (!bad.length) return;
      const wrong = bad.filter((b) => b.why !== 'thiếu');
      const prompt = [
        `PDF: ${slash(pdf)} (cả file ${total} trang)`,
        `Thư mục tạm: ${slash(dir)}`,
        `Chỉ làm các trang: ${bad.map((b) => b.n).join(', ')}.`,
        `Bản quét tự động, chỉ để tham khảo, không chép số từ đây: ${slash(path.join(SCAN, symbol, path.basename(file, path.extname(file))))}/pNNN.txt`,
        ...(wrong.length ? [`Các trang sau đã có nhưng sai định dạng, chỉ sửa đúng lỗi này: ${wrong.map((b) => `trang ${b.n}: ${b.why}`).join('; ')}`] : []),
        ...(reread.length ? [`Chép mới hoàn toàn từ ảnh các trang ${reread.join(', ')}: bản trước có số suy ra, không đọc từ ảnh. Xuất ảnh 300 dpi và phóng to để đọc từng số. Không mở file .rejected, không dùng mẫu.`] : []),
      ].join('\n');
      const r = await runAgent(claude, { cwd: dir, prompt, meta: { symbol, file, pages: bad.map((b) => b.n), try: t } });
      const ok = bad.length - failed(pages).length;
      fs.appendFileSync(path.join(LOG, `${symbol}.jsonl`), `${JSON.stringify({ time: new Date().toISOString(), file, pages: bad.map((b) => b.n), try: t, done: ok, ...r })}\n`);
      console.log(`  ${file} trang ${bad.map((b) => b.n).join(',')}: xong ${ok}/${bad.length}${r.ok ? '' : ` - LỖI: ${r.error}`}`);
      idle = ok ? 0 : idle + 1;
      if (idle >= 3) { stop ||= `3 agent liên tiếp không xong trang nào, lỗi cuối: ${r.error || r.text.slice(0, 200)}`; return; }
      if (!r.ok) continue;
      const again = field(r.text, 'CHÉP LẠI'), blank = field(r.text, 'KHÔNG ĐỌC ĐƯỢC'), doubt = field(r.text, 'NGHI NGỜ');
      if (again === null || blank === null || doubt === null) notes.push(`${file}: agent trả lời sai mẫu: ${r.text.replace(/\s+/g, ' ').slice(0, 300)}`);
      const mine = pageList(again).filter((n) => pages.includes(n) && fs.existsSync(path.join(dir, pageFile(n))));
      const redo = t < TRIES ? mine.filter((n) => !redone.has(`${file}:${n}`)) : [];
      const kept = mine.filter((n) => !redo.includes(n));
      if (kept.length) notes.push(`${file}: trang ${kept.join(', ')} vẫn có số không đọc trực tiếp từ ảnh`);
      for (const n of redo) {
        redone.add(`${file}:${n}`);
        fs.renameSync(path.join(dir, pageFile(n)), path.join(dir, `${pageFile(n)}.rejected`));
      }
      reread = redo;
      if (blank) notes.push(`${file}: có chỗ không đọc được ở trang ${blank}`);
      if (doubt) notes.push(`${file}: số liệu nghi ngờ ở trang ${doubt}`);
    }
  }

  const info = async (symbol, file) => {
    const p = paths(symbol, file);
    if (fs.existsSync(p.md)) return null;
    fs.mkdirSync(p.work, { recursive: true });
    return { symbol, file, dir: p.work, total: await countPages(p.pdf) };
  };

  for (const symbol of symbols) {
    if (stop) break;
    const src = path.join(SRC, symbol);
    if (!isSymbol(symbol) || !fs.existsSync(src)) { notes.push(`${symbol}: không có thư mục bctc/${symbol}`); continue; }

    // Trang giống nhau ở nhiều file: làm một bản trước, các file khác dùng làm mẫu.
    for (let round = 0; round < 2 && !stop; round++) {
      const jobs = [];
      for (const { pdf, pages } of await scan([symbol])) {
        const it = await info(symbol, path.basename(pdf));
        if (it) jobs.push(...split(pages).map((x) => ({ ...it, pages: x })));
      }
      if (!jobs.length) break;
      console.log(`${symbol}: ${jobs.length} nhóm trang mẫu`);
      await pool(jobs, WORKERS, async (j) => { if (!stop) await work(j); });
    }

    // Các trang còn lại, lần lượt từng PDF; nhóm cuối của PDF nào xong thì ghép PDF đó.
    const jobs = [], left = new Map();
    const pdfs = fs.readdirSync(src).filter((f) => /\.pdf$/i.test(f)).sort();
    for (const file of pdfs.filter((f) => !isExtraEn(f, pdfs))) {
      let it;
      try { it = await info(symbol, file); } catch (e) { notes.push(`${file}: không đọc được PDF: ${e.message.split('\n')[0]}`); continue; }
      if (!it) continue;
      const need = [];
      for (let n = 1; n <= it.total; n++) try { readPage(it.dir, n); } catch { need.push(n); }
      const parts = need.length ? split(need) : [[]];
      left.set(file, parts.length);
      jobs.push(...parts.map((pages) => ({ ...it, pages })));
    }
    if (!stop) console.log(`${symbol}: ${left.size} PDF, ${jobs.filter((j) => j.pages.length).length} nhóm trang`);
    await pool(jobs, WORKERS, async (j) => {
      if (stop) return;
      if (j.pages.length) await work(j);
      left.set(j.file, left.get(j.file) - 1);
      if (left.get(j.file) || stop) return;
      try { console.log(await joinPdf(symbol, j.file)); } catch (e) { notes.push(e.message); }
    });
  }

  console.log('\n=== TÓM TẮT ===');
  for (const s of symbols) {
    const dir = path.join(SRC, s);
    if (!isSymbol(s) || !fs.existsSync(dir)) continue;
    const pdfs = fs.readdirSync(dir).filter((f, _, all) => /\.pdf$/i.test(f) && !isExtraEn(f, all));
    const missing = pdfs.filter((f) => !fs.existsSync(paths(s, f).md));
    console.log(`${s}: đã có .md ${pdfs.length - missing.length}/${pdfs.length}${missing.length ? `, chưa xong: ${missing.join(', ')}` : ''}`);
    if (missing.length) process.exitCode = 1;
    console.log(`  OCR lần này: ${showSpent(spent([s], started))}`);
    console.log(`  OCR cộng dồn: ${showSpent(spent([s]))}`);
  }
  console.log('Chi phí quy theo giá API, chỉ gồm các agent OCR, chưa gồm agent chính.');
  if (stop) { console.log(`DỪNG SỚM: ${stop}\nChạy lại cùng lệnh để làm tiếp, trang đã xong vẫn còn.`); process.exitCode = 1; }
  console.log(`Cần báo người dùng:\n${notes.map((n) => `- ${n}`).join('\n') || '  (không có)'}`);
}

function list(args) {
  for (const symbol of parseSymbols(args)) {
    const n = isSymbol(symbol) ? writeFileList(symbol) : 0;
    if (n) console.log(`✓ bctc-md/${symbol}/files.txt (${n} file)`);
    else { console.log(`✗ ${symbol}: chưa có file .md nào`); process.exitCode = 1; }
  }
}

const [cmd, ...args] = process.argv.slice(2);
if (cmd === 'todo') await todo(args);
else if (cmd === 'scan') await scan(args);
else if (cmd === 'ocr') await ocr(args);
else if (cmd === 'join') await join(args[0]);
else if (cmd === 'cost') await cost(args);
else if (cmd === 'list') list(args);
else { console.log(HELP); if (cmd && !/^(-h|--help)$/.test(cmd)) process.exitCode = 1; }
