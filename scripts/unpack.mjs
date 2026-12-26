// Giải nén .zip/.rar/.7z ra cùng thư mục, tên file: <tên file nén>__<tên gốc>. Giữ nguyên file nén.
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const run = promisify(execFile);
// bsdtar (có sẵn trên Windows 10+ và macOS; Linux cần cài libarchive-tools) đọc được cả zip, rar, 7z.
const TAR = process.platform === 'win32' ? path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe')
  : process.platform === 'darwin' ? 'tar' : 'bsdtar';

// tar.exe của Windows không đọc được tên file có dấu tiếng Việt; khi đó dùng WinRAR nếu máy có cài.
const WINRAR = process.platform === 'win32'
  ? [process.env.ProgramFiles, process.env['ProgramFiles(x86)']].filter(Boolean)
    .map((d) => path.join(d, 'WinRAR', 'WinRAR.exe')).find((p) => fs.existsSync(p))
  : undefined;

export const isArchive = (file) => /\.(zip|rar|7z)$/i.test(file);

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : e.isFile() ? [p] : [];
  });
}

/** Lấy mọi file trong file nén, kể cả file nén lồng nhau (tối đa 3 lớp). */
async function extract(archive, dir, depth = 1) {
  fs.mkdirSync(dir);
  const opts = { timeout: 300_000, windowsHide: true };
  try {
    await run(TAR, ['-xf', archive, '-C', dir], opts);
  } catch (e) {
    if (!WINRAR) throw e;
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); // bỏ phần tar giải nén dở
    fs.mkdirSync(dir);
    await run(WINRAR, ['x', '-ibck', '-inul', '-y', '-p-', archive, dir + path.sep], opts);
  }
  const files = [];
  for (const [i, f] of walk(dir).entries()) {
    if (isArchive(f) && depth < 3) files.push(...await extract(f, `${dir}-${i}`, depth + 1));
    else files.push(f);
  }
  return files;
}

/** Trả về tên các file đã giải nén. Lỗi thì ném ra và không để lại file dở dang. */
export async function unpack(archive) {
  const dir = path.dirname(archive);
  const base = path.basename(archive, path.extname(archive));
  const tmp = fs.mkdtempSync(path.join(dir, '.unpack-'));
  try {
    const files = await extract(path.resolve(archive), path.join(tmp, 'x'));
    if (!files.length) throw new Error('file nén rỗng');
    const used = new Set();
    return files.map((f) => {
      const ext = path.extname(f);
      const stem = `${base}__${path.basename(f, ext).slice(0, 120)}`;
      let name = stem + ext;
      for (let i = 2; used.has(name.toLowerCase()); i++) name = `${stem} (${i})${ext}`;
      used.add(name.toLowerCase());
      fs.renameSync(f, path.join(dir, name));
      return name;
    });
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5 });
  }
}
