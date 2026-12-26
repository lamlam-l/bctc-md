// Phần dùng chung cho merge.mjs và download.mjs. Không cần cài thêm package.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DEFAULT_JSON = path.join(ROOT, 'company_list.json');
export const PERIODS = ['Q1', 'Q1SX', 'Q2', '6T', 'Q3', 'Q3SX', '9T', 'Q4', 'CN'];
export const SCOPES = ['HN', 'R'];
export const HEADERS = {
  'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
  accept: '*/*',
};

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const reportId = (r) => `${r.year}_${r.period}_${r.scope}`;
export const baseName = (symbol, r) => `${symbol}_${r.period}-${r.year}_${r.scope}`;
export const hostOf = (url) => new URL(url).hostname;
export const isSymbol = (s) => typeof s === 'string' && /^[A-Z0-9]{2,10}$/.test(s);

/** Ghi bctc-md/<MÃ>/files.txt: tên mọi file .md trong thư mục, mỗi dòng một tên. Trả về số file. */
export function writeFileList(symbol) {
  const dir = path.join(ROOT, 'bctc-md', symbol), list = path.join(dir, 'files.txt');
  if (!fs.existsSync(dir)) return 0;
  const names = fs.readdirSync(dir).filter((f) => /\.md$/i.test(f)).sort();
  const text = names.map((f) => `${f}\n`).join('');
  const old = fs.existsSync(list) ? fs.readFileSync(list, 'utf8').replace(/\r\n/g, '\n') : null;
  if (text !== old) fs.writeFileSync(list, text);
  return names.length;
}

export function emptyData() {
  return {
    meta: { created_at: new Date().toISOString(), criteria: { min_market_cap_vnd: 1e12, min_avg_volume: 1000, min_year: 2025 } },
    sources: { companies: [], files: [] },
    companies: [],
  };
}

export function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
}

/** JSON gọn: mỗi báo cáo và mỗi nguồn nằm trên một dòng. */
export function toJson(data) {
  const row = (x) => JSON.stringify(x);
  const list = (items, pad) => (items.length ? `[\n${items.map((x) => pad + ' ' + row(x)).join(',\n')}\n${pad}]` : '[]');
  const company = ({ reports, ...info }) => `  {\n${Object.entries(info).map(([k, v]) => `   ${row(k)}: ${row(v)},\n`).join('')}   "reports": ${list(reports, '   ')}\n  }`;
  return `{
 "meta": ${row(data.meta)},
 "sources": {
  "companies": ${list(data.sources?.companies ?? [], '  ')},
  "files": ${list(data.sources?.files ?? [], '  ')}
 },
 "companies": [${data.companies.length ? `\n${data.companies.map(company).join(',\n')}\n ` : ''}]
}
`;
}

/** Khóa file -> đọc bản mới nhất -> sửa -> ghi an toàn. Mọi thao tác ghi đều đi qua đây. */
export async function mutate(file, fn, { create = false } = {}) {
  const lock = `${file}.lock`;
  const deadline = Date.now() + 60_000;
  for (;;) {
    try {
      fs.writeFileSync(lock, String(process.pid), { flag: 'wx' });
      break;
    } catch (e) {
      if (!['EEXIST', 'EPERM', 'EBUSY'].includes(e.code)) throw e;
      if (Date.now() > deadline) {
        throw new Error(`Không khóa được ${file}. Nếu không còn script nào đang chạy, hãy xóa ${lock}`);
      }
      await sleep(150);
    }
  }
  try {
    if (!create && !fs.existsSync(file)) throw new Error(`Không tìm thấy ${file}`);
    const data = fs.existsSync(file) ? readJson(file) : emptyData();
    const result = await fn(data);
    data.meta ??= {};
    data.meta.updated_at = new Date().toISOString();
    const tmp = `${file}.tmp`;
    fs.writeFileSync(tmp, toJson(data));
    for (let i = 0; ; i++) {
      try {
        fs.renameSync(tmp, file);
        break;
      } catch (e) {
        // Windows: editor/antivirus có thể đang giữ file trong chốc lát.
        if (i >= 20 || !['EPERM', 'EBUSY', 'EACCES'].includes(e.code)) throw e;
        await sleep(150);
      }
    }
    return result;
  } finally {
    fs.rmSync(lock, { force: true });
  }
}

/** Đoán đuôi file từ nội dung; null nếu không phải tài liệu (vd trang HTML báo lỗi). */
export function sniffExt(buf, url) {
  const urlExt = path.extname(new URL(url).pathname).slice(1).toLowerCase();
  if (buf.subarray(0, 1024).includes('%PDF')) return 'pdf';
  const hex = buf.subarray(0, 8).toString('hex');
  if (hex.startsWith('52617221')) return 'rar';
  if (hex.startsWith('377abcaf271c')) return '7z';
  if (hex.startsWith('504b0304')) return ['xlsx', 'docx'].includes(urlExt) ? urlExt : 'zip';
  if (hex.startsWith('d0cf11e0a1b11ae1')) return urlExt === 'xls' ? 'xls' : 'doc';
  return null;
}

export function normalizeUrl(u) {
  const url = new URL(String(u).trim());
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('không phải http/https');
  return url.href;
}

export const errText = (e) => e?.cause?.code || (e?.name === 'TimeoutError' ? 'timeout' : e?.message || String(e));

/** Đọc vài byte đầu để biết link có trả về đúng file tài liệu không. */
export async function probe(url, tries = 2) {
  let reason = '';
  for (let i = 0; i < tries; i++) {
    if (i) await sleep(1000);
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(new DOMException('timeout', 'TimeoutError')), 25_000);
    try {
      const res = await fetch(url, { headers: { ...HEADERS, range: 'bytes=0-1023' }, signal: ctl.signal });
      if (!res.ok) {
        reason = `HTTP ${res.status}`;
        if (res.status < 500 && res.status !== 429) return { ok: false, reason };
        continue;
      }
      let head = Buffer.alloc(0);
      for await (const chunk of res.body ?? []) {
        head = Buffer.concat([head, chunk]);
        if (head.length >= 1024) break;
      }
      const ext = sniffExt(head, url);
      return ext ? { ok: true, ext } : { ok: false, reason: 'không phải file tài liệu (có thể là trang HTML)' };
    } catch (e) {
      reason = errText(e);
    } finally {
      clearTimeout(timer);
      ctl.abort();
    }
  }
  return { ok: false, reason };
}

export async function pool(items, n, worker) {
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => {
    while (i < items.length) await worker(items[i++]);
  }));
}
