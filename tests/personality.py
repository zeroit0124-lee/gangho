"""성격 13종 효과. Run with python3 -B tests/personality.py"""
import sys
import threading
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from shutil import which

from playwright.sync_api import sync_playwright

from u00 import Handler

CASE = r"""async()=>{
 await startGame();state='test';
 const near=(a,b,m)=>{if(Math.abs(a-b)>1e-6)throw Error(m+' '+a+' != '+b);};
 const ok=(v,m)=>{if(!v)throw Error(m);};
 const D=DISC.load(),S=SECT.load();
 const person=(id,personality,o={})=>({id,n:'시험'+id,lv:45,rlm:4,apt:'beom',personality,tal:null,tal2:[],jl:{gn:5,ch:5,sb:5,ng:5,os:5,ss:5},pf:{},gk:{},
   look:{robe:DYEK.robe[0],hair:'blk'},eq:newEq('sword'),qi:{years:0,at:SNOW(),lock:null,bonus:false},exp:0,pt:0,post:null,...o});
 const reset=(...list)=>{D.list=list;D.pos={head:null,elder:[]};S.dang={};S.wk={};S.elder=[null,null,null];S.trn=[];S.lib2=[null,null,null];S.cave2=[];S.pyo=[];
   for(const k of BKEYS)S.lv[k]=30;S.founded=1;S.wpn=null;};
 ok(PERSONALITIES.length===13&&PERSONALITIES.every(k=>PERSONALITY[k].good),'table');
 // 전투
 const fight=name=>{const q=person(1,name);reset(q);newGame('t');G.fighter={k:'head',q};discApply(q);hpInit(G.fighter);ldBuild(G.fighter);state='test';
   Object.assign(G,{wave:31,elites:4,bosses:3,grade:1,skipN:0});const pay=runPay();return{out:P.ld.cs[0].out,take:P.dmgTake,cd:P.cdK,crit:P.formCrit,flee:P.flee,gold:pay.gold,frag:pay.frag};};
 const b=fight('의협심'),f=Object.fromEntries(PERSONALITIES.map(k=>[k,fight(k)]));
 near(f.호전적.out-b.out,.15,'atk');near(f.호전적.take,b.take*1.05,'take');near(f.신중함.take,b.take*.9,'guard');near(f.신중함.cd,b.cd/.95,'speed');
 near(f.냉철함.crit-b.crit,.05,'crit');near(f.오만함.out-b.out,.1,'arrogant');near(f.겁쟁이.out-b.out,-.1,'coward');
 ok(Math.abs(f.탐욕.gold-b.gold*1.2)<=1&&Math.abs(f.탐욕.frag-b.frag*.8)<=1&&Math.abs(f.무욕.gold-b.gold*.8)<=1,'pay');
 for(const k of ['근면','게으름','야심가','고독함','인덕'])ok(JSON.stringify(f[k])===JSON.stringify(b),'combat unaffected '+k);
 fight('겁쟁이');G.spawnLeft=0;G.waveT=99;WM.m=null;P.inv=99;keys.KeyD=1;const walk=hp=>{P.hp=hp;const x=P.x;update(.01);return P.x-x;};const slow=walk(P.maxHp),fast=walk(P.maxHp*.3);keys.KeyD=0;near(fast/slow,1.3,'flee');
 newGame('t');G.fighter={k:'hero',s:'hwasan'};hpInit(G.fighter);ldBuild(G.fighter);ok(!P.flee&&perOf(null,'atk')===0,'hero');
 // 건물 효율
 const work=(name,...mates)=>{reset(person(1,name),...mates.map((m,i)=>person(i+2,m)));S.wk.bank=D.list.map(q=>q.id);return workMul(D.list[0],'bank');};
 near(work('근면'),1.2,'diligent');near(work('게으름'),.8,'lazy');near(work('고독함'),1.15,'alone');near(work('고독함','의협심'),.9,'crowd');
 near(work('의협심','인덕'),1.1,'aid');near(work('의협심','인덕','인덕'),1.1,'aid once');near(work('인덕'),1,'no self aid');near(work('인덕','인덕'),1.1,'mutual aid');
 ok(workMul(null,'lib')===1&&studyHours('sj')>0,'research without a disciple');
 reset(person(1,'의협심'));const empty=bankRate();S.wk.bank=[1];const normal=bankRate();D.list[0].personality='근면';near(bankRate()-empty,(normal-empty)*1.2,'bank worker');
 S.wk={};S.wk.herb=[1];const herb=prodRate('herb');D.list[0].personality='의협심';near((herb-prodRate('herb'))/lvv('herb','herb',30),.04,'herb worker');
 S.wk={};S.dang.arm=1;const eff=dangEff('arm');D.list[0].personality='게으름';near(dangEff('arm'),eff*.8,'officer');
 reset(person(1,'의협심'));S.dang.lib=1;const lib=libTotal();D.list[0].personality='탐욕';near(libTotal(),lib*.8,'greed chief');D.list[0].personality='근면';ok(libTotal()>lib,'diligent chief');
 // 수련·교관
 const train=name=>{const q=person(1,name,{lv:41,exp:0}),k=person(2,'의협심',{pf:{sj:99}});reset(q,k);S.trn=[1];q.post='train';S.dang.train=2;S.t=SNOW();const B=trainBonus(q);sectTick2(S,D,.001);return{of:B.of('sj'),exp:q.exp,pf:q.pf.sj};};
 const t0=train('의협심'),t1=train('근면'),t2=train('야심가'),t3=train('오만함'),t4=train('냉철함');
 near(t1.exp/t0.exp,1.2,'train xp');near(t1.pf/t0.pf,1.2,'train mastery');near(t2.exp/t0.exp,1.3,'ambition');near(t3.of,t0.of*.8,'arrogant learning');near(t4.of,t0.of*.9,'cool learning');
 // 폐관
 const cave=name=>{const q=person(1,name);reset(q);const now=SNOW();ok(caveStart(1,8),'cave start');const c=S.cave2[0],ms=c.until-now;c.until=0;const r=caveClaim(1,()=>1);return{ms,pt:q.pt,pts:r.pts};};
 const c0=cave('의협심'),c1=cave('게으름'),c2=cave('무욕');ok(c0.pt===0&&c1.pt===1&&c1.pts===1,'insight');ok(Math.abs(c2.ms/c0.ms-.8)<.001,'cave time');
 // 임무
 reset(person(1,'의협심'),person(2,'탐욕'),person(3,'무욕'),person(4,'근면'));
 const claim=qs=>{const run={k:'bandit',qs,until:0,fail:0,rew:1};qbData(S).run.push(run);return qbClaim(run,()=>.5).gold;};
 const g0=claim([4]);near(claim([1]),g0*1.2,'quest');near(claim([2]),g0*1.2,'greed quest');near(claim([3]),g0*.8,'desire');near(claim([1,4]),g0*1.1,'team average');
 const p0=pyoGold('near',[D.list[3]]);const m=q=>1+missionEff([q]);near(missionEff([D.list[3]])/missionEff([D.list[1]]),1.2,'diligent mission');ok(Math.abs(pyoGold('near',[D.list[1]])/p0-1.2*m(D.list[1])/m(D.list[3]))<.002,'escort');ok(pyoGold('near',[])<p0,'empty escort');
 // 장로
 reset(person(1,'야심가',{lv:25,rlm:2}),person(2,'의협심',{lv:25,rlm:2}));const seat={t:'elder',b:'elder',i:0};
 ok(asgCan(D.list[0],seat).includes('절정')&&!asgCan(D.list[1],seat),'elder');D.list[0].lv=35;D.list[0].rlm=3;ok(!asgCan(D.list[0],seat),'peak elder');
}"""

if __name__ == "__main__":
    ThreadingHTTPServer.request_queue_size = 128
    handler = partial(Handler, directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as p:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = p.chromium.launch(executable_path=which("chromium") or which("google-chrome"))
        page = browser.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.route("**/*", lambda r: r.continue_() if "127.0.0.1" in r.request.url or
                   r.request.url.startswith(("data:", "blob:")) else r.abort())
        page.add_init_script("window.requestAnimationFrame=()=>0")
        page.goto(f"http://127.0.0.1:{server.server_port}/dev/?test=1")
        page.evaluate(CASE)
        assert not errors, errors[:4]
        browser.close()
        server.shutdown()
    print("personality PASS")
