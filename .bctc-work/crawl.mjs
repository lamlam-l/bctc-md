// node .bctc-work/crawl.mjs MÃ [url bắt đầu ...]  -> .bctc-work/ir/MÃ.json {symbol, ir_url, links:[{title,url,ctx,page}]}
// --all: chạy mọi công ty trong list.json chưa có kết quả
import fs from 'node:fs';import{pool,sleep}from'../scripts/lib.mjs';
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const nd=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase().replace(/\s+/g,' ').trim();
const ent=s=>s.replace(/&#x([0-9a-f]+);/gi,(_,h)=>String.fromCodePoint(parseInt(h,16))).replace(/&#(\d+);/g,(_,d)=>String.fromCodePoint(+d)).replace(/&nbsp;/g,' ').replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
const strip=h=>ent(h.replace(/<(script|style)[\s\S]*?<\/\1>/gi,' ').replace(/<[^>]*>/g,' ')).replace(/\s+/g,' ').trim();
const root=h=>{const p=h.replace(/^www\./,'').split('.');return p.slice(/^(com|net|org|gov|edu)$/.test(p.at(-2))?-3:-2).join('.')};
const FILE=/\.(pdf|docx?|xlsx?|zip|rar|7z)([?#]|$)/i,DL=/download|tai-?ve|getfile|attachment|viewfile/i;
const FIN=/bao[ -]cao[ -]tai[ -]chinh|bctc|financial[ -_]?(report|statement)/,IR=/co[ -]dong|nha[ -]dau[ -]tu|investor|quan[ -]he|cong[ -]bo[ -]thong[ -]tin|shareholder|tai[ -]chinh/;
async function crawl(sym,starts){
 const seen=new Set(),files=new Map(),pageHits=new Map(),q=[];let err='',pages=0;
 const push=(u,s)=>{try{const x=new URL(u);x.hash='';u=x.href}catch{return}if(!seen.has(u)){seen.add(u);q.push({u,s})}};
 for(const s of starts)push(s,100);let host=root(new URL(starts[0]).hostname);
 const t0=Date.now();
 while(q.length&&pages<70&&Date.now()-t0<240000){
  q.sort((a,b)=>b.s-a.s);const{u,s}=q.shift();if(s<=0)break;let h,base;
  try{const r=await fetch(u,{headers:{'user-agent':UA,'accept-language':'vi,en;q=0.5'},signal:AbortSignal.timeout(20000)});base=r.url;if(!r.ok){err||=`HTTP ${r.status} ${u}`;await r.body?.cancel();if(pages===0&&!q.length)break;continue}
   if(!/html|xml|json/.test(r.headers.get('content-type')||'html')){await r.body?.cancel();continue}h=await r.text()}catch(e){err||=`${e.cause?.code||e.name} ${u}`;continue}
  if(pages===0)host=root(new URL(base).hostname);pages++;const pn=nd(decodeURIComponent(u));const pageFin=FIN.test(pn);
  const pt=strip(h.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]||'');const re=/<a\b([^>]*)>([\s\S]*?)<\/a>/gi;let m;
  while(m=re.exec(h)){const at=m[1],href=ent(at.match(/href\s*=\s*["']?([^"'\s>]+(?:[^"'>]*(?=["']))?)/i)?.[1]||'');if(!href||/^(javascript|mailto|tel|#)/i.test(href))continue;
   let U;try{U=new URL(href,base)}catch{continue}const txt=strip(m[2])||ent(at.match(/title\s*=\s*"([^"]*)"/i)?.[1]||'');
   const ctx=strip(h.slice(Math.max(0,m.index-700),m.index)).slice(-160);
   const dec=(()=>{try{return decodeURIComponent(U.href)}catch{return U.href}})();const n=nd(txt+' '+dec.replace(/[_%+]/g,' '));
   if(FILE.test(U.href)||(DL.test(U.href)&&(FIN.test(n)||pageFin))){if(!files.has(U.href)||files.get(U.href).title.length<txt.length)files.set(U.href,{title:txt,url:U.href,ctx,page:u});pageHits.set(u,(pageHits.get(u)||0)+(FIN.test(n+' '+nd(ctx))?1:0));continue}
   if(root(U.hostname)!==host||/\.(jpe?g|png|gif|mp4|css|js|svg)(\?|$)/i.test(U.href)||/\/(en|english)(\/|$)/i.test(U.pathname))continue;
   let sc=0;const yr=+(n.match(/20(1\d|2\d)/)?.[0]||0);if(FIN.test(n))sc=60;else if(IR.test(n))sc=30;
   if(s>=50&&/([?&/](page|trang|p|paged|pageindex)[=/-]?\d+)/i.test(U.href)&&(pageFin||s>=60))sc=Math.max(sc,55);
   if(sc&&yr>=2025)sc+=8;if(yr&&yr<2025)sc=0;if(/6 thang|ban nien|thuong nien|quan tri|nghi quyet|tuyen dung|tin-tuc-su-kien/.test(n))sc-=25;
   if(sc>0)push(U.href,sc)}
  // link file nằm trong JSON/JS của trang
  for(const x of h.replace(/\\u002F/gi,'/').replace(/\\\//g,'/').matchAll(/["'(]((?:https?:\/)?\/[^"'()<>\\]{5,300}?\.(?:pdf|zip|rar))(?:[?"')\\])/gi)){try{const U=new URL(ent(x[1]),base).href;if(!files.has(U))files.set(U,{title:'',url:U,ctx:'',page:u})}catch{}}
  await sleep(250)}
 const fin=[...files.values()].filter(f=>{const n=nd([f.title,f.ctx,(()=>{try{return decodeURIComponent(f.url)}catch{return f.url}})(),f.page].join(' ').replace(/[_+]/g,' '));return FIN.test(n)||/quy|soat xet|kiem toan|hop nhat/.test(n)});
 const ir=[...pageHits].sort((a,b)=>b[1]-a[1])[0]?.[0]||null;
 const F0=`.bctc-work/ir/${sym}.json`;if(process.argv[2]!=='--all'&&fs.existsSync(F0)){const o=JSON.parse(fs.readFileSync(F0));const h=new Set(fin.map(x=>x.url));fin.push(...o.links.filter(x=>!h.has(x.url)))}
 const out={symbol:sym,start:starts[0],ir_url:ir,pages,err,links:fin};fs.writeFileSync(`.bctc-work/ir/${sym}.json`,JSON.stringify(out,null,0));return out}
const a=process.argv.slice(2);
if(a[0]==='--all'){const L=JSON.parse(fs.readFileSync('.bctc-work/list.json')).filter(c=>!['HPG','VNM','TCB'].includes(c.symbol)&&c.web&&!fs.existsSync(`.bctc-work/ir/${c.symbol}.json`));
 await pool(L,14,async c=>{try{const w=/^http/.test(c.web)?c.web:'http://'+c.web;const alt=w.replace(/^http:/,'https:');const r=await crawl(c.symbol,[...new Set([alt,w])]);console.log(c.symbol,r.pages,r.links.length,r.err)}catch(e){console.log(c.symbol,'LỖI',e.message)}});console.log('XONG')}
else{const r=await crawl(a[0],a.slice(1));console.log(`${r.symbol}: ${r.pages} trang, ${r.links.length} file, ir=${r.ir_url} ${r.err}`);for(const l of r.links.slice(0,8))console.log(' ',l.title.slice(0,70),'|',l.url)}
