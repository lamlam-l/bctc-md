// Chạy agent bctc-ocr (Haiku) bằng Claude Code CLI, mỗi lần một tiến trình riêng.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import { ROOT } from './lib.mjs';

const TIMEOUT = 40 * 60_000;
/** Nhật ký chi tiết của từng agent, để scripts/agent-view.mjs đọc. */
export const TRANSCRIPTS = path.join(ROOT, '.bctc-work', 'ocr-log', 'transcripts');
const MAX_LINE = 64 * 1024 * 1024; // dòng sự kiện dài hơn thì bỏ, để bộ nhớ luôn có giới hạn
const MAX_ERR = 10_000;
const running = new Set();
// Chỉ các lệnh xem, tính và xuất ảnh. Ghi file bị giới hạn trong thư mục tạm nhờ cwd + acceptEdits.
const BASH = ['pdftoppm', 'ls', 'cat', 'head', 'tail', 'echo', 'printf', 'grep', 'wc', 'awk'].map((c) => `Bash(${c} *)`);

export function stopAll() { for (const c of running) c.kill(); }

/** Tìm Claude Code CLI: biến môi trường, PATH, rồi bản đi kèm extension VS Code. */
export function findClaude() {
  const ext = path.join(os.homedir(), '.vscode', 'extensions');
  const exe = process.platform === 'win32' ? 'claude.exe' : 'claude';
  const bundled = !fs.existsSync(ext) ? [] : fs.readdirSync(ext).filter((d) => d.startsWith('anthropic.claude-code-'))
    .sort((a, b) => b.localeCompare(a, 'en', { numeric: true })).map((d) => path.join(ext, d, 'resources', 'native-binary', exe));
  for (const c of [process.env.CLAUDE_CODE_EXECPATH, exe, ...bundled]) {
    if (!c) continue;
    try { execFileSync(c, ['--version'], { stdio: 'ignore', windowsHide: true, timeout: 30_000 }); return c; } catch { /* thử chỗ khác */ }
  }
  throw new Error('không tìm thấy Claude Code CLI. Cài Claude Code hoặc đặt biến CLAUDE_CODE_EXECPATH');
}

/** Thay mọi dữ liệu base64 (ảnh, tài liệu) bằng ghi chú loại và dung lượng. Trả về bản sao. */
function scrub(v) {
  if (typeof v === 'string') {
    if (v.length < 1000) return v;
    const uri = /^data:([\w.+/-]*);base64,/.exec(v);
    if (uri) return `[base64 ${uri[1]}, ${Math.floor(((v.length - uri[0].length) * 3) / 4)} bytes removed]`;
    return /^[A-Za-z0-9+/\r\n]+={0,2}$/.test(v) ? `[base64, ${Math.floor((v.length * 3) / 4)} bytes removed]` : v;
  }
  if (Array.isArray(v)) return v.map(scrub);
  if (!v || typeof v !== 'object') return v;
  const out = {};
  for (const [k, x] of Object.entries(v)) {
    if (k === 'signature' && typeof x === 'string') continue; // chữ ký phần suy nghĩ: dài và vô nghĩa
    if (typeof x === 'string' && (k === 'base64' || (k === 'data' && v.type === 'base64'))) {
      out[k] = '';
      out.omitted = { mediaType: v.media_type ?? v.type ?? '', bytes: Buffer.byteLength(x, 'base64') };
    } else out[k] = scrub(x);
  }
  return out;
}

/** Mở nhật ký cho một agent; trả về hàm ghi thêm một dòng. Ghi lỗi thì bỏ qua, không ảnh hưởng OCR. */
function openTranscript(meta, cwd, prompt) {
  if (!meta) return () => {};
  try {
    const time = new Date().toISOString();
    const id = `${time.replace(/\D/g, '').slice(0, 17)}-${meta.symbol}-${Math.random().toString(36).slice(2, 8)}`.replace(/[^A-Za-z0-9_-]/g, '_');
    const file = path.join(TRANSCRIPTS, `${id}.jsonl`);
    const write = (entry) => { try { fs.appendFileSync(file, `${JSON.stringify(entry)}\n`); } catch { /* không ghi được thì thôi */ } };
    fs.mkdirSync(TRANSCRIPTS, { recursive: true });
    write({ type: 'meta', id, time, symbol: meta.symbol, file: meta.file, pages: meta.pages, try: meta.try, cwd, prompt, pid: process.pid });
    return write;
  } catch { return () => {}; }
}

/** Giao một việc cho một agent mới. Luôn trả về kết quả, không ném lỗi. meta: { symbol, file, pages, try } để ghi nhật ký. */
export function runAgent(claude, { cwd, prompt, meta }) {
  const env = { ...process.env };
  // Không để tiến trình con tưởng mình thuộc phiên đang gọi script.
  for (const k of Object.keys(env)) if (/^(CLAUDECODE|CLAUDE_EFFORT|CLAUDE_CODE_(CHILD|SESSION|MESSAGING|ENTRYPOINT)\w*)$/.test(k)) delete env[k];
  const args = ['-p', '--agent', 'bctc-ocr', '--model', 'haiku', '--output-format', 'stream-json', '--verbose', '--no-session-persistence',
    '--strict-mcp-config', '--disable-slash-commands', '--no-chrome', '--tools', 'Read,Write,Edit,Bash',
    '--permission-mode', 'acceptEdits', '--allowedTools', ['Read', ...BASH].join(',')];
  return new Promise((resolve) => {
    const child = spawn(claude, args, { cwd, env, windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] });
    running.add(child);
    const log = openTranscript(meta, cwd, prompt);
    let parts = [], size = 0, r = null, err = '', done = false;
    // Đọc từng dòng, không giữ lại toàn bộ stdout.
    const onLine = () => {
      const line = size > MAX_LINE ? '' : parts.join('');
      parts = [];
      size = 0;
      if (!line.trim()) return;
      let e;
      try { e = JSON.parse(line); } catch { return; } // không phải sự kiện
      if (e?.type === 'result') r = e;
      if (e?.subtype === 'thinking_tokens') return; // chỉ là nhịp đếm, rất nhiều
      try { log({ ...scrub(e), at: new Date().toISOString() }); } catch { /* sự kiện lạ, bỏ qua */ }
    };
    const add = (s) => {
      size += s.length;
      if (size <= MAX_LINE) parts.push(s); else parts = [];
    };
    const timer = setTimeout(() => child.kill(), TIMEOUT);
    const finish = (extra) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      running.delete(child);
      onLine(); // dòng cuối không có ký tự xuống dòng
      const u = r?.usage ?? {};
      const result = {
        ok: Boolean(r) && !r.is_error,
        text: String(r?.result ?? '').trim(),
        error: r && !r.is_error ? '' : (r?.result || err.trim() || extra || 'agent dừng không có kết quả').slice(0, 300),
        cost: r?.total_cost_usd ?? 0,
        tokens: (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0) + (u.output_tokens ?? 0),
        usage: { input: u.input_tokens ?? 0, cacheWrite: u.cache_creation_input_tokens ?? 0, cacheRead: u.cache_read_input_tokens ?? 0, output: u.output_tokens ?? 0 },
        turns: r?.num_turns ?? 0,
        denied: (r?.permission_denials ?? []).map((d) => `${d.tool_name}: ${JSON.stringify(d.tool_input).slice(0, 200)}`),
      };
      try { log({ type: 'end', time: new Date().toISOString(), ...scrub(result) }); } catch { /* bỏ qua */ }
      resolve(result);
    };
    child.stdout.setEncoding('utf8').on('data', (d) => {
      let start = 0;
      for (let i = d.indexOf('\n'); i >= 0; i = d.indexOf('\n', start)) {
        add(d.slice(start, i));
        onLine();
        start = i + 1;
      }
      if (start < d.length) add(d.slice(start));
    });
    child.stderr.setEncoding('utf8').on('data', (d) => { if (err.length < MAX_ERR) err += d.slice(0, MAX_ERR); });
    child.on('error', (e) => finish(e.message));
    child.on('close', (code) => finish(`mã thoát ${code}`));
    child.stdin.on('error', () => {});
    child.stdin.end(prompt);
  });
}
