// Nhãn mâu thuẫn với tên file (cả link chính và dự phòng)
import fs from 'node:fs';const{parse}=await import('./ir-build.mjs');const dec=u=>{try{return decodeURIComponent(u)}catch{return u}};
const d=JSON.parse(fs.readFileSync('company_list.json'));let out=[];
for(const c of d.companies)for(const r of c.reports){const id=`${r.year}_${r.period}_${r.scope}`;if(r.year===2026&&/CN|Q4/.test(r.period))console.log('2026CN',c.symbol,id,r.official?'W':'n',dec(r.url).split('/').pop().slice(0,110));
 for(const[k,u]of[['url',r.url],['bk',r.backup_url]]){if(!u)continue;const fn=dec(u).split(/[?#]/)[0].split('/').pop();const p=parse(fn);const n=x=>x.replace('SX','').replace('9T','Q3');const w=[];
  if(typeof p.y==='number'&&p.y!==r.year)w.push('năm '+p.y);if(p.p&&p.p!=='?'&&!p.weak&&n(p.p)!==n(r.period))w.push('kỳ '+p.p);if(p.s&&p.s!=='?'&&p.s!==r.scope)w.push('phạm vi '+p.s);
  if(w.length)out.push([c.symbol,id,k,r.official&&k==='url'?'W':'n',w.join(','),fn.slice(0,120)].join(' | '))}}
console.log('MÂU THUẪN',out.length);console.log(out.join('\n'));
