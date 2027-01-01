"""봉·대부: 분류, 장착 규칙, 휘두르기, 방어력 감소, 초식·비전, 오독심결, 화면."""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which
from duel_net import SETUP
RULES=r"""async()=>{await prepareBattle();for(const k in SND)if(typeof SND[k]==='function')SND[k]=()=>{};const ok=(c,m)=>{if(!c)throw Error(m);},S=SECT.load(),D=DISC.load(),q=D.list.find(q=>!q.deviation),ST=['nh','pu','hm','gw'],AX=['gs','ps','gc','ms'];
  ok(WPN_K.length===4&&ST.every(k=>CS_DEF[k].w==='spear'&&groupSkills(k).every(i=>kindOf(i)==='staff'))&&AX.every(k=>CS_DEF[k].w==='blade'&&groupSkills(k).every(i=>kindOf(i)==='axe'))&&kindOf('yk')==='spear'&&kindOf('dm')==='blade','kinds');
  for(const k of [...ST,...AX])ok(DUEL_FORM[k]&&DUEL_BAL[k]&&Object.values(SECRET).some(s=>s[1]===k)&&groupSkills(k).every(i=>MUG[i].d&&!/undefined/.test(MUG[i].d)),'def '+k);
  ok(DISC.own('nh')&&DISC.own('gs')&&ART_SECT.gw==='개방'&&ART_SECT.ms==='야수궁'&&ART_SECT.odh==='오독문'&&wakeLine(['nh'])==='staff'&&wakeLine(['gs'])==='axe'&&wakeLine(['yk'])==='spear','place');ok(wakeTxt('hm').includes('봉으로')&&wakeTxt('gc').includes('대부로')&&wakeTxt('mist').includes('독공으로'),'josa');
  // 닿는 거리: 검 베기 < 검 찌르기 < 봉 < 창
  const R=k=>basicReach(k);ok(ST.every(k=>R(k)>R('yus')&&R(k)<R('yr'))&&AX.every(k=>R(k)<R('lh')),'reach '+ST.map(R));
  D.pos.head=q.id;q.lv=50;q.rlm=4;q.inj=q.injUntil=0;q.tal=null;q.tal2=[];COMBAT_CFG.crit=0;const make=(cs,sec=[],si='tn')=>{for(const i of [...cs,...sec,si])if(i)D.own[i]=1;q.pf={};q.eq=newEq(CS_DEF[cs[0]].w);q.eq.cs=[...cs,null,null,null,null].slice(0,5);q.eq.si=si;q.eq.secrets=sec;newGame('t');G.fighter={k:'head',q};sect='hwasan';discApply(q);hpInit(G.fighter);ldBuild(G.fighter);for(const s of P.ld.cs)if(s)s.lv=1;ldRecalc();buildWorld('plain');state='play';G.enemies=[];G.waveT=1e9;G.spawnLeft=0;P.cd=1e9;P.dx=1;P.dy=0;},
   foe=(x,y=0,t='bandit')=>{const e=spawnEnemy(t);Object.assign(e,{x:P.x+x,y:P.y+y,hp:1e7,mhp:1e7,def:0,spd:0});buildGrid();return e;},tick=t=>{for(let i=0;i<t*30;i++){P.cd=1e9;P.inv=9;update(1/30,1/30);}},hit=e=>{const h=e.hp;damage(e,100,1,0,0,false,true,false,P.ld.baseS);return h-e.hp;};
  // 장착: 봉과 창, 대부와 도의 2·3초식은 섞이지 않는다. 공통은 된다
  make(['nh','nh2','yk2','iyc']);ok(P.ld.cs[1]&&!P.ld.cs[2]&&P.ld.cs[3],'no mix');const C=slotCands(q,1).map(c=>c.id);ok(C.includes('nh3')&&C.includes('pu2')&&!C.includes('yk2')&&C.includes('iyc'),'picker');ok(eqWith(q,0,{id:'yk'}).cs.join()==='yk,,,,'&&eqWith(q,0,{id:'pu'}).cs[1]==='nh2','switch');
  // 봉: 옆까지 여럿을 길게, 관통 없음
  make(['nh']);ok(P.pen===0&&P.ld.w==='spear','staff pen');const E=[foe(130),foe(20,125),foe(20,-125),foe(-130)];swingHwasan(true);ok(E[0].hp<1e7&&E[1].hp<1e7&&E[2].hp<1e7&&E[3].hp===1e7,'sweep');P.ld.artHits=2;weaponHit();ok(E[3].hp<1e7,'third spin');
  // 대부: 맞을수록 방어력이 줄고 셋까지, 4초 뒤 돌아온다
  make(['gs']);let e=foe(50);e.def=.4;const a=hit(e);ok(e.shr===1,'one');const b=hit(e);hit(e);hit(e);ok(e.shr===3,'max');const d=hit(e);ok(Math.abs(b/a-(1-.4*.75)*1.04/.6)<1e-6&&Math.abs(d/a-(1-.4*.25)*1.12/.6)<1e-6,'shred '+[b/a,d/a]);tick(4.2);ok(!(e.shT>0),'over');make(['dm']);e=foe(50);hit(e);ok(!(e.shT>0),'not blade');
  // 2·3초식과 비전
  for(const k of [...ST,...AX]){for(const id of groupSkills(k).slice(1)){make([k,id]);const t=[foe(70),foe(60,30)],v=t[0].hp+t[1].hp;CSF[id](P.ld.cs[1]);tick(1.2);ok(t[0].hp+t[1].hp<v,id);}
    const sec=Object.keys(SECRET).find(s=>SECRET[s][1]===k),run=s=>{make([k],s);let t=0;const L=[foe(70),foe(120,20),foe(60,-40),foe(-90),foe(0,185),foe(155)],v=()=>L.reduce((n,e)=>n+e.hp,0),h=v();(CS_DEF[k].sub==='staff'?staffThird:axeThird)();tick(1.5);return[h-v(),L.some(e=>e.shr===3)];};const x=run([sec]),y=run([]);ok(x[0]>y[0],sec+' '+x+' '+y);}
  // 오독심결: 가까이 오면 중독, 중독된 적은 공격력 −10%
  make(['sj'],[],'odh');e=foe(80);const w0=enemyHit('mob',e);tick(1.2);ok(e.pT>0&&Math.abs(enemyHit('mob',e)/w0-.9)<1e-9,'venom');
  const st=duelStat({...q,eq:{...q.eq,cs:['gs','gs2','gs3',null,null]}},true);ok(st.pen===.45&&st.arts.length===2,'duel');state='title';}"""
server=ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
    br=p.chromium.launch(executable_path=which('chromium'))
    for s in ((393,760),(844,390)):
        page=br.new_context(viewport=dict(width=s[0],height=s[1]),service_workers='block').new_page();page.set_default_timeout(9000);err=[];page.on('pageerror',lambda e:err.append(str(e)))
        page.goto(f'http://127.0.0.1:{server.server_port}/dev/?test=1',timeout=90000);page.evaluate(SETUP);page.reload(timeout=90000);page.evaluate(RULES);page.reload(timeout=90000)
        page.evaluate("()=>{const S=SECT.load();S.path=null;S.founded=true;S.lv.main=S.lv.lib=20;show('#start',false);show('#lobby',true);msReady=true;lobbyInfo();studyFilter='spear';buildingView.lib='study';sectOpen();sectSel='lib';sectRender();}")
        t=page.locator('#sectM').inner_text();assert '창·봉' in t and '도·부' in t and '나한곤법' in t and '항마신곤' in t,t
        assert page.evaluate("()=>[...document.querySelectorAll('.studyRow')].every(e=>e.scrollWidth<=e.clientWidth+1)");page.screenshot(path=f'/tmp/w/ui/staff_lib_{s[0]}.png')
        page.evaluate("()=>{pathAsk();}");page.wait_for_timeout(200);t=page.locator('.pathAsk').inner_text();assert '도·대부' in t and '창·봉' in t,t;page.screenshot(path=f'/tmp/w/ui/staff_path_{s[0]}.png')
        assert not err,err;print(s,'ok');page.close()
    br.close()
print('staff PASS')
