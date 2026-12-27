// Chạy agent bctc-ocr (Haiku) bằng Claude Code CLI, mỗi lần một tiến trình riêng.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process';

const TIMEOUT = 40 * 60_000;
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

/** Giao một việc cho một agent mới. Luôn trả về kết quả, không ném lỗi. */
export function runAgent(claude, { cwd, prompt }) {
  const env = { ...process.env };
  // Không để tiến trình con tưởng mình thuộc phiên đang gọi script.
  for (const k of Object.keys(env)) if (/^(CLAUDECODE|CLAUDE_EFFORT|CLAUDE_CODE_(CHILD|SESSION|MESSAGING|ENTRYPOINT)\w*)$/.test(k)) delete env[k];
  const args = ['-p', '--agent', 'bctc-ocr', '--model', 'haiku', '--output-format', 'json', '--no-session-persistence',
    '--strict-mcp-config', '--disable-slash-commands', '--no-chrome', '--tools', 'Read,Write,Edit,Bash',
    '--permission-mode', 'acceptEdits', '--allowedTools', ['Read', ...BASH].join(',')];
  return new Promise((resolve) => {
    const child = spawn(claude, args, { cwd, env, windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] });
    running.add(child);
    let out = '', err = '', done = false;
    const timer = setTimeout(() => child.kill(), TIMEOUT);
    const finish = (extra) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      running.delete(child);
      let r = null;
      try { const j = JSON.parse(out); r = Array.isArray(j) ? j.findLast((x) => x.type === 'result') : j; } catch { /* không có kết quả */ }
      const u = r?.usage ?? {};
      resolve({
        ok: Boolean(r) && !r.is_error,
        text: String(r?.result ?? '').trim(),
        error: r && !r.is_error ? '' : (r?.result || err.trim() || extra || 'agent dừng không có kết quả').slice(0, 300),
        cost: r?.total_cost_usd ?? 0,
        tokens: (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0) + (u.output_tokens ?? 0),
        usage: { input: u.input_tokens ?? 0, cacheWrite: u.cache_creation_input_tokens ?? 0, cacheRead: u.cache_read_input_tokens ?? 0, output: u.output_tokens ?? 0 },
        turns: r?.num_turns ?? 0,
        denied: (r?.permission_denials ?? []).map((d) => `${d.tool_name}: ${JSON.stringify(d.tool_input).slice(0, 200)}`),
      });
    };
    child.stdout.setEncoding('utf8').on('data', (d) => { out += d; });
    child.stderr.setEncoding('utf8').on('data', (d) => { err += d; });
    child.on('error', (e) => finish(e.message));
    child.on('close', (code) => finish(`mã thoát ${code}`));
    child.stdin.on('error', () => {});
    child.stdin.end(prompt);
  });
}
