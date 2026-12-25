// node .bctc-work/tmp-S9/ezir.mjs MÃ... : lấy BCTC từ API công khai mà trang EzIR tự gọi (chỉ dùng khi web công ty trỏ tới EzIR của mã đó)
import fs from 'node:fs';
const h={'user-agent':'Mozilla/5.0',origin:'https://ezir.fpts.com.vn',referer:'https://ezir.fpts.com.vn/'};
for(const s of process.argv.slice(2)){
 const f=`.bctc-work/ir/${s}.json`;const w=fs.existsSync(f)?JSON.parse(fs.readFileSync(f)):{symbol:s,links:[]};
 const seen=new Set(w.links.map(l=>l.url));let n=0;
 for(const q of ['&cbtt=1&newsType=2','&newsType=2','&newsType=1','&cbtt=1&newsType=1']){
  const r=await fetch(`https://gateway.fpts.com.vn/news/api/gateway/v1/mobile/list?folder=86&code=${s}&pageSize=2000&selectedPage=1${q}`,{headers:h});
  if(!r.ok){console.log(s,'HTTP',r.status);continue}
  for(const x of (await r.json()).Data?.Table1||[]){
   const y=+(x.DatePub||'').slice(6,10);const url=(x.URL||'').replace(/\\/g,'/').replace(/^http:\/\/file\.fpts/,'https://file.fpts').replace(/ /g,'%20');
   if(y<2025||!url||!/\.(pdf|docx?|xlsx?|zip|rar)$/i.test(url)||!/báo cáo tài chính|bctc/i.test((x.Title||'').normalize('NFC'))||seen.has(url))continue;
   seen.add(url);w.links.push({title:x.Title,url,date:x.DatePub,page:`https://ezir.fpts.com.vn/thongtindoanhnghiepclient/${s}`});n++}}
 w.ir_url=`https://ezir.fpts.com.vn/thongtindoanhnghiepclient/${s}`;
 fs.writeFileSync(f,JSON.stringify(w,null,1));console.log(s,'+',n,'total',w.links.length)}
