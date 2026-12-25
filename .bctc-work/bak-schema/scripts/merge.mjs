#!/usr/bin/env node
// Kiểm tra link và gộp dữ liệu vào company_list.json. Chạy --help để xem cách dùng.
import fs from 'node:fs';
import { parseArgs } from 'node:util';
import { DEFAULT_JSON, PERIODS, SCOPES, emptyData, isSymbol, mutate, normalizeUrl, pool, probe, readJson, reportId } from './lib.mjs';

const HELP = `
node scripts/merge.mjs <patch.json> [...]     Kiểm tra link rồi gộp patch (không bao giờ xóa dữ liệu cũ)
node scripts/merge.mjs --recheck              Kiểm tra lại link đã lưu; link hỏng thì đổi sang link dự phòng
node scripts/merge.mjs --status               Thống kê: thiếu báo cáo, link hỏng, kỳ còn thiếu
node scripts/merge.mjs --diff <bản_cũ.json>   In báo cáo thay đổi (Markdown) so với bản cũ

Tùy chọn: --file <json>  --symbols TCB,FPT  --concurrency 8`;

const { values: o, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    file: { type: 'string', default: DEFAULT_JSON },
    symbols: { type: 'string' },
    concurrency: { type: 'string', default: '8' },
    recheck: { type: 'boolean' },
    status: { type: 'boolean' },
    diff: { type: 'string' },
    help: { type: 'boolean', short: 'h' },
  },
});
const only = o.symbols && new Set(o.symbols.toUpperCase().split(',').map((s) => s.trim()));
const picked = (c) => !only || only.has(c.symbol);
const concurrency = Math.max(1, Number(o.concurrency) || 8);
const COMPANY_FIELDS = ['name', 'exchange', 'listed_date', 'website', 'ir_url', 'market_cap_vnd', 'avg_volume', 'as_of', 'note'];
const REPORT_FIELDS = ['title', 'audited', 'note'];
const today = () => new Date().toISOString().slice(0, 10);

async function probeAll(urls) {
  const out = new Map();
  let done = 0;
  await pool([...urls], concurrency, async (u) => {
    out.set(u, await probe(u));
    if (++done % 50 === 0 || done === urls.size) console.log(`  kiểm tra link: ${done}/${urls.size}`);
  });
  return out;
}

function mergeSources(data, src, label, problems) {
  for (const kind of ['companies', 'files']) {
    const list = ((data.sources ??= {})[kind] ??= []);
    for (const s of src?.[kind] ?? []) {
      if (!s?.url) { problems.push(`${label}: nguồn thiếu url, bỏ qua`); continue; }
      const old = list.find((x) => x.url === s.url);
      if (old) Object.assign(old, s, { last_used: today() });
      else list.push({ ...s, last_used: today() });
    }
  }
}

async function mergePatches(files) {
  const problems = [];
  const patches = files.map((f) => ({ f, p: readJson(f) }));
  const base = fs.existsSync(o.file) ? readJson(o.file) : emptyData();
  const known = new Set(base.companies.flatMap((c) => c.reports.flatMap((r) =>
    r.link_ok ? [r.url, ...(r.alt_urls ?? []).map((a) => a.url)] : [])));
  const jobs = [];
  const toProbe = new Set();

  for (const { f, p } of patches) {
    for (const c of p.companies ?? []) {
      if (!isSymbol(c?.symbol)) { problems.push(`${f}: mã không hợp lệ ${JSON.stringify(c?.symbol)}`); continue; }
      if (!picked(c)) continue;
      const reports = [];
      for (const r of c.reports ?? []) {
        const at = `${c.symbol} ${r.year}_${r.period}_${r.scope}`;
        const maxYear = new Date().getFullYear() + 1;
        if (!Number.isInteger(r.year) || r.year < 1990 || r.year > maxYear || !PERIODS.includes(r.period) || !SCOPES.includes(r.scope)) {
          problems.push(`${at}: year/period/scope không hợp lệ`); continue;
        }
        let url;
        try { url = normalizeUrl(r.url); } catch { problems.push(`${at}: URL không hợp lệ ${r.url}`); continue; }
        reports.push({ ...r, url });
        if (!known.has(url)) toProbe.add(url);
      }
      jobs.push({ c, reports });
    }
  }

  console.log(`Đọc ${files.length} patch, ${jobs.length} lượt công ty, ${toProbe.size} link mới cần kiểm tra`);
  const checked = await probeAll(toProbe);

  const stat = await mutate(o.file, (data) => {
    const s = { companies: 0, reports: 0, alts: 0, promoted: 0 };
    patches.forEach(({ f, p }) => mergeSources(data, p.sources, f, problems));
    const { min_market_cap_vnd: minCap, min_avg_volume: minVol } = data.meta.criteria;
    const bySymbol = new Map(data.companies.map((c) => [c.symbol, c]));

    for (const { c, reports } of jobs) {
      let cur = bySymbol.get(c.symbol);
      const cap = c.market_cap_vnd ?? cur?.market_cap_vnd;
      const vol = c.avg_volume ?? cur?.avg_volume;
      const known = Number.isFinite(cap) && Number.isFinite(vol);
      const meets = known && cap >= minCap && vol >= minVol;
      if (!cur) {
        if (!meets) {
          problems.push(`${c.symbol}: không thêm, ${known ? 'chưa đạt điều kiện' : 'thiếu market_cap_vnd hoặc avg_volume (phải là số)'}`);
          continue;
        }
        cur = { symbol: c.symbol, reports: [] };
        data.companies.push(cur);
        bySymbol.set(c.symbol, cur);
        s.companies++;
      }
      for (const k of COMPANY_FIELDS) if (c[k] != null) cur[k] = c[k];
      if (known) cur.meets_criteria = meets;

      const byId = new Map(cur.reports.map((r) => [reportId(r), r]));
      for (const r of reports) {
        const id = reportId(r);
        const p = checked.get(r.url);
        if (p && !p.ok) { problems.push(`${c.symbol} ${id}: link hỏng (${p.reason}) ${r.url}`); continue; }
        const link = { url: r.url, source: r.source ?? new URL(r.url).hostname, official: r.official === true };
        let old = byId.get(id);
        if (!old) {
          old = { year: r.year, period: r.period, scope: r.scope, ...link, link_ok: true, checked_at: today(), alt_urls: [], downloaded: false };
          for (const k of REPORT_FIELDS) if (r[k] != null) old[k] = r[k];
          cur.reports.push(old);
          byId.set(id, old);
          s.reports++;
          continue;
        }
        old.alt_urls ??= [];
        if (old.url === r.url) {
          if (link.official) old.official = true;
          if (p?.ok) { old.link_ok = true; old.checked_at = today(); delete old.link_error; }
          continue;
        }
        // Link web công ty, hoặc link thay cho link đã hỏng, được lên làm link chính.
        if (!old.link_ok || (link.official && !old.official)) {
          const prev = { url: old.url, source: old.source, official: old.official };
          old.alt_urls = old.alt_urls.filter((a) => a.url !== link.url);
          if (old.link_ok) old.alt_urls.push(prev);
          else (old.dead_urls ??= []).push(prev.url);
          Object.assign(old, link, { link_ok: true, checked_at: today() });
          delete old.link_error;
          s.promoted++;
        } else if (!old.alt_urls.some((a) => a.url === link.url)) {
          old.alt_urls.push(link);
          s.alts++;
        }
      }
      cur.reports.sort((a, b) => b.year - a.year || PERIODS.indexOf(b.period) - PERIODS.indexOf(a.period) || a.scope.localeCompare(b.scope));
    }
    data.companies.sort((a, b) => a.symbol.localeCompare(b.symbol));
    return s;
  }, { create: true });

  console.log(`\nĐã gộp: +${stat.companies} công ty, +${stat.reports} báo cáo, +${stat.alts} link dự phòng, ${stat.promoted} link chính được thay`);
  if (problems.length) console.log(`\nBỏ QUA ${problems.length} mục:\n` + problems.map((x) => `  - ${x}`).join('\n'));
}

async function recheck() {
  const targets = readJson(o.file).companies.filter(picked);
  const urls = new Set(targets.flatMap((c) => c.reports.map((r) => r.url)));
  const checked = await probeAll(urls);
  // Chỉ kiểm tra link dự phòng của những báo cáo có link chính hỏng.
  const altUrls = new Set(targets.flatMap((c) => c.reports.filter((r) => !checked.get(r.url).ok)
    .flatMap((r) => (r.alt_urls ?? []).map((a) => a.url)).filter((u) => !checked.has(u))));
  if (altUrls.size) for (const [u, p] of await probeAll(altUrls)) checked.set(u, p);

  const broken = [];
  const s = await mutate(o.file, (data) => {
    const n = { ok: 0, swapped: 0 };
    for (const c of data.companies.filter(picked)) for (const r of c.reports) {
      const p = checked.get(r.url);
      if (!p) continue;
      r.checked_at = today();
      if (p.ok) { r.link_ok = true; delete r.link_error; n.ok++; continue; }
      const alt = (r.alt_urls ?? []).find((a) => checked.get(a.url)?.ok);
      if (alt) {
        // Giữ link cũ làm dự phòng: có thể web chỉ lỗi tạm thời.
        r.alt_urls = r.alt_urls.filter((a) => a !== alt).concat({ url: r.url, source: r.source, official: r.official });
        Object.assign(r, { url: alt.url, source: alt.source, official: alt.official ?? false, link_ok: true });
        delete r.link_error;
        n.swapped++;
      } else {
        r.link_ok = false;
        r.link_error = p.reason;
        broken.push(`${c.symbol} ${reportId(r)}: ${p.reason} ${r.url}`);
      }
    }
    return n;
  });
  console.log(`\nLink tốt: ${s.ok} | đổi sang dự phòng: ${s.swapped} | hỏng, cần tìm link khác: ${broken.length}`);
  broken.forEach((b) => console.log(`  - ${b}`));
}

function status() {
  const list = readJson(o.file).companies.filter(picked);
  const all = list.flatMap((c) => c.reports);
  const count = (f) => all.filter(f).length;
  console.log(`Công ty: ${list.length} (đang đạt điều kiện: ${list.filter((c) => c.meets_criteria).length})`);
  console.log(`Báo cáo: ${all.length} | web công ty: ${count((r) => r.official)} | link hỏng: ${count((r) => !r.link_ok)} | đã tải: ${count((r) => r.downloaded === true)}`);
  const empty = list.filter((c) => !c.reports.length).map((c) => c.symbol);
  const noIr = list.filter((c) => !c.ir_url).map((c) => c.symbol);
  console.log(`\nChưa có báo cáo nào (${empty.length}): ${empty.join(', ') || '-'}`);
  console.log(`Chưa có ir_url (${noIr.length}): ${noIr.join(', ') || '-'}`);
  console.log('\nKỳ còn thiếu, tính giữa kỳ cũ nhất và mới nhất đã có (có thể công ty không công bố):');
  const CORE = ['Q1', 'Q2', 'Q3', 'Q4', 'CN'];
  for (const c of list) {
    const gaps = [];
    for (const scope of SCOPES) {
      const have = new Set(c.reports.filter((r) => r.scope === scope).map((r) => `${r.year}_${r.period}`));
      const idx = [...have].map((k) => k.split('_')).filter(([, p]) => CORE.includes(p)).map(([y, p]) => y * 5 + CORE.indexOf(p));
      if (!idx.length) continue;
      const lo = idx.reduce((a, b) => Math.min(a, b)), hi = idx.reduce((a, b) => Math.max(a, b));
      for (let i = lo; i <= hi; i++) {
        const y = Math.floor(i / 5), p = CORE[i % 5];
        if (!have.has(`${y}_${p}`)) gaps.push(`${p}-${y}_${scope}`);
      }
    }
    const latest = c.reports[0];
    const bad = c.reports.filter((r) => !r.link_ok).map(reportId);
    console.log(`  ${c.symbol}: ${c.reports.length} báo cáo, mới nhất ${latest ? `${latest.period}-${latest.year}` : '-'}`
      + (gaps.length ? ` | thiếu ${gaps.length}: ${gaps.slice(-12).join(' ')}${gaps.length > 12 ? ' (12 kỳ gần nhất)' : ''}` : '')
      + (bad.length ? ` | HỎNG: ${bad.join(' ')}` : ''));
  }
}

function diff(oldFile) {
  const before = new Map(readJson(oldFile).companies.map((c) => [c.symbol, c]));
  const added = [], criteria = [], news = [], links = [], broken = [];
  for (const c of readJson(o.file).companies.filter(picked)) {
    const old = before.get(c.symbol);
    if (!old) added.push(`- **${c.symbol}** ${c.name ?? ''} (${c.exchange ?? '?'}), ${c.reports.length} báo cáo`);
    else if (!!old.meets_criteria !== !!c.meets_criteria) criteria.push(`- ${c.symbol}: ${c.meets_criteria ? 'đạt lại điều kiện' : 'không còn đạt điều kiện (vẫn giữ trong danh sách)'}`);
    const oldR = new Map((old?.reports ?? []).map((r) => [reportId(r), r]));
    const fresh = c.reports.filter((r) => !oldR.has(reportId(r)));
    if (old && fresh.length) news.push(`- ${c.symbol}: ${fresh.map((r) => `${r.period}-${r.year}_${r.scope}`).join(', ')}`);
    for (const r of c.reports) {
      const q = oldR.get(reportId(r));
      if (q && q.url !== r.url) links.push(`- ${c.symbol} ${reportId(r)}: ${q.source} → ${r.source}`);
      if (!r.link_ok) broken.push(`- ${c.symbol} ${reportId(r)}: ${r.link_error ?? ''} ${r.url}`);
    }
  }
  console.log(`# Thay đổi company_list.json, ${today()}`);
  for (const [t, l] of [['Công ty mới', added], ['Thay đổi điều kiện', criteria], ['Báo cáo mới', news], ['Link được thay', links], ['Link vẫn hỏng', broken]]) {
    console.log(`\n## ${t} (${l.length})\n${l.join('\n') || 'Không có.'}`);
  }
}

try {
  if (o.help) console.log(HELP);
  else if (o.recheck) await recheck();
  else if (o.status) status();
  else if (o.diff) diff(o.diff);
  else if (positionals.length) await mergePatches(positionals);
  else { console.log(HELP); process.exitCode = 1; }
} catch (e) {
  console.error(`LỖI: ${e.message}`);
  process.exitCode = 1;
}
