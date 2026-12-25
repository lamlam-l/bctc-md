// So dung lượng link official trong ir-patch.json với link nền đã có -> phát hiện nhãn sai. Ghi xcheck.json {bad:[url|id]}
import fs from 'node:fs';import{pool,HEADERS}from'../scripts/lib.mjs';
const cf='.bctc-work/sizes.json';const S=fs.existsSync(cf)?JSON.parse(fs.readFileSync(cf)):{};
const size=async u=>{if(u in S)return;try{const r=await fetch(u,{headers:{...HEADERS,range:'bytes=0-0'},signal:AbortSignal.timeout(25000)});const cr=r.headers.get('content-range');S[u]=r.ok?+(cr?.split('/')[1]||(r.status===200?r.headers.get('content-length'):0)||0):0;await r.body?.cancel()}catch{S[u]=0}};
const P=JSON.parse(fs.readFileSync('.bctc-work/ir-patch.json')).companies;const D=new Map(JSON.parse(fs.readFileSync('company_list.json')).companies.map(c=>[c.symbol,c]));
const id=r=>`${r.year}_${r.period}_${r.scope}`;const only=process.argv[2]&&new Set(process.argv[2].split(','));
const J=P.filter(c=>c.reports.length&&(!only||only.has(c.symbol)));const base=new Map();
// link nền: lấy từ patch nền (đủ cả vietstock và cafef)
for(const f of fs.readdirSync('.bctc-work').filter(f=>/^base-\d+\.json$/.test(f)))for(const c of JSON.parse(fs.readFileSync('.bctc-work/'+f)).companies)base.set(c.symbol,c.reports);
const urls=[...new Set(J.flatMap(c=>[...c.reports.map(r=>r.url),...(base.get(c.symbol)||[]).map(r=>r.url)]))].filter(u=>!(u in S));
console.log('đo',urls.length);let n=0;await pool(urls.sort(()=>Math.random()-.5),24,async u=>{await size(u);if(++n%3000===0){console.log(n);fs.writeFileSync(cf,JSON.stringify(S))}});fs.writeFileSync(cf,JSON.stringify(S));
let same=0,unk=0,none=0;const bad=[],dead=[];const per={};
for(const c of J){const m=new Map();for(const r of base.get(c.symbol)||[]){const z=S[r.url];if(z>20000)(m.get(z)??m.set(z,new Set).get(z)).add(id(r))}
 const own=new Map();for(const r of c.reports){const z=S[r.url];const p=per[c.symbol]??=[0,0,0];if(!z){dead.push(r.url);unk++;continue}
  if(z>20000&&own.has(z)&&own.get(z)!==id(r))bad.push({s:c.symbol,id:id(r),url:r.url,as:['trùng '+own.get(z)]});own.set(z,id(r));
  const h=m.get(z);p[2]++;if(!h){none++;continue}if(h.has(id(r))){same++;p[0]++}else{p[1]++;bad.push({s:c.symbol,id:id(r),url:r.url,as:[...h]})}}}
console.log('trùng khớp nhãn',same,'| không có file trùng',none,'| lệch nhãn',bad.length,'| không đo được',unk);
fs.writeFileSync('.bctc-work/xcheck.json',JSON.stringify({bad,dead}));const k={};bad.forEach(b=>k[b.s]=(k[b.s]||0)+1);console.log(k);for(const b of bad.slice(0,45))console.log(b.s,b.id,'<>',b.as.join(','),decodeURIComponent(b.url.split('/').pop()).slice(0,90));
