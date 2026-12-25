// ir-patch.json + xcheck.json -> ir-final-XX.json: file trùng link nền thì theo nhãn nguồn nền; trùng nội bộ hoặc không mở được thì bỏ
import fs from 'node:fs';const P=JSON.parse(fs.readFileSync('.bctc-work/ir-patch.json')).companies,{bad,dead}=JSON.parse(fs.readFileSync('.bctc-work/xcheck.json'));
const B=new Map(bad.map(b=>[b.s+b.url,b])),D=new Set(dead);let mv=0,dr=0,dd=0,n=0;
for(const f of fs.readdirSync('.bctc-work').filter(f=>/^ir-final-/.test(f)))fs.unlinkSync('.bctc-work/'+f);
const out=P.map(c=>{const dupN=bad.filter(b=>b.s===c.symbol&&/trùng/.test(b.as[0])).length;const ids=new Set(c.reports.map(r=>`${r.year}_${r.period}_${r.scope}`));
 const dupIds=new Set(bad.filter(b=>b.s===c.symbol&&/trùng/.test(b.as[0])).map(b=>b.as[0].slice(6)));
 const reports=dupN>8?(dr+=c.reports.length,[]):c.reports.flatMap(r=>{if(D.has(r.url)){dd++;return[r]}const b=B.get(c.symbol+r.url);if(dupIds.has(`${r.year}_${r.period}_${r.scope}`)&&!b){dr++;return[]}if(!b)return[r];
  if(b.as.length===1&&!/trùng/.test(b.as[0])&&!ids.has(b.as[0])&&!/6T/.test(b.as[0])){const[y,p,s]=b.as[0].split('_');mv++;return[{...r,year:+y,period:p,scope:s}]}dr++;return[]});n+=reports.length;return{...c,reports}});
for(let i=0;i*60<out.length;i++)fs.writeFileSync(`.bctc-work/ir-final-${String(i+1).padStart(2,'0')}.json`,JSON.stringify({companies:out.slice(i*60,i*60+60)}));
console.log('công ty',out.length,'link',n,'| sửa nhãn',mv,'bỏ',dr,'không mở được',dd);
