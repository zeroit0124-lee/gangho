"""관문(강호 지도 2단계): 열림, 방어 배치, 막을 확률, 습격 생성·토벌 취소·승패, 화면."""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which
from duel_net import SETUP

RULES=r"""()=>{const ok=(c,m)=>{if(!c)throw Error(m);},S=SECT.load(),D=DISC.load(),now=SNOW(),w=qbWin(now);S.lv.quest=20;S.lv.bank=20;
  S.lv.main=9;S.lv.gate=0;ok(!bShown('gate')&&bdLock('gate').includes('10')&&!DANG_B.includes('gate'),'lock');S.lv.main=10;ok(bShown('gate')&&bState('gate').st!=='main','open');
  for(const q of D.list){q.lv=15;q.rlm=1;q.inj=0;q.injUntil=0;q.deviation=false;}const L=D.list.slice(0,4).map(q=>q.id);
  const mk=(id,k,i,g,born)=>({id,k,spot:[80+i*4,96],g,born}),set=born=>{S.map={lot:gwFree()[6],at:w-1,seq:50,runs:[],sites:[mk(1,'band',0,1,born),mk(2,'farm',4,0,born)]};S.gate={def:[null,null,null],raid:null,log:[],news:null};};
  // 습격: 장문전 Lv10 부터, 앞 시간대부터 남은 소굴만, 절반쯤
  let n=0;for(let i=0;i<120;i++){set(w-1);gMapTick(S,now);const r=S.gate.raid;if(r){n++;ok(r.id===1&&r.until-now>=36e5&&r.until-now<=108e5,'time');}}ok(n>35&&n<85,'half '+n);
  S.lv.main=9;for(let i=0;i<30;i++){set(w-1);gMapTick(S,now);ok(!S.gate.raid,'early');}S.lv.main=10;set(w);gatePlan(S,[],now,()=>0);ok(!S.gate.raid,'no lair');
  // 자리 수, 중복, 확률: 비면 0, 인원·관문 레벨로 오른다
  ok([0,1,10,20].map(l=>{S.lv.gate=l;return gateSeats();}).join()==='0,1,2,3','seats');S.lv.gate=1;ok(gateRate(0)===0&&gateSet(0,L[0])&&!gateSet(1,L[1]),'one seat');const a=gateRate(1);S.lv.gate=20;ok(!gateSet(1,L[0])&&gateSet(1,L[1])&&gateSet(2,L[2])&&gateTeam().length===3&&gateRate(1)>a&&gateRate(1)<=.95&&gateRate(3)<gateRate(1),'rate');
  // 나가 있거나 다치면 빠진다
  const q=tsFind(L[0]);q.deviation=true;ok(gateTeam().length===2,'away');q.deviation=false;
  // 이기면 은자·명성, 지면 쌓인 것의 10%
  const raid=()=>{set(w);S.map.at=w;S.gate.def=L.slice(0,3);S.gate.raid={id:1,k:'band',g:1,spot:[80,96],at:now-1e7,until:now+1e6};};raid();ok(!gateTick(S,now)&&S.gate.raid,'wait');S.gate.raid.until=now-1;let g=ACC.gold,f=S.fame|0;ok(gateTick(S,now,()=>0)&&!S.gate.raid&&S.gate.news.st==='win'&&ACC.gold-g===S.gate.news.gold&&S.fame===f+3,'win');
  raid();S.gate.raid.until=now-1;S.cash=10000;prodData(S).ore=55;g=ACC.gold;gateTick(S,now,()=>.999);ok(S.gate.news.st==='lose'&&S.cash===9000&&prodData(S).ore===50&&ACC.gold===g,'lose '+JSON.stringify(S.gate.news));
  // 방어 인원이 없으면 반드시 진다
  raid();S.gate.def=[null,null,null];S.gate.raid.until=now-1;gateTick(S,now,()=>0);ok(S.gate.news.st==='lose'&&S.gate.news.n===0,'empty');
  // 소굴을 토벌하면 사라지고, 습격이 오는 동안 소굴은 12시간이 지나도 남는다
  raid();S.map.sites=S.map.sites.filter(s=>s.id!==1);S.cash=10000;gateTick(S,now);ok(!S.gate.raid&&S.gate.news.st==='stop'&&S.cash===10000,'stop');raid();S.map.at=w-1;S.map.sites[0].born=w-3;gMapTick(S,now);ok(S.map.sites.some(s=>s.id===1)&&S.gate.raid,'stay');
  // 다른 산채를 토벌하면 습격은 그대로, 보낸 산채를 토벌하면 사라진다. 지면 그대로
  const hunt=(sid,win)=>{raid();S.map.sites.push(mk(7,'band',8,1,w));const s=S.map.sites.find(s=>s.id===sid);S.map.runs=[{id:90,site:{...s},qs:[L[3]],at:now-9e5,arr:now-6e5,leave:now-1,until:now+6e5,ok:win,team:0,rew:1,up:[1,1]}];const late=gateHunt(S);gMapTick(S,now);return [!!S.gate.raid,!!late,S.map.sites.some(s=>s.id===sid)].join();};ok(hunt(7,1)==='true,false,false','other');ok(hunt(1,1)==='false,true,false'&&S.gate.news.st==='stop','lair');ok(hunt(1,0)==='true,true,true','lost');S.map.runs=[];
  // 파문하면 자리가 빈다
  asgDrop(L[1],S);ok(S.gate.def[1]===null&&S.gate.def[0]===L[0],'drop');
  raid();S.gate.news={at:now-6e5,k:'horse',st:'lose',n:0,gold:500};S.gate.log=[S.gate.news];S.gate.def=[null,null,null];SECT.save();DISC.save();}"""

def check(b,url,size):
    page=b.new_context(viewport=dict(width=size[0],height=size[1]),service_workers='block').new_page();page.set_default_timeout(9000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url,timeout=90000);page.evaluate(SETUP);page.reload(timeout=90000);page.evaluate(RULES);page.reload(timeout=90000)
    page.evaluate("()=>{show('#start',false);show('#lobby',true);msReady=true;lobbyInfo();}");pre='p' if size[1]>size[0] else 'l'
    b_=page.locator(f'#{pre}zMap');assert '습격' in b_.inner_text();b_.click();m=page.locator('#mapM')
    assert m.locator('.gateNews').count()==1;m.locator('.gwReg.home').click();assert m.locator('.gateNews').count()==1 and m.locator('.gateRaid').count()==1 and m.locator('.mapRun.raid').count()==1 and '0%' in m.locator('.gateRaid').inner_text()
    m.locator('.gateNews').get_by_text('확인').click();assert m.locator('.gateNews').count()==0
    m.locator('.gateFind').click();assert m.locator('.mapSite.raidOf').count()==1;assert '습격이 사라집니다' in m.locator('.raidNote').inner_text();m.locator('.mapX').click()
    m.locator('.gateGo').click();s=page.locator('#sectM');assert s.is_visible() and '관문' in s.locator('.bdHead').inner_text() and s.locator('.gateSlot').count()==3
    s.locator('.gateSlot').first.click();s.locator('.asgCand').first.click();assert '방어 인원 1 / 3' in s.inner_text()
    s.locator('.gateAuto').click();assert '방어 인원 3 / 3' in s.inner_text() and s.locator('.gateLog').count()==1
    s.locator('.gateFind').click();m.locator('.raidNote').wait_for();assert not s.is_visible();page.evaluate("()=>{show('#mapM',false);sectOpen();sectSel='gate';sectRender();}")
    s.locator('.bdBack').click();c=s.locator('.svCell[data-k=gate]');assert c.count()==1 and '관문' in c.inner_text()
    assert not errors,errors[:3];print(size,'PASS',flush=True);page.context.close()

if __name__=='__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),Handler) as sv, sync_playwright() as p:
        threading.Thread(target=sv.serve_forever,daemon=True).start();b=p.chromium.launch(executable_path=which('chromium'))
        for s in [(390,844),(844,390)]:check(b,f'http://127.0.0.1:{sv.server_port}/dev/?test=1',s)
        b.close()
