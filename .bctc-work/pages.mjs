// đếm trang các file web đáng ngờ -> pages.json {url:{n,size}}; chạy tiếp được
import fs from 'node:fs';import{execFile}from'node:child_process';
const d=JSON.parse(fs.readFileSync('company_list.json')),S=JSON.parse(fs.readFileSync('.bctc-work/sizes.json'));const F='.bctc-work/pages.json';const P=fs.existsSync(F)?JSON.parse(fs.readFileSync(F)):{};
const dir='.bctc-work/tmp-pages';fs.mkdirSync(dir,{recursive:true});
const T=[];for(const c of d.companies)for(const r of c.reports)if(r.official&&!P[r.url]){const z=S[r.url],n=decodeURIComponent(r.url.replace(/%(?![0-9a-f]{2})/gi,''));if(!z||z<1.5e6||(z<4e6&&/cbtt|cong.?bo.?thong|(^|[^a-z])cv([^a-z]|$)|cong.?van/i.test(n.split('/').pop())))T.push(r.url)}
console.log('cần xem',T.length);const host=u=>new URL(u).hostname,act={};let i=0,id=0;const t0=Date.now();
const run=(c,a)=>new Promise(r=>execFile(c,a,{maxBuffer:1e7},(e,o)=>r(o||'')));
async function w(){while(T.length&&Date.now()-t0<+(process.argv[2]||70)*1000){const k=T.findIndex(u=>(act[host(u)]||0)<3);if(k<0){await new Promise(r=>setTimeout(r,100));continue}const u=T.splice(k,1)[0],h=host(u);act[h]=(act[h]||0)+1;const f=`${dir}/${id++}`;
 await run('curl',['-s','-L','-m','25','--max-filesize','30000000','-A','Mozilla/5.0','-o',f,u]);let n=null,size=0;if(fs.existsSync(f)){size=fs.statSync(f).size;const o=await run('pdfinfo',[f]);n=+(o.match(/Pages:\s+(\d+)/)?.[1]||0)||null;fs.unlinkSync(f)}P[u]={n,size};act[h]--;i++}}
await Promise.all(Array.from({length:14},w));fs.writeFileSync(F,JSON.stringify(P));console.log('xong',i,'còn',T.length);
