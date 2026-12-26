// Link web sai loại tài liệu -> bad-links.json [{s,id,url,why}] ; thêm tay ở EXTRA sau khi đã mở xem
import fs from 'node:fs';const P=JSON.parse(fs.readFileSync('.bctc-work/pages.json'));
const KEEP=/^FOC$/;const EXTRA=[['AAS','2025_CN_R','báo cáo tỷ lệ an toàn tài chính'],['ABW','2026_Q3_R','bản tiếng Anh'],['ABW','2026_Q2_R','bản tiếng Anh'],['PVT','2025_Q2_HN','bản tiếng Anh'],['DDV','2026_Q2_R','chỉ là phần 1']];
const more=fs.existsSync('.bctc-work/bad-extra.json')?JSON.parse(fs.readFileSync('.bctc-work/bad-extra.json')):[];const B=[];
for(const c of JSON.parse(fs.readFileSync(process.argv[2]||'company_list.json')).companies)for(const r of c.reports){const id=`${r.year}_${r.period}_${r.scope}`;if(!r.official)continue;const e=[...EXTRA,...more].find(x=>x[0]===c.symbol&&x[1]===id&&(!x[3]||x[3]===r.url));const p=P[r.url];
 const why=e?.[2]||(c.symbol==='FTS'&&/danh-muc|gdkq/.test(r.url)?'danh mục ký quỹ':p?.n&&p.n<8&&!KEEP.test(c.symbol)?`công văn ${p.n} trang`:null);if(why)B.push({s:c.symbol,id,url:r.url,why,backup:r.backup_url})}
fs.writeFileSync('.bctc-work/bad-links.json',JSON.stringify(B,null,1));console.log('link sai',B.length);
