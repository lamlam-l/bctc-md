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

const HELP = `
node scripts/pdf-md.mjs todo <MÃ> [MÃ...]   liệt kê PDF chưa có .md, số trang và thư mục tạm
node scripts/pdf-md.mjs scan <MÃ> [MÃ...]   OCR tự động mọi PDF, tìm trang giống nhau, đặt trang mẫu vào thư mục tạm
node scripts/pdf-md.mjs join <file.pdf>     kiểm tra đủ trang rồi ghép thành bctc-md/<MÃ>/<tên>.md, cập nhật files.txt
node scripts/pdf-md.mjs list <MÃ> [MÃ...]   ghi lại bctc-md/<MÃ>/files.txt, liệt kê tên mọi file .md trong thư mục
Mỗi trang nằm ở <thư mục tạm>/pNNN.md; dòng đầu là <!-- mô tả trang -->, phần sau là nội dung.`;

const run = promisify(execFile);
const SRC = path.join(ROOT, 'bctc'), OUT = path.join(ROOT, 'bctc-md'), WORK = path.join(ROOT, '.bctc-work', 'ocr'), SCAN = path.join(ROOT, '.bctc-work', 'scan');
const MAX_WORDS = 40; // mô tả trang phải dưới số từ này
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
  const words = summary.split(/\s+/).length;
  if (words >= MAX_WORDS) throw new Error(`mô tả dài ${words} từ, phải dưới ${MAX_WORDS}`);
  const body = (m[2] ?? '').trim();
  if (!body) throw new Error('không có nội dung (trang trắng thì ghi *(Trang trống)*)');
  if (/^ {0,3}([-_*])[ \t]*(?:\1[ \t]*){2,}$/m.test(body)) throw new Error('có đường kẻ ngang trong nội dung, chỉ được dùng ở cuối trang');
  return { summary, body };
}

function checkPages(work, total) {
  const pages = [], bad = [];
  for (let n = 1; n <= total; n++) {
    try { pages.push(readPage(work, n)); } catch (e) { bad.push(`trang ${n}: ${e.message}`); }
  }
  return { pages, bad };
}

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
    const left = pdfs.filter((f) => !fs.existsSync(paths(symbol, f).md));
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

async function scan(args) {
  const symbols = parseSymbols(args);
  const ocr = await openOcr().catch((e) => die(e.message));
  for (const symbol of symbols) {
    const dir = path.join(SRC, symbol);
    if (!isSymbol(symbol) || !fs.existsSync(dir)) { console.log(`✗ ${symbol}: không có thư mục bctc/${symbol}`); process.exitCode = 1; continue; }
    const docs = [], pages = [];
    for (const f of fs.readdirSync(dir).filter((x) => /\.pdf$/i.test(x)).sort()) {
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
      const need = others.filter((p) => !p.doc.done.has(p.n));
      if (!need.length) continue;
      const src = head.doc.done.get(head.n);
      if (!src) { first.set(head.doc, [...(first.get(head.doc) ?? []), head.n]); continue; }
      for (const p of need) {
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
  }
}

async function join(arg) {
  if (!arg) die('thiếu đường dẫn file PDF');
  const pdf = path.resolve(ROOT, arg);
  const [symbol, file, ...rest] = path.relative(SRC, pdf).split(path.sep);
  if (!isSymbol(symbol) || !file || rest.length || !/\.pdf$/i.test(file) || !fs.existsSync(pdf)) die(`không phải file bctc/<MÃ>/<tên>.pdf: ${arg}`);
  const { md, work } = paths(symbol, file);
  if (fs.existsSync(md)) { writeFileList(symbol); console.log(`Đã có ${rel(md)}, giữ nguyên`); return; }
  const total = await countPages(pdf);
  const { pages, bad } = checkPages(work, total);
  if (bad.length) die(`chưa ghép được ${file} (${bad.length}/${total} trang lỗi):\n${bad.map((b) => `  - ${b}`).join('\n')}`);
  const toc = pages.map((p, i) => `- Trang ${i + 1}: ${p.summary}`).join('\n');
  const body = pages.map((p, i) => `${p.body}\n\nTrang ${i + 1}\n\n___\n`).join('\n');
  fs.mkdirSync(path.dirname(md), { recursive: true });
  const tmp = path.join(work, 'joined.tmp');
  fs.writeFileSync(tmp, `## **nội dung trang**\n\n${toc}\n\n___\n\n${body}`);
  fs.renameSync(tmp, md); // có .md nghĩa là đã xong trọn vẹn
  writeFileList(symbol);
  fs.rmSync(work, { recursive: true, force: true, maxRetries: 5 });
  console.log(`✓ ${rel(md)} (${total} trang)`);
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
else if (cmd === 'join') await join(args[0]);
else if (cmd === 'list') list(args);
else { console.log(HELP); if (cmd && !/^(-h|--help)$/.test(cmd)) process.exitCode = 1; }
