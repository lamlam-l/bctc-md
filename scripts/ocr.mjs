// OCR tự động bằng Tesseract và so các trang giống nhau. Kết quả chỉ để tham khảo.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { ROOT, HEADERS } from './lib.mjs';

const run = promisify(execFile);
const TOOLS = path.join(ROOT, '.bctc-work', 'tools');
const TESSDATA = path.join(TOOLS, 'tessdata');
const OPT = { windowsHide: true, timeout: 180_000, maxBuffer: 32e6, env: { ...process.env, OMP_THREAD_LIMIT: '1' } };

/** Tìm Tesseract và tải dữ liệu tiếng Việt nếu chưa có. Trả về hàm OCR một trang. */
export async function openOcr() {
  let exe;
  for (const c of [process.env.TESSERACT, path.join(TOOLS, 'tesseract', 'tesseract.exe'), 'tesseract', 'C:\\Program Files\\Tesseract-OCR\\tesseract.exe']) {
    if (!c) continue;
    try { await run(c, ['--version'], OPT); exe = c; break; } catch { /* thử chỗ khác */ }
  }
  if (!exe) throw new Error('chưa có Tesseract. Cài: winget install UB-Mannheim.TesseractOCR (Linux: apt install tesseract-ocr, macOS: brew install tesseract)');
  fs.mkdirSync(TESSDATA, { recursive: true });
  for (const lang of ['vie', 'osd']) {
    const file = path.join(TESSDATA, `${lang}.traineddata`);
    if (fs.existsSync(file)) continue;
    const res = await fetch(`https://github.com/tesseract-ocr/tessdata_fast/raw/main/${lang}.traineddata`, { headers: HEADERS });
    if (!res.ok) throw new Error(`không tải được dữ liệu ${lang}: HTTP ${res.status}`);
    fs.writeFileSync(`${file}.tmp`, Buffer.from(await res.arrayBuffer()));
    fs.renameSync(`${file}.tmp`, file);
  }
  return (pdf, page) => ocrPage(exe, pdf, page);
}

async function ocrPage(exe, pdf, page) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bctc-ocr-'));
  try {
    const img = path.join(dir, 'p.pgm');
    await run('pdftoppm', ['-r', '200', '-gray', '-singlefile', '-f', page, '-l', page, pdf, path.join(dir, 'p')].map(String), OPT);
    const tess = async (...a) => (await run(exe, [img, '-', '--tessdata-dir', TESSDATA, ...a], OPT)).stdout;
    // Trang quá ít chữ thì Tesseract không đoán được hướng và báo lỗi: coi như không xoay.
    const osd = await tess('--psm', '0', '-l', 'osd').catch(() => '');
    const deg = Number(/^Rotate:\s*(\d+)/m.exec(osd)?.[1] ?? 0);
    if (deg) fs.writeFileSync(img, rotate(fs.readFileSync(img), deg));
    return (await tess('--psm', '6', '-l', 'vie')).normalize('NFC').split(/\r?\n/).map((l) => l.trimEnd()).filter(Boolean).join('\n');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 });
  }
}

/** Xoay ảnh PGM (P5, 8 bit) theo chiều kim đồng hồ. */
function rotate(buf, deg) {
  const head = /^P5\s+(\d+)\s+(\d+)\s+255\s/.exec(buf.subarray(0, 64).toString('latin1'));
  if (!head) throw new Error('ảnh PGM không đúng định dạng');
  const w = Number(head[1]), h = Number(head[2]), src = buf.subarray(head[0].length), out = Buffer.alloc(w * h);
  const W = deg === 180 ? w : h;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const [X, Y] = deg === 90 ? [h - 1 - y, x] : deg === 270 ? [y, w - 1 - x] : [w - 1 - x, h - 1 - y];
    out[Y * W + X] = src[y * w + x];
  }
  return Buffer.concat([Buffer.from(`P5\n${W} ${deg === 180 ? h : w}\n255\n`), out]);
}

const MIN_WORDS = 40, MIN_SAME = 0.95, MAX_NUM_DIFF = 4;

const count = (text) => {
  const m = new Map();
  for (const t of text.toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}.,/%-]*/gu) ?? []) {
    const w = t.replace(/[.,/-]+$/, '');
    if (w.length > 1 || /\d/.test(w)) m.set(w, (m.get(w) ?? 0) + 1);
  }
  return m;
};
/** Các từ có trong a nhiều hơn trong b. */
const minus = (a, b) => [...a].flatMap(([w, n]) => Array(Math.max(0, n - (b.get(w) ?? 0))).fill(w));

/** Chuẩn bị một trang để so. Bỏ phần đầu trang (tên công ty, mẫu số, thông tư) khi tính độ giống. */
export function fingerprint(text) {
  const lines = text.split('\n');
  const top = lines.slice(0, 8).findLastIndex((l) => /thông tư|bộ tài chính/i.test(l));
  const body = count(lines.slice(top + 1).join('\n'));
  return { all: count(text), body, size: [...body.values()].reduce((s, n) => s + n, 0) };
}

/** Hai trang gần như y hệt: chữ giống từ 95%, tối đa 4 con số khác. */
export function isSame(a, b) {
  if (Math.min(a.size, b.size) < MIN_WORDS || Math.min(a.size, b.size) / Math.max(a.size, b.size) < 0.9) return false;
  const x = minus(a.body, b.body), y = minus(b.body, a.body);
  if ([...x, ...y].filter((w) => /\d/.test(w)).length > MAX_NUM_DIFF) return false;
  return 1 - (x.length + y.length) / (a.size + b.size) >= MIN_SAME;
}

export const difference = (a, b) => ({ here: minus(a.all, b.all), there: minus(b.all, a.all) });
