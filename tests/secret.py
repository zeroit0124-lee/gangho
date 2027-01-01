"""심법 8속성×3등급과 고유 효과, 비전무공 18종: 데이터·아이콘·장착 조건·전투 효과."""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which

RUN=r"""async()=>{const ok=(c,m)=>{if(!c)throw Error(m);},near=(a,b,m)=>ok(Math.abs(a-b)<1e-6,m+' '+a+' '+b);await prepareBattle();for(const k in SND)if(typeof SND[k]==='function')SND[k]=()=>{};
 // 여덟 속성 × 세 등급이 하나씩, 이름·설명·그림이 모두 다르다
 const SECT_SIM=['odh','tez','mdk','jws','cms'],seen={};for(const [k,s] of Object.entries(SIM_DEF)){if(SECT_SIM.includes(k))continue;const t=(s.yy||s.el)+s.gr;ok(!seen[t],'dup '+t);seen[t]=k;}ok(Object.keys(seen).length===24,'24');
 const all=[...Object.keys(SIM_DEF),...Object.keys(SECRET)];ok(Object.keys(SECRET).length===53&&new Set(all.map(k=>MUG[k].n)).size===82&&new Set(all.map(k=>SKI[icOf(k)])).size===82,'names icons');
 for(const k of all){const u=SKI[icOf(k)],r=u.startsWith('data:')?{ok:true}:await fetch(u);ok(r.ok&&MUG[k].d&&!/undefined|NaN/.test(MUG[k].d),'asset '+k);}
 for(const [a] of Object.entries(SETS))ok(Object.values(SECRET).some(s=>s[1]===a),'secret of '+a);
 const D=DISC.load();D.own=Object.fromEntries(Object.keys(MUG).map(k=>[k,1]));D.study={};
 const make=(cs,si,secrets=[],rlm=4)=>{const pf={},q={id:1,n:'시험',lv:rlm>3?50:35,rlm,apt:'gi',personality:'의협심',tal:null,tal2:[],jl:{gn:5,ch:5,sb:5,ng:5,os:5,ss:5},gk:{},pf,look:{robe:DYEK.robe[0],hair:'blk'},exp:0,pt:0,post:null,qi:{years:1,at:SNOW()},eqp:{w:null,a:null,c:null},eq:{v:2,cs:[cs,null,null,null,null],ex:null,si,mv:'csb',aura:null,secrets}};
  D.list=[q];newGame('t');sect=sectOf(CS_DEF[cs].w);G.fighter={k:'head',q};discApply(q);hpInit(G.fighter);ldBuild(G.fighter);buildWorld('plain');state='play';G.waveT=1e9;P.inv=0;return q;};
 const foe=(x,y,hp=1e7)=>{const e=spawnEnemy('bandit');e.x=x;e.y=y;e.hp=e.mhp=hp;e.spd=0;buildGrid();return e;};
 // 1초식이 그 무공일 때만, 초절정만
 make('sj',null,['edge','s_ny']);ok(P.sec.edge&&!P.sec.s_ny,'match');make('sj',null,['edge'],3);ok(!P.sec.edge,'realm');make('ny',null,['edge','shield']);ok(!P.sec.edge&&P.sec.shield&&P.gj,'free');
 make('yb',null);const c0=P.cnt;make('yb',null,['s_yb']);ok(P.cnt===c0+1,'yb');ldRecalc();ok(P.cnt===c0+1,'yb drift');make('syg',null,['s_syg']);ok(P.orb===2,'orb');make('sj',null,['edge']);ok(!P.orb,'orb off');
 // 회전 베기 범위 2배
 for(const [s,want] of [[[],false],[['edge'],true]]){make('sj',null,s);const e=foe(P.range*1.6,0),h=e.hp;P.ld.artHits=2;weaponHit();ok((e.hp<h)===want,'edge range '+want);}
 // 3타 비전은 모두 실제로 피해를 준다
 const crit0=COMBAT_CFG.crit;COMBAT_CFG.crit=0;for(const [id,[n,a]] of Object.entries(SECRET)){if(!SETS[a]||['edge','s_yus','s_syg','rain','s_yb','s_tlm','s_bs','s_hm','s_gs','s_tj','s_gk'].includes(id))continue;const run=s=>{make(a,null,s);P.cd=1e9;P.dx=1;P.dy=0;const e=foe(95,0),h=e.hp;({staff:staffThird,axe:axeThird,fist:fistThird,blade:bladeThird,spear:spearThird}[kindOf(a)]||secThird)();for(let i=0;i<60;i++)update(1/30,1/30),P.cd=1e9;return h-e.hp;};ok(run([id])>run([]),n);}
 COMBAT_CFG.crit=crit0;
 // 유성폭은 가까운 적 하나에게도 터진다
 {const c=COMBAT_CFG.crit;COMBAT_CFG.crit=0;const f=s=>{make('yus',null,s);P.dx=1;P.dy=0;const e=foe(45,0),h=e.hp;thrustMain(P.ld.baseS);return h-e.hp;};{const a=f(['s_yus']),b=f([]);ok(a>b*1.3,'yus near '+a+' '+b+Object.keys(P.sec));};COMBAT_CFG.crit=c;}
 // 비도귀원: 되돌아오는 비도는 다시 되돌아가지 않는다
 make('bd',null,['rain']);P.cd=1e9;foe(150,0);fireDang();let ret=0;for(let i=0;i<120;i++){update(1/30,1/30);P.cd=1e9;if(G.proj.some(p=>p.ret))ret++;}ok(ret>0&&!G.proj.length&&!G.secQ.length,'return');
 // 금강호신·반탄진기
 make('sj',null,['shield']);P.shield=1;let e=foe(60,0),h=e.hp,hp=P.hp;hurt(50);ok(P.hp===hp&&e.hp<h,'guard');make('sj',null,['reflect']);e=foe(60,0);h=e.hp;hurt(50);ok(h-e.hp>mainHit()*.9,'reflect');
 // 심법: 반석(보호막), 회춘(한 번), 태백(3초마다 치명타), 현천(둔화), 삼매(폭발은 번지지 않음), 태음(약화 전염), 태양
 make('sj','bsm');update(1/30,1/30);near(P.barrier,P.maxHp*.1,'barrier');hp=P.hp;hurt(1);ok(P.hp===hp,'absorb');
 make('sj','mmh');P.hp=1;hurt(1e6);ok(state==='play'&&Math.abs(P.hp-P.maxHp*.2)<1,'revive');P.inv=0;P.hp=1;hurt(1e6);ok(state==='dying','once');state='play';make('sj','mmh');P.hp=1;hurt(1e9);ok(state==='dying','reaper');
 const keep=COMBAT_CFG.crit;COMBAT_CFG.crit=0;make('sj','tbg');e=foe(50,0);const hit=()=>{const h=e.hp;damage(e,100,1,0,0,false,true,false,P.ld.baseS);return h-e.hp;};const a=hit(),b=hit();near(a/b,COMBAT_CFG.critMul,'sure crit');COMBAT_CFG.crit=keep;
 make('sj','hbg');P.cd=1e9;e=foe(100,0);h=e.hp;update(1/30,1/30);ok(e.slT>0&&e.hp<h,'ice');
 make('sj','smj');P.cd=1e9;e=foe(0,200,1);const e2=foe(30,200,1),e3=foe(95,200);h=e3.hp;kill(e);buildGrid();update(1/30,1/30);ok(e2.dead&&e3.hp===h,'boom once');
 make('sj','tes');P.cd=1e9;e=foe(0,200);e2b=foe(40,200);e.yinT=1;kill(e);buildGrid();update(1/30,1/30);ok(e2b.yinT>0,'weak spreads');
 make('sj','weg');ok(P.yinDur===5,'weak 5s');make('sj','tys');const k=()=>{const e=foe(50,0),h=e.hp;COMBAT_CFG.crit=0;damage(e,100,1,0,0,false,true,false,P.ld.baseS);COMBAT_CFG.crit=keep;return h-e.hp;};P.hp=P.maxHp;const hi=k();P.hp=P.maxHp*.5;near(hi/k(),1.06,'yang');
 // 다시 계산해도 누적되지 않고, 대련 값도 만들어진다
 for(const si of Object.keys(SIM_DEF)){make('sj',si,['edge','reflect']);const f=()=>[P.cdK,P.dmgTake,P.formCrit,P.critX,P.giK,P.bonusLd,P.cnt].join(),a=f();ldRecalc();ldRecalc();ok(a===f(),'drift '+si);}
 const q0=make('sj',null),d0=duelStat(q0),q1=make('sj','bsm',['edge','shield']),d1=duelStat(q1);ok(d1.dmg>d0.dmg*1.05&&d1.take<d0.take*.75,'duel');state='title';return 1;}"""

if __name__=='__main__':
    ThreadingHTTPServer.request_queue_size=128
    with ThreadingHTTPServer(('127.0.0.1',0),Handler) as sv, sync_playwright() as p:
        threading.Thread(target=sv.serve_forever,daemon=True).start();b=p.chromium.launch(executable_path=which('chromium'))
        page=b.new_page();page.add_init_script("window.requestAnimationFrame=()=>0");errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(f'http://127.0.0.1:{sv.server_port}/dev/?test=1',timeout=90000);assert page.evaluate(RUN);assert not errors,errors[:3];print('secret PASS',flush=True);b.close()
