"""선천 15종, 전투 재능 18종, 생활 재능 17종과 판 밖 합·직책 자질. Run with python3 -B tests/talents.py"""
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
 const D=DISC.load(),S=SECT.load(),tested=new Set();
 D.own=Object.fromEntries(Object.keys(MUG).map(k=>[k,1]));
 const person=(id,o={})=>({id,n:'시험'+id,lv:45,rlm:4,apt:'beom',personality:'의협심',tal:null,tal2:[],jl:{gn:5,ch:5,sb:5,ng:5,os:5,ss:5},pf:{},gk:{},
   look:{robe:DYEK.robe[0],hair:'blk'},eq:newEq('sword'),qi:{years:40,at:SNOW(),lock:null,bonus:false},exp:0,pt:0,post:null,...o});
 const reset=(...list)=>{D.list=list;D.pos={head:null,elder:[]};S.dang={};S.wk={};S.elder=[null,null,null];S.trn=[];S.lib2=[null,null,null];S.cave2=[];S.pyo=[];
   for(const k of BKEYS)S.lv[k]=30;S.founded=1;S.wpn=null;};
 // 전투 재능 설명은 전투가 쓰는 값과 같고 '임시'가 남지 않는다
 for(const k of Object.keys(combatNames)){const t=LIFE_INFO[k][1],v=TAL_LINES[talFamily(k)]?COMBAT_CFG.weapon[TAL_LINES[talFamily(k)].indexOf(k)]:COMBAT_CFG[k];ok(!t.includes('임시')&&!t.includes('#')&&t.includes(String(+(v*100).toFixed(1))+'%'),'text '+k+' '+t);}
 // 선천 15종과 전투 재능 18종: 전투 상태 또는 실제 피해가 달라져야 한다.
 const enter=(o={},si=null,w='sword')=>{const q=person(1,{...o,eq:legacyMirror({v:2,cs:[w==='sword'?'sj':'bd',null,null,null,null],ex:null,si,mv:'csb',ult:null,bj:null,aura:null,secrets:[]})});reset(q);
   newGame('t');G.fighter={k:'head',q};discApply(q);hpInit(G.fighter);ldBuild(G.fighter);state='test';WM.m=null;G.spawnLeft=0;G.waveT=99;return q;};
 const out=(tal,si,w)=>{enter({tal},si,w);return P.ld.cs[0].out;};
 const gain=(tal,si,w)=>out(tal,si,w)-out(null,si,w);
 for(const [tal,yes,no,v] of [['sunyang',['sg'],['sy','jy','tn',null],.15],['hyeoneum',['sy'],['sg','hb','tn'],.15],['noeryeong',['gg'],['jy','tn'],.25],
   ['guyang',['sg'],['sy','tn'],.3],['gueum',['sy'],['sg','tn'],.3],['ohaeng',['gg','cm','hb','jy','ht','tc','hw','tbg','smj','bsm'],['sg','sy','tn','tg','tys',null],.15]]){
   for(const si of yes)near(gain(tal,si),v,tal+' '+si);for(const si of no)near(gain(tal,si),0,tal+' '+si);near(gain(tal,yes[0],'dagger'),v,tal+' dagger');tested.add(tal);}
 near(gain('cheonmu'),.2,'cheonmu');near(gain('geomche'),.3,'geomche');near(gain('geomche',null,'dagger'),0,'geomche dagger');near(gain('cheonsu',null,'dagger'),.3,'cheonsu');near(gain('cheonsu'),0,'cheonsu sword');tested.add('cheonsu');
 enter();const p0={take:P.dmgTake,ult:P.ultK,psn:P.psnM};enter({tal:'geumgang'});near(P.dmgTake,p0.take*.85,'geumgang');enter({tal:'guyang'});near(P.ultK,p0.ult*1.5,'guyang charge');
 enter({tal:'mandok'});near(P.psnM,p0.psn*1.2,'mandok');enter({tal:'cheondok'});near(P.psnM,p0.psn*1.3,'cheondok');near(P.psnHeal,.01,'cheondok heal');
 enter({tal:'hyeolma'},'cm');near(P.regen,.006,'hyeolma');enter({tal:'honwon'},'jy');near(P.ld.cs[0].out-out(null,'jy'),.05,'honwon');
 {const a=person(1),b=person(2,{tal:'docheche'});S.lv.train=4;near(brkRate(b,null)-brkRate(a,null),.2,'docheche');S.lv.train=30;}
 for(const k of ['cheonmu','geomche','geumgang','mandok','cheondok','hyeolma','honwon','docheche'])tested.add(k);
 ok(Object.keys(TAL_DEF).every(k=>tested.has(k)),'innate coverage');
 // 심법을 익힐 수 없는 레벨이면 속성이 적용되지 않는다.
 {const q=person(1,{lv:4,rlm:0,tal:'sunyang'});q.eq.si='sg';reset(q);newGame('t');G.fighter={k:'head',q};discApply(q);hpInit(G.fighter);ldBuild(G.fighter);near(P.ld.cs[0].out,P.gnOut,'locked inner art');}
 // 장문인과 같은 속성의 심법
 {const h=person(1),q=person(2);h.eq.si='jy';q.eq.si='jy';reset(h,q);const read=()=>{newGame('t');G.fighter={k:'head',q};discApply(q);hpInit(G.fighter);ldBuild(G.fighter);return P.ld.cs[0].out;};const a=read();D.pos.head=1;near(read()-a,.05,'leader element');h.eq.si='hb';near(read(),a,'leader other element');}
 COMBAT_CFG.crit=0;const hit=(o,{hp=1,boss=false,w='sword'}={})=>{enter(o,null,w);P.hp=P.maxHp*hp;const e=spawnEnemy(boss?'boss':'wolf');e.hp=e.mhp=1e9;const h=e.hp;damage(e,100,1,0,0,false,true,false,P.ld.baseS);return h-e.hp;};
 const t2=k=>({tal2:[k]});
 for(const [i,v] of [[1,.05],[2,.1],[3,.15]]){near(hit(t2('sword'+i))/hit(),1+v,'sword'+i);near(hit(t2('dagger'+i),{w:'dagger'})/hit({}, {w:'dagger'}),1+v,'dagger'+i);near(hit(t2('sword'+i),{w:'dagger'}),hit({}, {w:'dagger'}),'wrong weapon');}
 near(hit(t2('veteran'),{boss:true})/hit({}, {boss:true}),1.1,'veteran');near(hit(t2('veteran')),hit(),'veteran mob');near(hit(t2('fury'),{hp:.3})/hit({}, {hp:.3}),1.1,'fury');near(hit(t2('fury')),hit(),'fury full');
 const rnd=Math.random;Math.random=()=>.03;near(hit(t2('sharp'))/hit(),1.5,'sharp');COMBAT_CFG.crit=.05;near(hit(t2('vital'))/hit(),1.65/1.5,'vital');Math.random=()=>.99;
 const taken=(o,r=1)=>{enter(o);P.hp=P.maxHp*r;const h=P.hp;hurt(10);return h-P.hp;};near(taken(t2('calm'))/taken(),.95,'calm');near(taken(t2('resolve'),.3)/taken({}, .3),.9,'resolve');near(taken(t2('resolve')),taken(),'resolve full');
 Math.random=()=>.03;near(taken(t2('instinct')),0,'instinct');ok(taken()>0,'no dodge');Math.random=rnd;
 enter();const b={cd:P.cdK,spd:P.spdM,hp:P.maxHp,res:P.resist,gi:P.giK};enter(t2('swift'));near(P.cdK,b.cd/1.08,'swift');enter(t2('light'));ok(P.spdM>b.spd,'light');enter(t2('stout'));ok(P.maxHp===Math.floor(b.hp*1.1),'stout');enter(t2('iron'));near(P.resist,b.res+.1,'iron');enter(t2('spirit'));near(P.giK,b.gi*1.15,'spirit');
 for(const k of Object.keys(combatNames))tested.add(k);
 // 생활 재능 17종
 const seat=(k,place,read)=>{const run=t=>{const q=person(1,{tal2:t?[k]:[]});reset(q);place(q);return read(q);};const a=run(false),c=run(true);tested.add(k);return[a,c];};
 const diff=(k,place,read,test)=>{const [a,c]=seat(k,place,read);ok(test(a,c),k+' '+a+' '+c);};
 const wk=b=>q=>{S.wk[b]=[q.id];},chief=b=>q=>{S.dang[b]=q.id;},head=q=>{D.pos.head=q.id;};
 diff('baekrak',chief('inn'),()=>rcRates(10)[3],(a,c)=>c>a);diff('myeongsa',chief('bank'),()=>prodMul('bank'),(a,c)=>Math.abs(c-a-.1)<1e-9);
 diff('muhak',chief('lib'),()=>libTotal(),(a,c)=>Math.abs(c/a-1/.67)<1e-6);diff('hakjae',chief('lib'),()=>libTotal(),(a,c)=>Math.abs(c/a-1.3)<1e-6);
 diff('sangjae',wk('bank'),bankRate,(a,c)=>c>a);diff('geosang',chief('bank'),bankRate,(a,c)=>c>a);diff('pyosa',()=>{},q=>pyoGold('near',[q]),(a,c)=>c>a);
 diff('yakcho',wk('herb'),()=>prodRate('herb'),(a,c)=>c>a);diff('simmani',wk('herb'),()=>{prodData(S).sh=0;prodTick(S,1);return prodData(S).sh;},(a,c)=>a===0&&c===2);
 diff('yeondan',chief('elix'),()=>danOdds(false,30).mid+danOdds(true,10).mid*10,(a,c)=>Math.abs(a-5.3)<1e-9&&Math.abs(c-6.4)<1e-9);
 {const make=()=>{bagOf(S).mat.herb=1000;store.set('gh-gold','99999');return pillMake('hoebok',5,()=>.19).item.n;};diff('yakseon',chief('elix'),make,(a,c)=>a===5&&c===10);diff('yakseon',head,make,(a,c)=>a===5&&c===10);}
 diff('sinui',chief('elix'),injMs,(a,c)=>Math.abs(c/a-.5)<.001);diff('jeryeon',chief('arm'),()=>armSec('n'),(a,c)=>c<a);diff('jeryeon',wk('mine'),()=>prodRate('hy'),(a,c)=>c>a);
 {const [a,c]=seat('singong',chief('arm'),()=>{armData(S).jobs[0]={p:'w',k:'n',w:'sword',f:1,until:1};return armClaim(0,()=>.35).item.g;});ok(a===0&&c===1,'singong');}
 {const [a,c]=seat('singong',chief('arm'),()=>{const o=armOdds('s',30),p=armOdds('n',1);return[o.fail,o.low,o.mid,p.fail,p.low,p.mid].map(v=>Math.round(v*100)).join();});ok(a==='0,10,90,30,70,0'&&c==='0,0,100,30,60,10','singong total '+a+' '+c);}
 diff('geonchuk',head,()=>bdTime('train',2),(a,c)=>c<a);diff('gyeongse',head,()=>prodMul('mine'),(a,c)=>Math.abs(c-a-.1)<1e-9);
 {const pick=()=>{const P=msPool(S),w=f=>P.filter(f).reduce((a,c)=>a+c[1],0);return w(c=>c[0]==='cult'||c[0]==='bounty')/w(()=>1);};diff('cheonri',q=>{head(q);D.list.push(person(2,{lv:35,rlm:3}));},pick,(a,c)=>c>a);}
 const miss=Object.keys(LIFE_DEF).filter(k=>!tested.has(k));ok(!miss.length,'coverage '+miss);
 // 무기 체질의 숙련과 공통 초식
 {const sword=person(1,{tal:'geomche'}),dag=person(2,{tal:'cheonsu',eq:newEq('dagger')}),none=person(3),nd=person(4,{eq:newEq('dagger')}),r=(q,b,id)=>pfMul(q,id)/pfMul(b,id);
  near(r(sword,none,'sj'),1.5,'sword mastery');near(r(sword,none,'bd'),1,'sword other');near(r(dag,nd,'bd'),1.5,'dagger mastery');near(r(dag,nd,'sj'),1,'dagger other');near(r(dag,nd,'iyc'),1.5,'common follows weapon');near(r(sword,none,'cj'),1.5,'common follows sword');}
 // 초빙·창설: 무기, 체질, 재능이 어긋나지 않는다.
 {const weapons={sword:0,dagger:0,blade:0,spear:0,fist:0},seen={geomche:0,cheonsu:0,sword1:0,dagger1:0};
  const check=q=>{const w=eqWeapon(q.eq),k=talWeapon(q.tal);ok(!k||k===w,'constitution '+q.tal+' '+w);ok(q.tal2.every(x=>!lifeWeapon(x)||lifeWeapon(x)===w),'talent '+q.tal2+' '+w);
   ok(new Set(q.tal2).size===q.tal2.length&&q.tal2.every(x=>LIFE_DEF[x])&&q.life===(q.tal2[0]||null),'list');weapons[w]++;for(const x of [q.tal,...q.tal2])if(x in seen)seen[x]++;};
  for(const apt of ['beom','su','gi','cheon','godk'])for(let i=0;i<8000;i++){const q=rollDisc(rcNew({list:[]},apt),true);check(q);ok(q.tal2.length>=LIFE_ROLL[apt][0]&&q.tal2.length<=2,'count');}
  ok(Object.values(seen).every(n=>n>300),'all appear '+JSON.stringify(seen));for(const w in weapons)ok(Math.abs(weapons[w]/40000-1/5)<.04,'balance '+w+weapons[w]);
  for(let i=0;i<400;i++){reset();S.rc=null;S.free=0;fdFirstRecruit(S);D.list.forEach(check);ok(TAL_DEF[D.list[0].tal].r===2,'founder');}
  for(let i=0;i<2000;i++)ok(mythTal(Math.random,'sword')!=='cheonsu'&&mythTal(Math.random,'dagger')!=='geomche','treatment');}
 // 자질 18까지 반영, 시간은 0 아래로 가지 않음, 판 밖 합 상한
 {const q=k=>person(k,{jl:{gn:18,ch:18,sb:18,ng:18,os:18,ss:18},tal2:['myeongsa']});reset(q(1),q(2),q(3));near(officerEff(D.list[0],'bank'),.36,'stat 18');D.pos.head=1;
  for(const k of ['inn','lib','elix','arm','train','bank']){S.dang[k]=2;near(dangEff(k),.72,'officers');ok(workFactor(k)>.4&&workFactor(k)<1,'time '+k);}
  ok(rcCost()>0&&enhRate({en:9,p:'w',g:0})<1&&rcRates(30).every(v=>v>=0),'bounds');}
 {const jl={gn:18,ch:5,sb:5,ng:5,os:5,ss:5};const q=enter({jl,tal:'cheonmu',personality:'호전적',pf:{sj:99},eqp:{w:null,a:null,c:{t:'eq',p:'c',g:3,en:200,op:{k:'dmg'}}}},'tg');near(P.ld.cs[0].out,OUT_CAP,'cap');near(ultSrc(SRC_UH).out,OUT_CAP,'ultimate cap');}
 // 장비: 공격력은 상한 밖에서 곱하고(검·암기 같은 비율, 다른 무기는 절반), 방어력 d 는 받는 피해 d/(100+d) 감소, 장신구는 %
 {COMBAT_CFG.crit=0;const W=(v,w='sword',g=0)=>({eqp:{w:{t:'eq',p:'w',g,en:0,w,v},a:null,c:null}}),jl={gn:18,ch:5,sb:5,ng:5,os:5,ss:5},big={t:'eq',p:'c',g:3,en:300,op:{k:'dmg'}},cap={jl,eqp:{w:null,a:null,c:big}},capW={jl,eqp:{...W(18,'sword',1).eqp,c:big}};
  near(hit(W(9))/hit(),1.09,'attack');near(hit(W(9,'dagger'))/hit(),1.045,'half');near(hit(capW)/hit(cap),1.18,'over cap');near(hit(W(undefined))/hit(),1.07,'old weapon');
  enter(W(10,'dagger'),null,'dagger');near(P.eqAtk,1.1,'dagger same');enter();const t=P.dmgTake;enter({eqp:{w:null,a:{t:'eq',p:'a',g:1,en:0,v:12},c:null}});near(P.dmgTake/t,100/112,'armor');near(P.eqAtk,1,'no weapon');
  const s0=(enter(),P.spdM),o0=P.ld.cs[0].out,C=k=>({eqp:{w:null,a:null,c:{t:'eq',p:'c',g:1,en:0,v:8,op:{k}}}});enter(C('spd'));near(P.spdM-s0,.084,'speed');enter(C('dmg'));near(P.ld.cs[0].out-o0,.08,'jewel damage');}
 {enter();const a=P.cdK;enter({jl:{gn:5,ch:5,sb:15,ng:5,os:5,ss:5}});near(a/P.cdK,1.225/1.075,'agility attack speed');}
 // 근력은 합산에 한 번만 들어간다.
 {const j=v=>({jl:{gn:v,ch:5,sb:5,ng:5,os:5,ss:5}});COMBAT_CFG.crit=0;near(hit(j(15))/hit(j(5)),1.3/1.1,'strength');
  const bleed=v=>{enter(j(v));const e=spawnEnemy('boss');e.hp=1e9;e.x=9e3;damage(e,100,1,0,0,false,true,false,P.ld.baseS);return e.blD*BLEED_P/2;};const v=bleed(15);const e=G.enemies.at(-1),h=e.hp;e.blk=0;e.blT=1;P.inv=99;update(.001);near((h-e.hp)/(v*P.dmgK),1,'bleed once');}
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
    print("talents PASS")
