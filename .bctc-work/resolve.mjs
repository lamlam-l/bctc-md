// Link official bị loại vì thiếu/mâu thuẫn nhãn: so dung lượng với file nền cùng công ty. Trùng đúng một kỳ -> ghi year/period/scope + verified:1 vào ir/<MÃ>.json
import fs from 'node:fs';import{pool,HEADERS}from'../scripts/lib.mjs';import{parse}from'./ir-build.mjs';
const rd=f=>JSON.parse(fs.readFileSync(f));const cf='.bctc-work/sizes.json';const S=rd(cf);
const size=async u=>{if(S[u]>0)return;try{const r=await fetch(u,{headers:{...HEADERS,range:'bytes=0-0'},signal:AbortSignal.timeout(20000)});S[u]=r.ok&&!/html/.test(r.headers.get('content-type')||'')?+(r.headers.get('content-range')?.split('/')[1]||(r.status===200?r.headers.get('content-length'):0)||0):0;await r.body?.cancel()}catch{S[u]=0}};
const base=new Map();for(const f of fs.readdirSync('.bctc-work').filter(f=>/^base-\d+\.json$/.test(f)))for(const c of rd('.bctc-work/'+f).companies)base.set(c.symbol,c.reports);
const P=new Map(rd('.bctc-work/ir-patch.json').companies.map(c=>[c.symbol,new Set(c.reports.map(r=>`${r.year}_${r.period}_${r.scope}`))]));
const J=[];for(const[s,b]of base){const f=`.bctc-work/ir/${s}.json`;if(!fs.existsSync(f))continue;const got=P.get(s)||new Set();const miss=b.filter(r=>!got.has(`${r.year}_${r.period}_${r.scope}`));if(!miss.length)continue;const w=rd(f);
 const L=w.links.filter(l=>l.url&&!l.verified&&/202[567]/.test((l.title||'')+(l.ctx||'')+l.url+(l.year||''))&&!/giai.?trinh|nghi.?quyet|thuong.?nien|quan.?tri|dieu.?le/i.test(l.url)).slice(0,150);if(L.length)J.push({s,f,w,L,miss})}
const U=[...new Set(J.flatMap(j=>[...j.L.map(l=>l.url),...j.miss.map(r=>r.url)]))].filter(u=>!(S[u]>0));console.log('công ty',J.length,'đo',U.length);
await pool(U.sort(()=>Math.random()-.5),24,size);fs.writeFileSync(cf,JSON.stringify(S));let n=0;const per={};
for(const j of J){const m=new Map();for(const r of base.get(j.s)){const z=S[r.url];if(z>50000)(m.get(z)??m.set(z,new Set).get(z)).add(`${r.year}_${r.period}_${r.scope}`)}let c=0;
 for(const l of j.L){const h=m.get(S[l.url]);if(h?.size===1){const[y,p,s]=[...h][0].split('_');Object.assign(l,{year:+y,period:p,scope:s,verified:1});c++}}
 if(c){fs.writeFileSync(j.f,JSON.stringify(j.w));n+=c;per[j.s]=c}}
console.log('xác định được',n,per);
