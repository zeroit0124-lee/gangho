"""지도 일 여섯 가지, 무공교류, 개별 조각, 우호도, 세 팀."""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which
from duel_net import SETUP
RULES=r"""()=>{const ok=(c,m)=>{if(!c)throw Error(m);},S=SECT.load(),D=DISC.load();S.lv.main=20;S.lv.quest=20;S.lv.lib=20;S.align=0;S.name='청운문';S.path={el:'water',w:['sword','spear'],at:SNOW(),n:0};S.studies=[];S.book={};S.amity={};bagOf(S).mat.jeol=0;
  for(const q of D.list){q.inj=q.injUntil=0;q.deviation=false;q.lv=35;q.rlm=3;}const reset=()=>{S.map={lot:gwFree()[6],at:qbWin(SNOW()),qat:qbWin(SNOW()),seq:50,runs:[],sites:[]};S.loot={revs:[]};S.mail=[];};reset();
  for(const k in SECT_ART){ok(sideOf(k),'sect '+k);for(const a of SECT_ART[k]){ok(MUG[groupSkills(a)[0]],'art '+a);for(const id of groupSkills(a))delete D.own[id];}}
  for(const k of Object.keys(MG.load().unl))if(Object.keys(ART_SECT).some(a=>groupSkills(a).some(i=>MUG[i].ref===k)))delete MG.d.unl[k];
  ok(gMapTeams()===3&&teamData().length===3,'three');S.lv.quest=19;ok(gMapTeams()===2,'two');S.lv.quest=0;ok(gMapTeams()===1,'one');S.lv.quest=20;
  ok(Object.values(GMAP_K).every(K=>K.c||K===GMAP_K.loot)&&new Set(Object.values(GMAP_K).map(K=>K.c).filter(Boolean)).size===5,'kinds');
  const row=n=>({...lootRows().find(r=>r.name===n)}),F=()=>D.list.filter(q=>!qbCan(q)).map(q=>q.id),home=r=>{r.arr=r.leave=r.until=1;S.mail=[];const o=gMapClaim(r,()=>0);mailTakeAll();return o;};
  // 성향에 따른 상대
  const B=(a,n)=>{S.align=a;const v=!tradeBlock(row(n));S.align=0;return v;};ok(B(50,'무당파')&&B(50,'남궁세가')&&!B(50,'마교')&&!B(50,'녹림')&&!B(-50,'무당파')&&B(-50,'마교')&&B(-50,'녹림')&&B(0,'무당파')&&B(0,'마교'),'align');
  S.lv.main=9;ok(tradeBlock(row('무당파')).includes('Lv10'),'level');S.lv.main=20;
  // 교류: 두 시간 머물고 조각, 우호도, 성향. 돈은 없다
  const r=row('무당파');ok(!tradeStart(r,'mh',[F()[0]])&&tradeStart(r,'tjh',[F()[0]]),'start');let R=S.map.runs[0];ok(R.fail===0&&R.leave-R.arr>3e6&&R.trade.n>=2&&tradeBlock(r).includes('이미')&&!tradeStart(r,'tg',[F()[0]]),'run');const n=R.trade.n,g=ACC.gold;home(R);
  ok(bookOf('tjh')===n&&amityOf('무당파')===10&&S.align===5&&ACC.gold===g,'gain '+JSON.stringify([n,g,ACC.gold,S.book,S.amity,S.align]));
  ok(tradeStart(r,'tjh',[F()[0]]),'again');R=S.map.runs[0];R.at-=60000;gMapRecall(R);home(R);ok(bookOf('tjh')===n&&amityOf('무당파')===10,'recall nothing');
  S.amity['무당파']={v:60,at:SNOW()};ok(tradeN(r)===n+1,'friend');S.amity['무당파'].at-=10*864e5;ok(amityOf('무당파')===40,'decay');
  // 무공이 아직 없는 문파는 비급 조각
  const keep=SECT_ART['녹림'];delete SECT_ART['녹림'];let s0=ACC.scroll;ok(tradeStart(row('녹림'),null,[F()[0]]),'plain');home(S.map.runs[0]);ok(ACC.scroll>=s0+2,'scrolls');SECT_ART['녹림']=keep;ok(GW_SECT.every(s=>SECT_ART[s[0]]?.length),'every sect teaches');
  // 연구: 문파 무공은 개별 조각만, 모자란 절세는 절세 비급 조각이 대신
  store.set('gh-scroll','9999');S.book={tjh:10};ok(!study('tjh'),'need own');for(const id of groupSkills('yus'))delete D.own[id];for(const k of Object.keys(MG.load().unl))if(groupSkills('yus').some(i=>MUG[i].ref===k))delete MG.d.unl[k];ok(!study('mh')&&study('yus'),'base by scroll');S.studies=[];bagOf(S).mat.jeol=7;ok(study('tjh')&&!S.book.tjh&&bagOf(S).mat.jeol===2&&ACC.scroll===9994,'pay');
  S.studies.forEach(j=>j.until=1);finishStudies();ok(artLeft('tjh')===2,'one of three');for(const id of groupSkills('tjh'))D.own[id]=1;S.book.tjh=6;s0=ACC.scroll;ok(bookSettle()===6&&ACC.scroll===s0+6&&!S.book.tjh,'rest one to one');bookAdd('tjh',3);ok(ACC.scroll===s0+9,'later one to one');
  // 고르지 않은 내공의 심법은 조각을 얻어야 보인다
  ok(!pathSeen('tys')&&!pathOpen('tys'),'hidden');bookAdd('tys',1);ok(pathSeen('tys')&&pathOpen('tys'),'seen');
  // 약탈·토벌
  reset();S.align=0;S.amity={};const mk=(name,quell)=>{const x=row(name);S.map.runs.push({id:++S.map.seq,team:0,site:{id:'L'+x.key,k:'loot',g:0,spot:x.spot,name},loot:{key:x.key,gain:quell?{}:{gold:100},...(quell?{quell:1}:{})},qs:[F()[0]],at:1,arr:2,leave:3,until:4,fail:0,ok:1,rew:1});return home(S.map.runs[0]);};
  S.book={};mk('사천당가');ok(bookOf('py')===TRADE.loot&&S.align===-8&&amityOf('사천당가')===0,'loot');S.align=0;mk('태양궁',1);ok(bookOf('smj')===TRADE.quell&&S.align===ALIGN.lair&&S.map.log[0].loot===2&&miWin(S.map.log[0])==='토벌','quell');
  ok(lootBlock({...row('무당파'),quell:1},[])!==''&&lootBlock({...row('무당파'),quell:1},[]).includes('토벌'),'no quell for the good');
  // 마을: 채집은 실패 없음, 약탈은 싸우고 마 쪽으로. 유적은 조각
  reset();const at=i=>{const [x,y]=gwLot(gwHome());return[x+4,y+i*3];};S.map.sites=[{id:1,k:'vill',g:1,spot:at(0),born:S.map.at},{id:2,k:'vill',g:1,spot:at(1),born:S.map.at},{id:3,k:'ruin',g:1,spot:at(2),born:S.map.at}];S.align=0;
  const P1=gMapPrize(S.map.sites[0]).gold[0],P2=gMapPrize({...S.map.sites[0],raid:1}).gold[0];ok(P2>P1*3,'prize');ok(gMapStart(1,[F()[0]])&&S.map.runs[0].fail===0,'gather');home(S.map.runs[0]);ok(S.align===0&&S.map.sites.length===2,'peace');
  ok(gMapStart(2,[F()[0]],()=>.99,null,1)&&S.map.runs[0].site.raid,'raid');home(S.map.runs[0]);ok(S.align===-4&&miWin(S.map.log[0])==='약탈','raid align');S.book={};s0=ACC.scroll;ok(gMapStart(3,[F()[0]]),'ruin');home(S.map.runs[0]);ok(Object.values(S.book).reduce((a,b)=>a+b,0)===1,'ruin piece '+JSON.stringify(S.book));
  // 세 팀 자동 편성
  S.teams=null;teamAuto();ok(teamQs(2).length>=1&&new Set(teamData().flat().filter(Boolean)).size===teamData().flat().filter(Boolean).length,'auto three');
  S.map.sites=[{id:1,k:'vill',g:1,spot:at(0),born:S.map.at}];S.book={tjh:0,tg:4};for(const id of groupSkills('tjh'))delete D.own[id];S.amity={};SECT.save();DISC.save();}"""
def check(b,url,size):
    page=b.new_context(viewport=dict(width=size[0],height=size[1]),service_workers='block').new_page();page.set_default_timeout(9000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url,timeout=90000);page.evaluate(SETUP);page.reload(timeout=90000);page.evaluate(RULES);page.reload(timeout=90000)
    page.evaluate("()=>{show('#start',false);show('#lobby',true);msReady=true;lobbyInfo();gMapOpen();}");m=page.locator('#mapM');assert '0 / 3' in m.inner_text()
    page.evaluate("()=>{const r=lootRows().find(r=>r.name==='무당파');gwEnter(gwRegOf(r.lot),gwLot(r.lot));gMapSel=r.key;gMapRender();}");P=m.locator('.mapPane');t=P.inner_text()
    assert '교류' in t and '약탈' in t and '토벌' not in t and '우호도 0' in t and '태극혜검' in t and '4/10' in t and P.locator('.teamGo').count()==3,t
    assert page.evaluate("()=>{const p=document.querySelector('#mapM .mapPane');return p.scrollWidth<=p.clientWidth+1;}")
    page.screenshot(path=f'/tmp/w/ui/trade_{size[0]}.png')
    P.locator('.tradeArt').nth(1).click();assert '태극심결 조각' in P.inner_text();P.locator('.mapGoB').first.click();assert page.evaluate("gMapData().runs[0].trade.art")=='tg'
    page.evaluate("()=>{const r=lootRows().find(r=>r.name==='혈교');gMapSel=r.key;gMapRender();}");P.locator('[data-k="quell"]').click();assert '명성' in P.inner_text();page.screenshot(path=f'/tmp/w/ui/quell_{size[0]}.png')
    page.evaluate("()=>{const s=gMapData().sites[0];gMapGoTo(s);}");P.get_by_role('button',name='약탈').click();assert '성공' in P.inner_text() and '마 쪽' in P.inner_text();page.screenshot(path=f'/tmp/w/ui/vill_{size[0]}.png')
    page.evaluate("()=>{const r=gMapData().runs[0];r.arr=r.leave=r.until=1;gMapSel=null;sectTick();gMapRender();}");m.locator('.miSee').first.click();assert '태극심결 조각' in page.locator('#missM').inner_text();page.locator('.miGet').click();assert page.evaluate("bookOf('tg')")>=6
    page.screenshot(path=f'/tmp/w/ui/result_{size[0]}.png');assert not errors,errors;print(size,'ok')
server=ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=which('chromium'))
    for s in ((393,760),(844,390)):check(b,f'http://127.0.0.1:{server.server_port}/dev/?test=1',s)
    b.close()
print('trade PASS')
