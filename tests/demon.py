"""마(魔) 내공과 문파 심법 넷."""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which
from duel_net import SETUP
RULES=r"""async()=>{await prepareBattle();const ok=(c,m)=>{if(!c)throw Error(m);},near=(a,b,m)=>ok(Math.abs(a-b)<1e-6*Math.max(1,Math.abs(b)),m+' '+a+' '+b),S=SECT.load(),D=DISC.load(),q=D.list.find(q=>!q.deviation);
  ok(qiElements.demon==='마'&&!QI_POOL.includes('demon')&&QI_POOL.length===8&&CSM[qiItem(1,'demon')].n.includes('마')&&!pathOk('demon',['sword','blade'])&&!Object.keys(PATH_EL).includes('demon'),'family');
  for(const [k,n,f,s] of [['tez','태을심결','water','종남파'],['mdk','만독신공','yin','사천당가'],['jws','제왕신공','none','남궁세가'],['cms','천마신공','demon','마교']])ok(MUG[k].n===n&&qiFamily(k)===f&&ART_SECT[k]===s&&mugGr(MUG[k])===2&&MUG[k].d.includes(SIM_UNI[k].d)&&SKI[icOf(k)],'def '+k);
  ok(MUG.cms.d.includes('쇠약')&&MUG.cms.d.includes('-15%')&&MUG.cms.d.includes('회복 -20%'),'text '+MUG.cms.d);
  D.pos.head=q.id;q.lv=50;q.rlm=4;q.inj=q.injUntil=0;q.tal=null;q.tal2=[];q.personality=null;q.eq=newEq('sword');COMBAT_CFG.crit=0;
  const make=(si,cs='sj')=>{D.own[cs]=D.own[si]=1;q.pf={};q.eq.cs=[cs,null,null,null,null];q.eq.si=si;q.eq.secrets=[];newGame('t');G.fighter={k:'head',q};sect=sectOf('sword');discApply(q);hpInit(G.fighter);ldBuild(G.fighter);ldRecalc();state='play';G.enemies=[];G.waveT=1e9;G.spawnLeft=0;P.cd=1e9;},
   foe=(x,y=0,t='bandit')=>{const e=spawnEnemy(t);Object.assign(e,{x:P.x+x,y:P.y+y,hp:1e6,mhp:1e6,def:0});return e;},hit=e=>{const h=e.hp;damage(e,100,1,0,0,false,true,false,P.ld.baseS);return h-e.hp;},tick=(t)=>{for(let i=0;i<t*30;i++){P.cd=1e9;P.inv=9;update(1/30,1/30);}};
  // 천마: 쇠약 = 공격·속도·방어 감소, 3초, 회복 −20%
  make('cms');near(P.sap,.15,'sap');ok(P.healK===.8,'heal');let e=foe(400);const a0=enemyHit('mob',e),h0=hit(e),h1=hit(e);ok(e.sapT===SAP_T,'mark');near(enemyHit('mob',e)/a0,.85,'attack');near(h1/h0,1.2,'more damage');
  e.def=.4;const d1=hit(e);e.sapT=0;const d0=hit(e);near(d1/d0,1.2*(1-.4*.85)/(1-.4),'defence');e.def=0;
  P.hp=P.maxHp*.5;const hp=P.hp;heal(100,true);near(P.hp-hp,80,'heal 80');G.enemies=[];e=foe(60);buildGrid();tick(.5);ok(e.sapT>0,'aura');
  make('sy');ok(!P.sap&&P.healK===1,'others');
  // 제왕: 가까운 적 수만큼, 최대 12%
  make('jws');e=foe(400);buildGrid();tick(.5);const j0=hit(e);for(let i=0;i<4;i++)foe(40+i*5);buildGrid();P.uniT=0;secUpdate(.01);near(hit(e)/j0,1.06,'four');for(let i=0;i<12;i++)foe(40+i*3,20);buildGrid();P.uniT=0;secUpdate(.01);near(hit(e)/j0,1.12,'cap');
  // 만독: 중독된 적 +10%, 쓰러지면 번짐
  make('mdk');e=foe(400);hit(e);const m0=hit(e);e.pT=3;e.psn=1;near(hit(e)/m0,1.1,'poisoned');const n=foe(440);ok(!(n.pT>0),'clean');buildGrid();e.hp=1;e.pT=3;hit(e);buildGrid();secUpdate(.01);ok(n.pT>0&&n.psn===1,'spread');
  // 태을: 경공 뒤 3초
  make('tez');e=foe(60);buildGrid();const hh=e.hp;dash();ok(e.hp<hh&&P.flowT===3,'wave');near(simBarrier(100),85,'flow');tick(3.2);near(simBarrier(100),100,'over');
  // 마교에서만 마 영약
  const R={};demonQi({trade:{},site:{name:'마교'}},()=>0,R);ok(R.item.k===qiItem(1,'demon'),'qi');const R2={};demonQi({trade:{},site:{name:'무당파'}},()=>0,R2);demonQi({loot:{},ok:0,site:{name:'마교'}},()=>0,R2);ok(!R2.item,'only there');
  // 내공 전환: 마로 바꾸면 처음부터
  q.qi={years:20,at:SNOW(),lock:'yin',bonus:false};ok(qiTransition(q,'cms').reset&&qiEquip(q,'cms')&&q.qi.years===0&&q.qi.lock==='demon','switch');
  const st=k=>{q.eq.si=k;return duelStat({...q,eq:{...q.eq,si:k}},true);};ok(st('cms').take<st('tg').take,'duel');}"""
def check(b,url,size):
    page=b.new_context(viewport=dict(width=size[0],height=size[1]),service_workers='block').new_page();page.set_default_timeout(9000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url,timeout=90000);page.evaluate(SETUP);page.reload(timeout=90000);page.evaluate(RULES);page.reload(timeout=90000)
    page.evaluate("()=>{const S=SECT.load();S.lv.main=20;S.align=0;S.book={cms:3};delete DISC.load().own.cms;S.map={lot:gwFree()[6],at:qbWin(SNOW()),qat:qbWin(SNOW()),seq:50,runs:[],sites:[]};SECT.save();show('#start',false);show('#lobby',true);msReady=true;lobbyInfo();gMapOpen();const r=lootRows().find(r=>r.name==='마교');gwEnter(gwRegOf(r.lot),gwLot(r.lot));gMapSel=r.key;gMapRender();}")
    t=page.locator('#mapM .mapPane').inner_text();assert '천마신공' in t and '3/10' in t and '마 영약' in t,t;page.screenshot(path=f'/tmp/w/ui/demon_{size[0]}.png')
    assert not errors,errors;print(size,'ok')
server=ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=which('chromium'))
    for s in ((393,760),(844,390)):check(b,f'http://127.0.0.1:{server.server_port}/dev/?test=1',s)
    b.close()
print('demon PASS')
