// 임시 데이터베이스 시험. 이 폴더에서: npm i --no-save @electric-sql/pglite && node duel_dev.test.mjs (실제 서버에 접속하지 않음)
import {PGlite} from '@electric-sql/pglite'; import fs from 'fs';
const db=new PGlite(); await db.exec('create role anon nologin; create role authenticated nologin;'); await db.exec(fs.readFileSync(new URL('./duel_dev.sql',import.meta.url),'utf8'));
let n=0;const ok=(c,m)=>{if(!c)throw Error('FAIL '+m);n++;};
const one=async(q,p=[])=>Object.values((await db.query(q,p)).rows[0])[0];
const K=s=>(s+'x'.repeat(30)).slice(0,30);
const q=(nm,lv=20,o={})=>({n:nm,lv,rlm:Math.floor((lv-1)/10),apt:'gi',jl:{gn:6,ch:6,sb:6,ng:6,os:6,ss:6},pf:{sj:2},eq:{cs:['sj','sx','tsap',null,null],si:'tn'},eqp:{w:{g:1,p:'w',v:9},a:null},...o});
const solo=(lv,o)=>[null,null,null,null,null,q('가',lv,o),null,null,null], team=lv=>[q('가',lv),null,q('나',lv),null,q('다',lv),q('라',lv),q('마',lv),null,null];
const put=(u,m,a,k=K(u))=>one('select dev_duel_put($1,$2,$3,$4,$5)',[u,k,u+'문',m,JSON.stringify(a)]);
const start=(u,m)=>one('select dev_duel_start($1,$2,$3)',[u,K(u),m]), end=(u,id,w,k=K(u))=>one('select dev_duel_end($1,$2,$3,$4)',[u,k,id,w]);
const sane=async m=>{const r=(await db.query('select rank,name,bot from dev_duel_rank where mode=$1 order by rank',[m])).rows;ok(r.every((x,i)=>x.rank===i+1),'contiguous '+m);return r;};
await db.exec('set role anon'); // 게임과 같은 권한
for(const t of ['user','team','rank','match','week','state']){let e=0;try{await db.query('select * from dev_duel_'+t);}catch{e=1;}ok(e,'no direct read '+t);}
for(const f of ["_dev_duel_auth('a','b')","_dev_duel_settle()"]){let e=0;try{await db.query('select '+f);}catch{e=1;}ok(e,'internal '+f);}
ok((await put('갑','solo',solo(20))).rank===100,'enter at 100');ok((await put('을','solo',solo(20))).rank===100,'second enters last');
ok((await put('갑','solo',solo(20),K('다른열쇠'))).status==='badkey','key');ok((await put('갑','solo',solo(20))).rank===99,'keeps rank');
for(const [o,m] of [[{lv:51},'lv'],[{jl:{gn:19,ch:6,sb:6,ng:6,os:6,ss:6}},'jl'],[{jl:{gn:6}},'jl missing'],[{rlm:4},'realm'],[{eqp:{w:{g:3}}},'grade'],[{eqp:{w:{g:0,v:10}}},'roll'],[{eqp:{a:{g:1,v:99}}},'roll a'],[{eqp:{w:{g:2,v:25}}},'roll best'],[{eqp:{w:{g:1,en:5}}},'enhance'],[{n:'<b>길고긴이름'.repeat(2)},'name'],[{lv:'20'},'type'],[{lv:20.5},'fraction'],[{eq:{}},'eq']])ok((await put('갑','solo',solo(20,o))).status==='badteam','reject '+m);
ok((await put('갑','solo',solo(20,{eqp:{w:{g:2,v:24},a:{g:2,v:19},c:{g:2,v:13}}}))).status==='ok','best gear');ok((await put('갑','team',solo(20))).status==='badteam','size');ok((await put('갑','team',team(30))).status==='ok','team');ok((await start('병','solo')).status==='noteam','no team');
// 다섯 번, 앞뒤 10명, 자리 차지
let r=99;for(let i=0;i<5;i++){const s=await start('갑','solo');ok(s.status==='ok'&&s.left===49-i&&s.rank===r&&s.foe.rank!==r&&Math.abs(s.foe.rank-r)<=10&&s.foe.rank<=100,'start');
  ok((await end('을',s.id,true)).status==='closed','not mine');const e=await end('갑',s.id,true);const want=s.foe.rank<r&&s.foe.lv<=35?s.foe.rank:r;ok(e.rank===want&&e.was===r,'take '+JSON.stringify([s.foe,e]));r=e.rank;ok((await end('갑',s.id,true)).status==='closed','once');}
await db.exec('reset role');await db.exec("update dev_duel_user set day_n=50");ok((await start('갑','solo')).status==='limit','limit');await sane('solo');await sane('team');
// 유저끼리: 방어자가 밀리고 기록이 남는다
await db.exec("update dev_duel_user set day_n=0; delete from dev_duel_rank where mode='solo'; insert into dev_duel_rank(mode,rank,name) values('solo',1,'을'),('solo',2,'갑')");
let s=await start('갑','solo');ok(s.foe.user==='을'&&s.foe.at.length===9&&s.foe.name==='을문','user foe');ok((await end('갑',s.id,true)).rank===1,'beat user');
let rows=await sane('solo');ok(rows[0].name==='갑'&&rows[1].name==='을','swap');const log=await one('select dev_duel_log($1,$2)',['을',K('을')]);ok(log.rows.length===1&&log.rows[0].lost===true&&log.rows[0].attacker==='갑'&&log.rows[0].seed===s.seed,'log');
s=await start('을','solo');ok((await end('을',s.id,false)).rank===2,'loss keeps');s=await start('을','solo');ok(await one('select win is null from dev_duel_match where id=$1',[s.id]),'left open');
await db.exec("update dev_duel_match set created_at=now()-interval '11 minutes' where ended_at is null");ok((await end('을',s.id,true)).status==='closed','late');
// 레벨 차가 너무 큰 승리
await db.exec("update dev_duel_team set lv=50 where name='갑' and mode='solo'");s=await start('을','solo');ok((await end('을',s.id,true)).win===false,'implausible');
// 주간 정산
await db.exec("update dev_duel_state set wk=wk-7; update dev_duel_match set created_at=created_at-interval '7 days'");
let c=await one('select dev_duel_claim($1,$2)',['갑',K('갑')]);ok(c.prizes.length===1&&c.prizes[0].mode==='solo'&&c.prizes[0].rank===1&&c.prizes[0].n>=1,'claim '+JSON.stringify(c));ok((await one('select dev_duel_claim($1,$2)',['갑',K('갑')])).prizes.length===0,'claim once');
await db.exec("insert into dev_duel_week values('2026-01-05','team','을',80,4),('2026-01-12','team','을',80,5)");c=await one('select dev_duel_claim($1,$2)',['을',K('을')]);ok(c.prizes.filter(p=>p.mode==='team').length===1,'five times');
const b=await one('select dev_duel_board($1,$2)',['갑','team']);ok(b.rank===100&&b.total===100&&b.rows.length===21&&b.rows.at(-1).user==='갑','board '+[b.rank,b.total,b.rows.length]);ok((await one('select dev_duel_board($1,$2)',['없음','team'])).rows.length===10,'guest board');ok((await one('select dev_duel_board($1,$2)',['갑','solo'])).rows.find(x=>x.user==='갑').who==='가','who');
// 지우기 블록
const sql=fs.readFileSync(new URL('./duel_dev.sql',import.meta.url),'utf8').split('-- 지우기')[1].split('\n').slice(1).map(l=>l.replace(/^-- /,'')).join('\n');await db.exec(sql);ok(await one("select count(*)::int from pg_class where relname like '%dev_duel%'")===0,'clean drop');
console.log('ok',n);
