// 임시 데이터베이스 시험. 이 폴더에서: npm i --no-save @electric-sql/pglite && node raid_dev.test.mjs (실제 서버에 접속하지 않음)
import {PGlite} from '@electric-sql/pglite'; import fs from 'fs';
const rd=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8'),db=new PGlite(); await db.exec('create role anon nologin; create role authenticated nologin;'); await db.exec(rd('./duel_dev.sql')); await db.exec(rd('./raid_dev.sql'));
let n=0;const ok=(c,m)=>{if(!c)throw Error('FAIL '+m);n++;},one=async(q,p=[])=>Object.values((await db.query(q,p)).rows[0])[0],K=s=>(s+'x'.repeat(30)).slice(0,30);
const q=(nm,lv,o={})=>({n:nm,lv,rlm:Math.floor((lv-1)/10),apt:'gi',jl:{gn:6,ch:6,sb:6,ng:6,os:6,ss:6},pf:{},eq:{cs:['sj','sx','tsap',null,null],si:'tn'},eqp:{},...o}),team=(lv,o)=>[q('가',lv,o),null,q('나',lv),null,q('다',lv),q('라',lv),q('마',lv),null,null];
const start=(u,a=team(20),k=K(u))=>one('select dev_raid_start($1,$2,$3,$4)',[u,k,u+'문',JSON.stringify(a)]),end=(u,id,v,k=K(u))=>one('select dev_raid_end($1,$2,$3,$4)',[u,k,id,v]),board=u=>one('select dev_raid_board($1)',[u]),claim=(u,k=K(u))=>one('select dev_raid_claim($1,$2)',[u,k]);
await db.exec('set role anon');
for(const t of ['run','best']){let e=0;try{await db.query('select * from dev_raid_'+t);}catch{e=1;}ok(e,'no direct read '+t);}
for(const f of ["_dev_raid_cap(1)","_dev_raid_rank(current_date)"]){let e=0;try{await db.query('select '+f);}catch{e=1;}ok(e,'internal '+f);}
let s=await start('갑');ok(s.status==='ok'&&s.at.length===9&&s.seed>=0,'start');ok((await start('갑',team(20),K('다른'))).status==='badkey','key');ok((await start('갑',team(51))).status==='badteam','level');ok((await start('갑',[q('가',20),...Array(8).fill(null)])).status==='badteam','five');
ok((await end('을',s.id,5000)).status==='closed','not mine');let e=await end('갑',s.id,9000);ok(e.status==='ok'&&e.best===9000&&e.rank>1&&e.rank<101,'end '+JSON.stringify(e));ok((await end('갑',s.id,9500)).status==='closed','once');
s=await start('갑');ok((await end('갑',s.id,64001)).status==='badscore'&&(await end('갑',s.id,9000)).status==='closed','cap');s=await start('갑');ok((await end('갑',s.id,-1)).status==='badscore','negative');
s=await start('갑');e=await end('갑',s.id,7000);ok(e.best===9000,'keeps best');s=await start('갑');e=await end('갑',s.id,60000);ok(e.best===60000&&e.rank===1,'top');
s=await start('을');e=await end('을',s.id,60000);ok(e.rank===2,'tie goes to the first');s=await start('병',team(5));e=await end('병',s.id,100);ok(e.rank===103,'last');
let b=await board('병');ok(b.total===103&&b.rank===103&&b.rows.length===16&&b.rows[0].user==='갑'&&b.rows[0].name==='갑문'&&b.rows[0].at.length===9&&b.rows[2].bot&&!b.rows[2].at,'board '+b.rows.length);ok((await board('없음')).rank===null,'stranger');
const bots=b.rows.filter(r=>r.bot).map(r=>r.score);ok(bots.every((v,i)=>!i||v<=bots[i-1])&&bots[0]>26000&&bots[0]<33000,'bots '+bots[0]);
await db.exec('reset role');ok(await one("select count(distinct _dev_raid_beast(date '2026-12-28'+7*g))::int from generate_series(0,4) g")===5,'five beasts');ok((await one("select _dev_raid_beast('2026-12-28')"))==='turtle'&&(await one("select _dev_raid_beast('2027-01-04')"))==='dragon','same order as game');
for(let i=0;i<20;i++)await start('정');ok((await start('정')).status==='limit','limit');
s=await start('을');await db.exec("update dev_raid_run set created_at=now()-interval '11 minutes' where id='"+s.id+"'");ok((await end('을',s.id,5)).status==='closed','late');
ok((await claim('갑')).prizes.length===0,'not yet');await db.exec("update dev_raid_best set wk=wk-7; update dev_raid_run set wk=wk-7");
s=await start('을');await db.exec("update dev_raid_run set wk=wk-7 where id='"+s.id+"'");ok((await end('을',s.id,5)).status==='closed','last week closed');
let c=await claim('갑');ok(c.prizes.length===1&&c.prizes[0].rank===1&&c.prizes[0].n===3,'claim '+JSON.stringify(c));ok((await claim('갑')).prizes.length===0,'claim once');ok((await claim('병')).prizes.length===0,'needs three');ok((await claim('갑',K('x'))).status==='badkey','claim key');ok((await board('갑')).rank===null,'new week');
await db.exec(rd('./raid_dev.sql').split('-- 지우기')[1].split('\n').slice(1).map(l=>l.replace(/^-- /,'')).join('\n'));ok(await one("select count(*)::int from pg_class where relname like 'dev_raid%'")===0,'dropped');
console.log('ok',n);
