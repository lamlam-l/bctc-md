// Phân loại link thô trong .bctc-work/ir/*.json -> patch official. Chỉ nhận mục rõ năm, kỳ, phạm vi; mâu thuẫn thì bỏ và ghi log.
import fs from 'node:fs';
const nd=s=>s.replace(/&(?:amp;)?([a-z])(?:acute|grave|circ|tilde|uml|cedil|ring);/gi,'$1').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase();
const dec=u=>{try{return decodeURIComponent(u)}catch{return u}};
const sp=s=>nd(s).replace(/%20/g,' ').replace(/[_\-.+\/,;:()\[\]–|]+/g,' ').replace(/\s+/g,' ').trim();
const R={i:1,ii:2,iii:3,iv:4,1:1,2:2,3:3,4:4};
export function parse(raw){let t=' '+sp(raw)+' ';{const b=t.search(/bctc|bao cao tai chinh/),g=t.search(/giai trinh/);if(b>=0&&g>b){const h=t.slice(0,g);if(/20[12]\d|quy|\bq[1-4]/.test(h.slice(b)))t=h+' '}}const o={};const dm=t.match(/\b20[12]\d(0[1-9]|1[0-2])([0-3]\d)\b/)||(x=>x&&[0,x[2],x[1]])(t.match(/\b([0-3]\d)(0[1-9]|1[0-2])20[12]\d\b/));const md=dm?+dm[1]*100+ +dm[2]:0;
 if(/giai trinh|cong van|nghi quyet|hop dong kiem toan|don vi kiem toan|to trinh|thuong nien|quan tri|tai lieu|cbtt ve viec thay doi|ty le an toan|tom tat|english|\beng?\b|financial statement|consolidated|separate|usd/.test(t)&&!/bctc|bao cao tai chinh/.test(t))o.bad=/financial|consolidated|separate/.test(t)&&/\bvie?\b|\bvn\b/.test(t)?0:1;
 if(/thuong nien|annual report|tinh hinh quan tri|nghi quyet|hop dong kiem toan|don vi kiem toan|to trinh|tom tat|\beng\b|\ben\b|english|tieng anh|diem tin|ban tin|slide|audited|ty le an toan|von chu so huu|interim statement|financial report|explanation|explaination|announcement of/.test(t))o.bad=1;
 if(o.bad&&/\b(vn|vi|vie) en\b|\ben (vn|vi|vie)\b|song ngu|\b(tieng viet|t viet|tv) (va )?(english|eng|tieng anh)\b/.test(t)&&!/thuong nien|nghi quyet|hop dong kiem toan|don vi kiem toan|to trinh|tom tat|diem tin|ban tin|slide/.test(t))o.bad=0;
 const iG=t.search(/giai trinh/),iB=t.search(/bctc|bao cao tai chinh/);if(iG>=0&&(iB<0||iG<iB))o.bad=1;
 const hn=/hop ?nhat|\bhn\b|hopnhat/.test(t),r=/cong ty me|\bcty me\b|congtyme|\brieng\b|bctcrieng|\bctm\b|rieng le|\brl\b|tong hop|\bme\b/.test(t);o.s=hn&&r?'?':hn?'HN':r?'R':null;
 t=t.replace(/chua (duoc |qua )?(soat xet|kiem toan)|truoc (soat xet|kiem toan)/g,' ');o.sx=/soat ?xet|\bsx\b|da xem xet/.test(t);o.kt=/(?<!chua )kiem ?toan|\bkt\b/.test(t)&&!/chua kiem toan|truoc kiem toan/.test(t);
 const q=[...t.matchAll(/(?:\bqu[yi]|\bq)\s?0?(iv|iii|ii|i|[1-4])(?=\s|nam|20)/g)].map(m=>R[m[1]]);const q2=[...t.matchAll(/\b([1-4])q\s?(?:20)?\d\d\b/g)].map(m=>+m[1]);const Q=[...new Set([...q,...q2])];
 if(!Q.length){const e=t.match(/ket thuc ngay 3[01] (?:thang )?0?([39])\b/);if(e)Q.push(e[1]==='3'?1:3)}
 if(/6 ?thang|\b6t\b|ban nien|giua nien do|sau thang|30 0?6 (20)?\d\d/.test(t)&&!Q.length){o.p='6T';o.d6=!/6 ?thang|\b6t\b|ban nien|giua nien do|sau thang/.test(t)}
 else if(/9 ?thang|\b9t\b/.test(t)&&!Q.length)o.p='9T';else if(Q.length===1)o.p='Q'+Q[0];else if(Q.length>1)o.p='?';
 else if(o.kt||/\bnam 20\d\d\b|\bca nam\b|31 12 20\d\d/.test(t))o.p='CN';
 if(o.p==='Q2'&&(o.sx||o.kt||/ban nien/.test(t)))o.p='6T';if(o.p==='Q2'&&md>=810&&md<=1015)o.p='6T';else if(o.p==='Q2'&&/giua nien do/.test(t)&&!(md>=700&&md<810))o.p='?';if(/^Q[13]$/.test(o.p)&&o.sx)o.p+='SX';if(o.p==='Q4'&&o.kt)o.p='CN';if(o.p==='9T'&&o.sx)o.p='Q3SX';if(o.p==='CN'&&!o.kt)o.weak=1;
 const y=new Set();for(const m of t.matchAll(/(?:nam|quy (?:iv|iii|ii|i|[1-4])|q[1-4]|thang(?: dau)?(?: nam)?|bctc|toan|xet|nhat|me|rieng) ?(20[12]\d)\b/g))y.add(+m[1]);
 if(!y.size)for(const m of t.matchAll(/(?<!\d)(20[12]\d)(?!\d)/g))y.add(+m[1]);if(!y.size)for(const m of t.matchAll(/\bq[1-4] ?(2\d)\b|\b[1-4]q(2\d)\b/g))y.add(2000+ +(m[1]||m[2]));
 o.y=y.size===1?[...y][0]:y.size?'?':null;o.fin=/bctc|bao cao tai chinh|bao cao (hop nhat|rieng|cong ty me) (quy|nam)|bao cao kiem toan nam/.test(t);return o}
const pick=(a,b)=>a==null?b:b==null||a===b?a:'!';
if(process.argv[1].endsWith('ir-build.mjs')){
const D=JSON.parse(fs.readFileSync('company_list.json'));const st=[],log=[];const comps=[];
const names=new Map(JSON.parse(fs.readFileSync('.bctc-work/list.json')).map(c=>[c.symbol,c]));
const ONLY=process.argv[2]==='--check'&&new Set(process.argv[3].split(','));
for(const c of D.companies){if(ONLY&&!ONLY.has(c.symbol))continue;const f=`.bctc-work/ir/${c.symbol}.json`;if(!fs.existsSync(f)||['HPG','VNM','TCB'].includes(c.symbol))continue;const w=JSON.parse(fs.readFileSync(f));
 const single=!c.reports.some(r=>r.scope==='HN');const have=new Set(c.reports.map(r=>`${r.year}_${r.period}_${r.scope}`));const g=new Map();const rej={};const rj=(k,l)=>{rej[k]=(rej[k]||0)+1;if(rej[k]<=3)log.push(`${c.symbol} ${k}: ${l.title} | ${l.url}`)};
 for(const l of w.links){if(!l.url)continue;{const d=l.url.match(/drive\.google\.com\/file\/d\/([\w-]+)/)||l.url.match(/drive\.google\.com\/open\?id=([\w-]+)/);if(d)l.url=`https://drive.google.com/uc?export=download&id=${d[1]}`;const v=l.url.match(/viewer\.(?:php|html)\?file=(https?[^&]+)/);if(v)l.url=dec(v[1])}const pt=dec(l.url).split(/[?#]/)[0].split('/');let fn=pt.findLast(x=>/\.(pdf|docx?|xlsx?|zip|rar)$/i.test(x))||pt.pop();if(/\b(vi|vie|vn|tieng viet)\b/.test(sp(fn+' '+(l.title||'')))&&/consolid|separat|financial.?(statement|report)/i.test(fn+' '+(l.title||''))){const T=x=>x.replace(/un-?audited|(non|un)-?reviewed/gi,' ').replace(/consolidat\w*/gi,' hop nhat ').replace(/separat\w*/gi,' rieng ').replace(/financial.?(statement|report)s?/gi,' bctc ').replace(/reviewed/gi,' soat xet ').replace(/audited/gi,' kiem toan ');fn=T(fn);l.title=T(l.title||'')}const gen=sp(l.title||'').length<14||/^(tai|xem|download|view|chi tiet|file|dinh kem)\b/.test(sp(l.title||''))&&!/bctc|bao cao tai chinh/.test(sp(l.title||''));const cx=(()=>{if(!gen)return'';const c=(l.ctx||'').slice(-120);const i=Math.max(...['báo cáo tài chính','bctc'].map(k=>c.toLowerCase().lastIndexOf(k)));return /gi[aả]i tr[iì]nh|điểm tin|bản tin/i.test(c.slice(Math.max(0,i-60)))?'giải trình chênh lệch':i<0?c:c.slice(i)})();const A=parse(gen?(l.title||'')+' '+cx:l.title),B=parse(fn);
  if(l.period){A.y=l.year;A.p=l.period;const os=A.s;A.s=l.scope;A.fin=1;A.manual=1;if(B.s==='?')B.s=null;const bothF=os==='?'||parse(fn).s==='?';if(!bothF&&!os&&!B.s&&have.has(`${l.year}_${l.period}_HN`)&&have.has(`${l.year}_${l.period}_R`)&&!/[-_ ]M[-_ .]/.test((l.title||'')+' '+fn)&&parse(l.page||'').s!==l.scope){rj('phạm vi không có căn cứ',l);continue}}
  if(l.verified){const k=`${l.year}_${l.period}_${l.scope}`;if(have.has(k)&&l.period!=='6T')(g.get(k)??g.set(k,[]).get(k)).push({year:l.year,period:l.period,scope:l.scope,url:l.url,official:true,w:-1});continue}
  if(A.bad||B.bad){rj('bỏ',l);continue}
  const tk=(fn.match(/(?<![A-Za-z])[A-Z][A-Z0-9]{2}(?![A-Za-z])/g)||[]).filter(x=>names.has(x)&&!/^(CTG|TCB)$/.test('')&&x!==c.symbol&&!(c.symbol==="CDN"&&x==="DNP"));if(tk.length&&!new RegExp(c.symbol,'i').test(fn)){rj('mã khác '+tk[0],l);continue}
  const C=(A.y==null&&B.y==null)||(A.p==null&&B.p==null)||(A.s==null&&B.s==null)&&gen?parse(cx):{};
  if(!(A.fin||B.fin||/tai-chinh|bctc/i.test(l.page||'')&&(A.p||B.p))){rj('không phải BCTC',l);continue}
  let y=pick(A.y,B.y),s=pick(A.s,B.s),p;
  // tên file chỉ có mốc ngày: cho phép lệch khi file ghi năm công bố
  if(y==='!'&&typeof A.y==='number'&&B.y===A.y+1&&(A.p==='CN'||A.p==='Q4'))y=A.y;
  const au=A.sx||A.kt||B.sx||B.kt;let a=A.p,b=B.p;if(a==='Q2'&&b==='6T'&&B.d6&&!au)b=null;if(A.weak&&b)a=null;if(B.weak&&a)b=null;
  if(a&&b&&a!==b){const n=x=>x.replace('6T','Q2').replace('SX','').replace('9T','Q3');if(n(a)===n(b))p=/6T|SX/.test(a)?a:b;else p='!'}else p=a||b;
  if(p==='Q2'&&au)p='6T';
  y??=C.y;s??=C.s;p??=C.p;
  if(p==='9T'&&!have.has(`${y}_9T_${s||'R'}`)&&have.has(`${y}_Q3_${s||'R'}`))p='Q3';
  if(s==null&&(single||have.has(`${y}_${p}_R`)&&!have.has(`${y}_${p}_HN`)))s='R';
  if(y==='!'||s==='!'||p==='!'||y==='?'||s==='?'||p==='?'){rj('mâu thuẫn',l);continue}
  if(!y||!p||!s){rj('thiếu kỳ/phạm vi',l);continue}
  if(p==='6T'){rj('6T',l);continue}if(y<2025||y>2026||(y===2026&&/CN|Q4/.test(p)&&!have.has(`${y}_${p}_${s}`))){continue}
  const k=`${y}_${p}_${s}`;(g.get(k)??g.set(k,[]).get(k)).push({year:y,period:p,scope:s,url:l.url,official:true,w:(A.weak||B.weak)?1:0})}
 const rs=[];for(const[k,a]of g){a.sort((x,z)=>x.w-z.w);if(a[0].w&&!have.has(k)&&!w.manual)continue;rs.push(...a.slice(0,1).map(({w,...r})=>r))}
 const cov=rs.filter(r=>have.has(`${r.year}_${r.period}_${r.scope}`)).length;st.push([c.symbol,have.size,rs.length,cov,w.links.length,w.err,rej]);
 if(rs.length||w.manual)comps.push({symbol:c.symbol,...(w.ir_url&&{ir_url:w.ir_url}),...(w.note&&{note:w.note}),reports:rs})}
if(ONLY){for(const x of st){const c=comps.find(y=>y.symbol===x[0]),k=new Set((c?.reports||[]).map(r=>`${r.year}_${r.period}_${r.scope}`));const m=D.companies.find(y=>y.symbol===x[0]).reports.map(r=>`${r.year}_${r.period}_${r.scope}`).filter(z=>!k.has(z));console.log(`${x[0]}: nhận ${x[2]} link chính thức, phủ ${x[3]}/${x[1]} kỳ | bị loại: ${JSON.stringify(x[6])}\n  còn thiếu: ${m.slice(0,24).join(' ')}${m.length>24?' ...':''}`);for(const l of log.filter(l=>l.startsWith(x[0]+' ')&&/mâu|thiếu/.test(l)).slice(0,6))console.log('  '+l.slice(0,230))}process.exit(0)}
fs.writeFileSync('.bctc-work/ir-patch.json',JSON.stringify({companies:comps}));fs.writeFileSync('.bctc-work/ir-build.log',log.join('\n'));fs.writeFileSync('.bctc-work/ir-stat.json',JSON.stringify(st));
const pc=st.map(x=>x[3]/x[1]);console.log('đã dò',st.length,'| phủ >=70%:',pc.filter(x=>x>=.7).length,'40-70%:',pc.filter(x=>x>=.4&&x<.7).length,'1-40%:',pc.filter(x=>x>0&&x<.4).length,'0:',pc.filter(x=>!x).length,'| link official',comps.reduce((n,c)=>n+c.reports.length,0));}
