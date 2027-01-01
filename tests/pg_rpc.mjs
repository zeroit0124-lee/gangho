// 시험용 서버: 임시 데이터베이스에 docs/server 의 SQL을 그대로 넣고 게임의 호출을 받는다. node pg_rpc.mjs <pglite 경로> <포트>
import fs from 'fs';import http from 'http';const {PGlite}=await import(process.argv[2]);
const db=new PGlite(),D=new URL('../docs/server/',import.meta.url);await db.exec('create role anon nologin;create role authenticated nologin;');
for(const f of ['duel','raid','rank','loot','rank_blade','rank_spear','rank_fist','guard','seal','account']){const p=new URL(f+'_dev.sql',D);if(fs.existsSync(p))await db.exec(fs.readFileSync(p,'utf8'));}
http.createServer((q,s)=>{let b='';q.on('data',d=>b+=d);q.on('end',async()=>{try{let r;if(q.url==='/sql')r=(await db.query(b)).rows;else{const fn=q.url.split('/rpc/')[1],a=JSON.parse(b||'{}'),K=Object.keys(a);if(!/^dev_\w+$/.test(fn))throw Error(fn);
  await db.exec('set role anon');try{r=Object.values((await db.query(`select public.${fn}(${K.map((k,i)=>k+'=>$'+(i+1)).join(',')})`,K.map(k=>a[k]!==null&&typeof a[k]==='object'&&k!=='p_lots'?JSON.stringify(a[k]):a[k]))).rows[0])[0];}finally{await db.exec('reset role');}}
  s.end(JSON.stringify(r));}catch(e){s.statusCode=400;s.end(JSON.stringify({error:String(e.message)}));}});}).listen(+process.argv[3],'127.0.0.1',()=>console.log('ready'));
